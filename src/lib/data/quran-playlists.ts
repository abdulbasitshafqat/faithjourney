import type { QuranPlaylistChapter } from "@/components/providers/AudioPlayerContext";

export interface QuranListeningJourney {
    id: string;
    title: string;
    intention: string;
    description: string;
    duration: string;
    chapters: QuranPlaylistChapter[];
}

/** Original FaithJourney collections; navigation aids, not religious prescriptions. */
export const quranListeningJourneys: QuranListeningJourney[] = [
    {
        id: "morning-calm",
        title: "Morning calm",
        intention: "Begin gently",
        description: "A clear, uplifting sequence for the quiet start of a new day.",
        duration: "About 35–50 min",
        chapters: [
            { surahId: 48, name: "Al-Fath" },
            { surahId: 55, name: "Ar-Rahman" },
            { surahId: 94, name: "Ash-Sharh" },
        ],
    },
    {
        id: "commute-with-quran",
        title: "Commute with Quran",
        intention: "Road companion",
        description: "Choose before moving, then listen with large, distraction-free driving controls.",
        duration: "About 45–65 min",
        chapters: [
            { surahId: 36, name: "Ya-Sin" },
            { surahId: 55, name: "Ar-Rahman" },
            { surahId: 67, name: "Al-Mulk" },
        ],
    },
    {
        id: "deep-focus",
        title: "Deep focus",
        intention: "Study or work",
        description: "Longer passages with fewer interruptions for attentive work and reflection.",
        duration: "About 70–95 min",
        chapters: [
            { surahId: 18, name: "Al-Kahf" },
            { surahId: 36, name: "Ya-Sin" },
            { surahId: 55, name: "Ar-Rahman" },
        ],
    },
    {
        id: "night-protection",
        title: "Night protection",
        intention: "Wind down",
        description: "A calm evening sequence centred on familiar chapters often read before rest.",
        duration: "About 20–35 min",
        chapters: [
            { surahId: 32, name: "As-Sajdah" },
            { surahId: 67, name: "Al-Mulk" },
            { surahId: 112, name: "Al-Ikhlas" },
            { surahId: 113, name: "Al-Falaq" },
            { surahId: 114, name: "An-Nas" },
        ],
    },
    {
        id: "ruqyah-and-protection",
        title: "Ruqyah & protection",
        intention: "Listen with care",
        description: "Quran recitation commonly included in personal ruqyah. This collection makes no medical claim.",
        duration: "Extended listening",
        chapters: [
            { surahId: 1, name: "Al-Fatihah" },
            { surahId: 2, name: "Al-Baqarah" },
            { surahId: 112, name: "Al-Ikhlas" },
            { surahId: 113, name: "Al-Falaq" },
            { surahId: 114, name: "An-Nas" },
        ],
    },
    {
        id: "memorisation-practice",
        title: "Memorisation practice",
        intention: "Short surahs",
        description: "A compact sequence from Ad-Duha to An-Nas for repetition, recall and prayer preparation.",
        duration: "About 20–30 min",
        chapters: [
            { surahId: 93, name: "Ad-Duha" }, { surahId: 94, name: "Ash-Sharh" },
            { surahId: 95, name: "At-Tin" }, { surahId: 96, name: "Al-'Alaq" },
            { surahId: 97, name: "Al-Qadr" }, { surahId: 98, name: "Al-Bayyinah" },
            { surahId: 99, name: "Az-Zalzalah" }, { surahId: 100, name: "Al-'Adiyat" },
            { surahId: 101, name: "Al-Qari'ah" }, { surahId: 102, name: "At-Takathur" },
            { surahId: 103, name: "Al-'Asr" }, { surahId: 104, name: "Al-Humazah" },
            { surahId: 105, name: "Al-Fil" }, { surahId: 106, name: "Quraysh" },
            { surahId: 107, name: "Al-Ma'un" }, { surahId: 108, name: "Al-Kawthar" },
            { surahId: 109, name: "Al-Kafirun" }, { surahId: 110, name: "An-Nasr" },
            { surahId: 111, name: "Al-Masad" }, { surahId: 112, name: "Al-Ikhlas" },
            { surahId: 113, name: "Al-Falaq" }, { surahId: 114, name: "An-Nas" },
        ],
    },
    {
        id: "family-listening",
        title: "Family listening",
        intention: "Listen together",
        description: "A thoughtful set for shared listening, conversation and learning at home.",
        duration: "About 65–90 min",
        chapters: [
            { surahId: 19, name: "Maryam" },
            { surahId: 31, name: "Luqman" },
            { surahId: 49, name: "Al-Hujurat" },
            { surahId: 55, name: "Ar-Rahman" },
        ],
    },
];
