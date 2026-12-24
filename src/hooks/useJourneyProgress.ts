"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import {
    QURAN_PROGRESS_EVENT,
    readQuranListeningProgress,
    readQuranReadingProgress,
    saveQuranReadingProgress,
    type QuranListeningProgress,
    type QuranReadingProgress,
} from "@/lib/quran-progress";

export function useJourneyProgress() {
    const [reading, setReading] = useState<QuranReadingProgress | null>(null);
    const [listening, setListening] = useState<QuranListeningProgress | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        let active = true;

        const refreshLocal = () => {
            if (!active) return;
            setReading(readQuranReadingProgress());
            setListening(readQuranListeningProgress());
        };

        const load = async () => {
            refreshLocal();
            try {
                const { data: { user } } = await supabase.auth.getUser();
                if (!user) return;
                const { data, error } = await supabase
                    .from("user_progress")
                    .select("last_surah_id,last_ayah_id,updated_at")
                    .eq("user_id", user.id)
                    .maybeSingle();
                if (error) throw error;
                if (!data?.last_surah_id || !data?.last_ayah_id) {
                    // First sign-in: carry over the place reached as a guest.
                    // An existing cloud place is never overwritten from here.
                    const guest = readQuranReadingProgress();
                    if (!guest) return;
                    const { error: saveError } = await supabase.from("user_progress").upsert({
                        user_id: user.id,
                        last_surah_id: guest.surahId,
                        last_ayah_id: guest.ayahId,
                        updated_at: guest.updatedAt,
                    });
                    if (saveError) throw saveError;
                    return;
                }
                const cloud: QuranReadingProgress = {
                    surahId: data.last_surah_id,
                    ayahId: data.last_ayah_id,
                    updatedAt: data.updated_at || new Date().toISOString(),
                };
                const local = readQuranReadingProgress();
                if (!local || Date.parse(cloud.updatedAt) > Date.parse(local.updatedAt)) {
                    saveQuranReadingProgress(cloud);
                    if (active) setReading(cloud);
                }
            } catch (error) {
                console.warn("Journey progress is available on this device; cloud sync will retry later.", error);
            } finally {
                if (active) setLoading(false);
            }
        };

        void load();
        window.addEventListener(QURAN_PROGRESS_EVENT, refreshLocal);
        window.addEventListener("storage", refreshLocal);
        return () => {
            active = false;
            window.removeEventListener(QURAN_PROGRESS_EVENT, refreshLocal);
            window.removeEventListener("storage", refreshLocal);
        };
    }, []);

    return { reading, listening, loading };
}
