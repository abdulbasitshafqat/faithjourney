"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useSyncExternalStore } from "react";
import {
    APP_LANGUAGE_EVENT,
    APP_LANGUAGE_STORAGE_KEY,
    getAppDirection,
    isAppLanguage,
    translate,
    type AppLanguage,
    type AppTranslationKey,
} from "@/lib/i18n";

interface LanguageContextValue {
    language: AppLanguage;
    direction: "ltr" | "rtl";
    setLanguage: (language: AppLanguage) => void;
    t: (key: AppTranslationKey) => string;
}

const LanguageContext = createContext<LanguageContextValue | null>(null);

function applyDocumentLanguage(language: AppLanguage) {
    const direction = getAppDirection(language);
    document.documentElement.lang = language;
    document.documentElement.dir = direction;
    document.body.dataset.appLanguage = language;
}

function subscribeToLanguage(onStoreChange: () => void) {
    const handleStorage = (event: StorageEvent) => {
        if (event.key === APP_LANGUAGE_STORAGE_KEY) onStoreChange();
    };
    const handleLocalChange = () => onStoreChange();
    window.addEventListener("storage", handleStorage);
    window.addEventListener(APP_LANGUAGE_EVENT, handleLocalChange);
    return () => {
        window.removeEventListener("storage", handleStorage);
        window.removeEventListener(APP_LANGUAGE_EVENT, handleLocalChange);
    };
}

function getLanguageSnapshot(): AppLanguage {
    const saved = localStorage.getItem(APP_LANGUAGE_STORAGE_KEY);
    return isAppLanguage(saved) ? saved : "en";
}

function getServerLanguageSnapshot(): AppLanguage {
    return "en";
}

export function LanguageProvider({ children }: { children: React.ReactNode }) {
    const language = useSyncExternalStore<AppLanguage>(subscribeToLanguage, getLanguageSnapshot, getServerLanguageSnapshot);

    useEffect(() => {
        applyDocumentLanguage(language);
    }, [language]);

    const setLanguage = useCallback((nextLanguage: AppLanguage) => {
        localStorage.setItem(APP_LANGUAGE_STORAGE_KEY, nextLanguage);
        applyDocumentLanguage(nextLanguage);
        window.dispatchEvent(new CustomEvent(APP_LANGUAGE_EVENT, { detail: nextLanguage }));
    }, []);

    const value = useMemo<LanguageContextValue>(() => ({
        language,
        direction: getAppDirection(language),
        setLanguage,
        t: (key) => translate(language, key),
    }), [language, setLanguage]);

    return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}

export function useAppLanguage() {
    const context = useContext(LanguageContext);
    if (!context) throw new Error("useAppLanguage must be used within LanguageProvider");
    return context;
}
