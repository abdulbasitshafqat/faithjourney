export const QURAN_NOTES_KEY = "fj_quran_notes_v1";
export const QURAN_NOTES_EVENT = "fj:quran-notes-changed";

export type QuranNotes = Record<string, string>;

export function readQuranNotes(): QuranNotes {
    if (typeof window === "undefined") return {};
    try {
        const parsed = JSON.parse(localStorage.getItem(QURAN_NOTES_KEY) || "{}");
        if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) return {};
        return Object.fromEntries(Object.entries(parsed).filter((entry): entry is [string, string] => typeof entry[1] === "string" && Boolean(entry[1].trim())));
    } catch {
        return {};
    }
}

export function saveQuranNotes(notes: QuranNotes) {
    if (typeof window === "undefined") return false;
    try {
        localStorage.setItem(QURAN_NOTES_KEY, JSON.stringify(notes));
        window.dispatchEvent(new CustomEvent(QURAN_NOTES_EVENT));
        return true;
    } catch {
        return false;
    }
}
