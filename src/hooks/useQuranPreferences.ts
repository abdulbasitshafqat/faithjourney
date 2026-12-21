"use client";

import { useCallback, useEffect, useState } from "react";

export type QuranReaderMode = "flow" | "focus";
export type QuranSpacing = "compact" | "comfortable";

export interface QuranTranslationOption {
    id: number;
    language: string;
    label: string;
    direction: "ltr" | "rtl";
}

export const quranTranslationOptions: QuranTranslationOption[] = [
    { id: 20, language: "English", label: "Saheeh International", direction: "ltr" },
    { id: 54, language: "Urdu", label: "Muhammad Junagarhi", direction: "rtl" },
    { id: 161, language: "Bengali", label: "Taisirul Quran", direction: "ltr" },
    { id: 31, language: "French", label: "Muhammad Hamidullah", direction: "ltr" },
    { id: 27, language: "German", label: "Bubenheim & Elyas", direction: "ltr" },
    { id: 122, language: "Hindi", label: "Azizul Haque al-Umari", direction: "ltr" },
    { id: 33, language: "Indonesian", label: "Ministry of Religious Affairs", direction: "ltr" },
    { id: 39, language: "Malay", label: "Abdullah Muhammad Basmeih", direction: "ltr" },
    { id: 45, language: "Russian", label: "Elmir Kuliev", direction: "ltr" },
    { id: 83, language: "Spanish", label: "Isa Garcia", direction: "ltr" },
    { id: 77, language: "Turkish", label: "Diyanet", direction: "ltr" },
];

export interface QuranPreferences {
    translationId: number;
    secondaryTranslationId: number | null;
    showTransliteration: boolean;
    showTajweed: boolean;
    readerMode: QuranReaderMode;
    spacing: QuranSpacing;
    arabicSize: number;
    translationSize: number;
    transliterationSize: number;
    keepScreenAwake: boolean;
}

const STORAGE_KEY = "fj_quran_preferences_v2";
const defaults: QuranPreferences = {
    translationId: 20,
    secondaryTranslationId: 54,
    showTransliteration: true,
    showTajweed: false,
    readerMode: "flow",
    spacing: "comfortable",
    arabicSize: 36,
    translationSize: 17,
    transliterationSize: 15,
    keepScreenAwake: false,
};

function isValidTranslation(id: unknown): id is number {
    return typeof id === "number" && quranTranslationOptions.some((option) => option.id === id);
}

function normalize(value: Partial<QuranPreferences>): QuranPreferences {
    return {
        translationId: isValidTranslation(value.translationId) ? value.translationId : defaults.translationId,
        secondaryTranslationId: value.secondaryTranslationId === null || isValidTranslation(value.secondaryTranslationId)
            ? value.secondaryTranslationId
            : defaults.secondaryTranslationId,
        showTransliteration: typeof value.showTransliteration === "boolean" ? value.showTransliteration : defaults.showTransliteration,
        showTajweed: typeof value.showTajweed === "boolean" ? value.showTajweed : defaults.showTajweed,
        readerMode: value.readerMode === "focus" ? "focus" : "flow",
        spacing: value.spacing === "compact" ? "compact" : "comfortable",
        arabicSize: typeof value.arabicSize === "number" ? Math.min(52, Math.max(26, value.arabicSize)) : defaults.arabicSize,
        translationSize: typeof value.translationSize === "number" ? Math.min(24, Math.max(14, value.translationSize)) : defaults.translationSize,
        transliterationSize: typeof value.transliterationSize === "number" ? Math.min(22, Math.max(12, value.transliterationSize)) : defaults.transliterationSize,
        keepScreenAwake: typeof value.keepScreenAwake === "boolean" ? value.keepScreenAwake : defaults.keepScreenAwake,
    };
}

export function useQuranPreferences() {
    const [preferences, setPreferencesState] = useState<QuranPreferences>(defaults);
    const [isReady, setIsReady] = useState(false);

    useEffect(() => {
        try {
            const stored = localStorage.getItem(STORAGE_KEY);
            if (stored) setPreferencesState(normalize(JSON.parse(stored)));
        } catch {
            localStorage.removeItem(STORAGE_KEY);
        } finally {
            setIsReady(true);
        }
    }, []);

    const setPreferences = useCallback((next: QuranPreferences | ((current: QuranPreferences) => QuranPreferences)) => {
        setPreferencesState((current) => {
            const normalized = normalize(typeof next === "function" ? next(current) : next);
            try {
                localStorage.setItem(STORAGE_KEY, JSON.stringify(normalized));
            } catch {
                // The reader remains fully usable if device storage is unavailable.
            }
            return normalized;
        });
    }, []);

    return { preferences, setPreferences, isReady };
}
