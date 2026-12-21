"use client";

import { supabase } from "@/lib/supabase";
import { useCallback, useEffect, useRef } from "react";
import { saveQuranReadingProgress } from "@/lib/quran-progress";
import { completeItem } from "@/lib/journey/store";

const SYNC_DELAY_MS = 12_000;

interface PendingProgress {
    surahId: number;
    ayahId: number;
}

/** Records reading locally immediately, then coalesces optional cloud writes. */
export const useProgress = () => {
    const pendingRef = useRef<PendingProgress | null>(null);
    const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

    const syncPending = useCallback(async () => {
        const pending = pendingRef.current;
        pendingRef.current = null;
        if (!pending) return;

        try {
            const { data: { user } } = await supabase.auth.getUser();
            if (!user) return;

            const now = new Date().toISOString();
            const today = now.slice(0, 10);
            const { error: progressError } = await supabase.from("user_progress").upsert({
                user_id: user.id,
                last_surah_id: pending.surahId,
                last_ayah_id: pending.ayahId,
                updated_at: now,
            });
            if (progressError) throw progressError;

            const { data: streakData, error: streakReadError } = await supabase
                .from("user_streaks")
                .select("current_streak,last_activity_date")
                .eq("user_id", user.id)
                .maybeSingle();
            if (streakReadError) throw streakReadError;
            if (streakData?.last_activity_date === today) return;

            const yesterday = new Date();
            yesterday.setUTCDate(yesterday.getUTCDate() - 1);
            const continuesStreak = streakData?.last_activity_date === yesterday.toISOString().slice(0, 10);
            const nextStreak = continuesStreak ? (streakData?.current_streak || 0) + 1 : 1;
            const { error: streakError } = await supabase.from("user_streaks").upsert({
                user_id: user.id,
                current_streak: nextStreak,
                last_activity_date: today,
                updated_at: now,
            });
            if (streakError) throw streakError;
        } catch (error) {
            // Reading must never fail because optional sync is offline.
            console.warn("Quran progress will sync later.", error);
        }
    }, []);

    const updateProgress = useCallback((surahId: number, ayahId: number) => {
        try {
            saveQuranReadingProgress({ surahId, ayahId, updatedAt: new Date().toISOString() });
            completeItem("quran");
        } catch {
            // Storage can be unavailable in private mode; reading still works.
        }

        pendingRef.current = { surahId, ayahId };
        if (timerRef.current) clearTimeout(timerRef.current);
        timerRef.current = setTimeout(() => void syncPending(), SYNC_DELAY_MS);
    }, [syncPending]);

    useEffect(() => () => {
        if (timerRef.current) clearTimeout(timerRef.current);
        void syncPending();
    }, [syncPending]);

    return { updateProgress };
};
