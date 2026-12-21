import { surahNames } from "@/lib/data/surah-names";

export const QURAN_READING_PROGRESS_KEY = "fj_quran_last_read";
export const QURAN_LISTENING_PROGRESS_KEY = "fj_quran_last_listened";
export const QURAN_PROGRESS_EVENT = "fj:quran-progress-changed";

export interface QuranReadingProgress {
    surahId: number;
    ayahId: number;
    updatedAt: string;
}

export interface QuranListeningProgress extends QuranReadingProgress {
    surahName: string;
    verseFraction: number;
    reciterId: number;
    audioLanguage: "ar" | "ur";
}

function validProgress(value: Partial<QuranReadingProgress> | null): value is QuranReadingProgress {
    return Boolean(value
        && Number.isInteger(value.surahId)
        && value.surahId! >= 1
        && value.surahId! <= 114
        && Number.isInteger(value.ayahId)
        && value.ayahId! >= 1
        && typeof value.updatedAt === "string");
}

function readJson<T>(key: string): T | null {
    if (typeof window === "undefined") return null;
    try {
        return JSON.parse(localStorage.getItem(key) || "null") as T | null;
    } catch {
        localStorage.removeItem(key);
        return null;
    }
}

export function getSurahName(surahId: number) {
    return surahNames[surahId - 1] || `Surah ${surahId}`;
}

export function readQuranReadingProgress(): QuranReadingProgress | null {
    const value = readJson<Partial<QuranReadingProgress>>(QURAN_READING_PROGRESS_KEY);
    return validProgress(value) ? value : null;
}

export function readQuranListeningProgress(): QuranListeningProgress | null {
    const value = readJson<Partial<QuranListeningProgress>>(QURAN_LISTENING_PROGRESS_KEY);
    if (!validProgress(value)) return null;
    const listening = value as QuranReadingProgress & Partial<QuranListeningProgress>;
    return {
        ...listening,
        surahName: typeof listening.surahName === "string" && listening.surahName ? listening.surahName : getSurahName(listening.surahId),
        verseFraction: typeof listening.verseFraction === "number" && Number.isFinite(listening.verseFraction)
            ? Math.max(0, Math.min(0.999, listening.verseFraction))
            : 0,
        reciterId: typeof listening.reciterId === "number" ? listening.reciterId : 7,
        audioLanguage: listening.audioLanguage === "ur" ? "ur" : "ar",
    };
}

export function saveQuranReadingProgress(progress: QuranReadingProgress) {
    if (typeof window === "undefined") return;
    localStorage.setItem(QURAN_READING_PROGRESS_KEY, JSON.stringify(progress));
    window.dispatchEvent(new CustomEvent(QURAN_PROGRESS_EVENT));
}

export function saveQuranListeningProgress(progress: QuranListeningProgress) {
    if (typeof window === "undefined") return;
    localStorage.setItem(QURAN_LISTENING_PROGRESS_KEY, JSON.stringify(progress));
    window.dispatchEvent(new CustomEvent(QURAN_PROGRESS_EVENT));
}
