import { useCallback, useEffect, useRef } from "react";
import { supabase } from "@/lib/supabase";
import { dayKey, addDays } from "@/lib/dates";
import { setLastRead } from "@/lib/journey/store";

/** Signed-in readers also get their place saved to their account. Written once reading pauses, not on every ayah. */
async function syncToAccount(surahId: number, ayahId: number) {
    const { data: { session } } = await supabase.auth.getSession();
    const user = session?.user;
    if (!user) return;

    const now = new Date().toISOString();
    const { error } = await supabase.from("user_progress").upsert({ user_id: user.id, last_surah_id: surahId, last_ayah_id: ayahId, updated_at: now });
    if (error) console.warn("Reading position was not synced.", error.message);

    const today = dayKey();
    const { data: streak } = await supabase.from("user_streaks").select("current_streak,last_activity_date").eq("user_id", user.id).maybeSingle();
    if (streak?.last_activity_date === today) return;
    const continued = streak?.last_activity_date === dayKey(addDays(new Date(), -1));
    await supabase.from("user_streaks").upsert({ user_id: user.id, current_streak: continued ? (streak?.current_streak ?? 0) + 1 : 1, last_activity_date: today, updated_at: now });
}

export const useProgress = () => {
    const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
    const waiting = useRef<[number, number] | null>(null);

    const flush = useCallback(() => {
        if (timer.current) clearTimeout(timer.current);
        timer.current = null;
        if (!waiting.current) return;
        const [surah, ayah] = waiting.current;
        waiting.current = null;
        setLastRead(surah, ayah);
        syncToAccount(surah, ayah).catch(() => undefined);
    }, []);

    const updateProgress = useCallback((surahId: number, ayahId: number) => {
        waiting.current = [surahId, ayahId];
        if (timer.current) clearTimeout(timer.current);
        timer.current = setTimeout(flush, 2500);
    }, [flush]);

    useEffect(() => {
        const onHide = () => { if (document.visibilityState === "hidden") flush(); };
        document.addEventListener("visibilitychange", onHide);
        return () => {
            document.removeEventListener("visibilitychange", onHide);
            flush();
        };
    }, [flush]);

    return { updateProgress };
};
