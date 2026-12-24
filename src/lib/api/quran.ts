const QURAN_COM_BASE_URL = "https://api.quran.com/api/v4";
const ALQURAN_CLOUD_BASE_URL = "https://api.alquran.cloud/v1";

export interface Surah {
    id: number;
    name_simple: string;
    name_arabic: string;
    verses_count: number;
    revelation_place: string;
    translated_name: {
        name: string;
        language_name: string;
    };
}

export interface Word {
    id: number;
    position: number;
    audio_url: string | null;
    char_type_name: string;
    text_uthmani: string;
    page_number: number;
    line_number: number;
    text: string;
    translation?: { text: string; language_name: string };
    transliteration?: { text: string; language_name: string };
}

export interface Ayah {
    id: number;
    verse_key: string;
    text_uthmani: string;
    words?: Word[];
    translations?: {
        id: number;
        resource_id: number;
        text: string;
        resource_name: string;
        language_name: string;
    }[];
    audio?: { url: string };
}

export interface AudioTimestamp {
    verse_key: string;
    timestamp_from: number;
    timestamp_to: number;
    duration: number;
    segments: [number, number, number][];
}

export interface VerseAudioFile {
    verseKey: string;
    globalAyahId: number;
    audioUrl: string;
    /** Relative speaking weight for each visible Arabic word. */
    wordWeights: number[];
}

export interface SurahAudioData {
    verseAudios: VerseAudioFile[];
}

export interface TajweedAyah {
    numberInSurah: number;
    text: string;
}

interface AlQuranEdition {
    edition: { identifier: string; name: string; language: string };
    ayahs: Array<{
        number: number;
        numberInSurah: number;
        text: string;
        audio?: string;
    }>;
}

const RECITER_EDITIONS: Record<number, string> = {
    7: "ar.alafasy",
    3: "ar.abdurrahmaansudais",
    1: "ar.abdulbasitmurattal",
    8: "ar.husary",
    9: "ar.minshawi",
    10: "ar.minshawimujawwad",
    11: "ar.saoodshuraym",
    12: "ar.ahmedajamy",
    13: "ar.muhammadayyoub",
    14: "ar.hudhaify",
    15: "ar.muhammadjibreel",
    16: "ar.aymanswoaid",
    17: "ar.mahermuaiqly",
    18: "ar.shaatree",
};

const CACHE_NAME = "fj-quran-v2";

/** Quran text does not change, so a surah that has been opened once is read from the device afterwards. */
async function fetchJson<T>(url: string, label: string): Promise<T> {
    const store = typeof caches !== "undefined" ? await caches.open(CACHE_NAME).catch(() => null) : null;
    const saved = await store?.match(url).catch(() => undefined);
    if (saved) return await saved.json() as T;

    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 15000);
    try {
        const response = await fetch(url, { signal: controller.signal });
        if (!response.ok) throw new Error(`${label} returned ${response.status}`);
        const copy = response.clone();
        const data = await response.json() as T;
        await store?.put(url, copy).catch(() => undefined); // only after it parsed, so a broken reply is never kept
        return data;
    } finally {
        clearTimeout(timeout);
    }
}

function mapFallbackSurah(chapter: {
    number: number;
    englishName: string;
    englishNameTranslation: string;
    name: string;
    numberOfAyahs: number;
    revelationType: string;
}): Surah {
    return {
        id: chapter.number,
        name_simple: chapter.englishName,
        name_arabic: chapter.name,
        verses_count: chapter.numberOfAyahs,
        revelation_place: chapter.revelationType.toLowerCase(),
        translated_name: {
            name: chapter.englishNameTranslation,
            language_name: "english",
        },
    };
}

export async function getSurahs(): Promise<Surah[]> {
    try {
        const data = await fetchJson<{ chapters: Surah[] }>(`${QURAN_COM_BASE_URL}/chapters?language=en`, "Quran.com chapters");
        return data.chapters;
    } catch (error) {
        console.warn("Quran.com chapters unavailable; using AlQuran Cloud fallback.", error);
        const data = await fetchJson<{ data: Parameters<typeof mapFallbackSurah>[0][] }>(`${ALQURAN_CLOUD_BASE_URL}/surah`, "Fallback chapters");
        return data.data.map(mapFallbackSurah);
    }
}

export async function getSurahDetails(id: number): Promise<Surah> {
    try {
        const data = await fetchJson<{ chapter: Surah }>(`${QURAN_COM_BASE_URL}/chapters/${id}?language=en`, "Quran.com chapter");
        return data.chapter;
    } catch (error) {
        console.warn("Quran.com chapter unavailable; using AlQuran Cloud fallback.", error);
        const data = await fetchJson<{ data: Parameters<typeof mapFallbackSurah>[0] }>(`${ALQURAN_CLOUD_BASE_URL}/surah/${id}`, "Fallback chapter");
        return mapFallbackSurah(data.data);
    }
}

async function getFallbackAyahs(surahId: number): Promise<Ayah[]> {
    const editions = "quran-uthmani,en.sahih,ur.junagarhi,en.transliteration";
    const response = await fetchJson<{ data: AlQuranEdition[] }>(
        `${ALQURAN_CLOUD_BASE_URL}/surah/${surahId}/editions/${editions}`,
        "Fallback verses",
    );
    const byId = new Map(response.data.map((edition) => [edition.edition.identifier, edition]));
    const arabic = byId.get("quran-uthmani");
    if (!arabic) throw new Error("Fallback Arabic edition missing");

    return arabic.ayahs.map((ayah, index) => {
        const translations: NonNullable<Ayah["translations"]> = [];
        const english = byId.get("en.sahih")?.ayahs[index];
        const urdu = byId.get("ur.junagarhi")?.ayahs[index];
        const transliteration = byId.get("en.transliteration")?.ayahs[index];
        if (english) translations.push({ id: english.number, resource_id: 20, text: english.text, resource_name: "Saheeh International", language_name: "english" });
        if (urdu) translations.push({ id: urdu.number, resource_id: 54, text: urdu.text, resource_name: "Muhammad Junagarhi", language_name: "urdu" });
        if (transliteration) translations.push({ id: transliteration.number, resource_id: 57, text: transliteration.text, resource_name: "Transliteration", language_name: "english" });
        return {
            id: ayah.number,
            verse_key: `${surahId}:${ayah.numberInSurah}`,
            text_uthmani: ayah.text,
            translations,
        };
    });
}

const AYAHS_PER_PAGE = 50;

/**
 * Loads a whole surah. A long one comes in pages: the first is handed to
 * onFirstPage at once so reading can start, and the rest load side by side.
 */
export async function getAyahs(
    surahId: number,
    translations = "20,54,234",
    onFirstPage?: (ayahs: Ayah[]) => void,
): Promise<Ayah[]> {
    const getPage = (page: number) => fetchJson<{ verses?: Ayah[]; pagination?: { total_pages?: number } }>(
        `${QURAN_COM_BASE_URL}/verses/by_chapter/${surahId}?language=en&words=true&word_fields=text_uthmani,id,position&translations=${translations}&fields=text_uthmani&per_page=${AYAHS_PER_PAGE}&page=${page}`,
        "Quran.com verses",
    );
    try {
        const first = await getPage(1);
        const verses = first.verses ?? [];
        const pageCount = Math.min(10, first.pagination?.total_pages ?? 1);
        if (pageCount <= 1) return verses;
        if (verses.length) onFirstPage?.(verses);
        const rest = await Promise.all(Array.from({ length: pageCount - 1 }, (_, index) => getPage(index + 2)));
        return [...verses, ...rest.flatMap((page) => page.verses ?? [])];
    } catch (error) {
        console.warn("Quran.com verses unavailable; using AlQuran Cloud fallback.", error);
        return getFallbackAyahs(surahId);
    }
}

export async function getSurahRecitation(surahId: number, reciterId = 7): Promise<SurahAudioData> {
    const edition = RECITER_EDITIONS[reciterId] ?? RECITER_EDITIONS[7];
    const response = await fetchJson<{ data: AlQuranEdition }>(
        `${ALQURAN_CLOUD_BASE_URL}/surah/${surahId}/${edition}`,
        "Recitation",
    );
    const verseAudios = response.data.ayahs
        .filter((ayah) => Boolean(ayah.audio))
        .map((ayah) => ({
            verseKey: `${surahId}:${ayah.numberInSurah}`,
            globalAyahId: ayah.number,
            audioUrl: ayah.audio!,
            // The current public ayah-audio feed does not expose timestamp
            // segments. Weighting by spoken grapheme count keeps the visual
            // follow effect stable without inventing or storing Quran text.
            wordWeights: ayah.text
                .trim()
                .split(/\s+/u)
                .filter(Boolean)
                .map((word) => Math.max(1, Array.from(word.replace(/[\u064B-\u065F\u0670\u06D6-\u06ED]/gu, "")).length)),
        }));
    return { verseAudios };
}

export async function getTajweedAyahs(surahId: number): Promise<TajweedAyah[]> {
    const response = await fetchJson<{ data: { ayahs: TajweedAyah[] } }>(
        `${ALQURAN_CLOUD_BASE_URL}/surah/${surahId}/quran-tajweed`,
        "Tajweed text",
    );
    return response.data.ayahs;
}

export async function getTafseer(ayahKey: string, tafseerId = 169): Promise<{ text: string; resource_name: string }> {
    const data = await fetchJson<{ tafsir: { text: string; resource_name?: string } }>(
        `${QURAN_COM_BASE_URL}/tafsirs/${tafseerId}/by_ayah/${ayahKey}`,
        "Tafseer",
    );
    return {
        text: data.tafsir.text,
        resource_name: data.tafsir.resource_name || "Tafsir Ibn Kathir",
    };
}
