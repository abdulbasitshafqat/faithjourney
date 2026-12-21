import { dailyVerses } from "@/lib/data/daily-verses";
import verseText from "@/lib/data/daily-verses-text.json";
import { duasData, type Dua } from "@/lib/data/duas";
import { surahNames } from "@/lib/data/surah-names";
import { allLessons, type FlatLesson } from "@/lib/data/paths";
import { dayNumber } from "@/lib/dates";
import type { JourneyState } from "@/lib/journey/store";

const pick = <T,>(list: readonly T[], n: number): T => list[((n % list.length) + list.length) % list.length];

export interface VerseOfTheDay { key: string; surah: number; ayah: number; surahName: string; arabic: string; en: string; ur: string; prompt: string }

export function verseOfTheDay(date = new Date()): VerseOfTheDay {
    const { surah, ayah, prompt } = pick(dailyVerses, dayNumber(date));
    const key = `${surah}:${ayah}`;
    return { key, surah, ayah, prompt, surahName: surahNames[surah - 1], ...(verseText as Record<string, { arabic: string; en: string; ur: string }>)[key] };
}

export const duaOfTheDay = (date = new Date()): Dua => pick(duasData, dayNumber(date));

/** The first unfinished lesson, preferring the path the person is already on. Anyone can still open any lesson. */
export function nextLesson(state: JourneyState): FlatLesson | null {
    const open = allLessons.filter((lesson) => !state.lessons[lesson.id]);
    if (!open.length) return null;
    const recent = Object.entries(state.lessons).sort(([, a], [, b]) => (a.day < b.day ? 1 : -1))[0]?.[0];
    const path = recent?.split("/")[0];
    return open.find((lesson) => lesson.pathSlug === path) ?? open[0];
}
