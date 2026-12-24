import type { Ayah } from "@/lib/api/quran";

const VERSE_TRANSLITERATION_ID = 57;

/**
 * The verse-level feed is plain ASCII: it writes the letter ʿayn as "AA" and a
 * hamza as "/". It is only used when word-by-word data is unavailable.
 */
export function cleanVerseTransliteration(value: string): string {
    return value
        .replace(/<[^>]+>/g, "")
        .replace(/AA/g, "ʿ")
        .replace(/\//g, "ʾ")
        .replace(/\s+/g, " ")
        .trim();
}

/** Joins the word-by-word readings, which are complete and correctly spaced. */
export function getTransliteration(ayah: Pick<Ayah, "words" | "translations">): string {
    const words = (ayah.words ?? []).filter((word) => word.char_type_name === "word");
    const readings = words.map((word) => word.transliteration?.text?.trim());
    if (readings.length > 0 && readings.every(Boolean)) return readings.join(" ");

    const verse = ayah.translations?.find((item) => item.resource_id === VERSE_TRANSLITERATION_ID);
    return verse ? cleanVerseTransliteration(verse.text) : "";
}
