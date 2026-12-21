"use client";

import { useSyncExternalStore } from "react";
import { addDays, dayKey } from "@/lib/dates";

/** Local-first progress. Works without an account and never leaves the device unless exported. */
export type DailyItem = "verse" | "lesson" | "dua" | "dhikr" | "reflect" | "quran" | "prayer";
export const PRAYERS = ["Fajr", "Dhuhr", "Asr", "Maghrib", "Isha"] as const;
export type PrayerName = (typeof PRAYERS)[number];

export interface JournalEntry { id: string; day: string; prompt: string; text: string; reference?: string }
export interface LastRead { surah: number; ayah: number; at: string }

export interface JourneyState {
    version: 1;
    days: Record<string, DailyItem[]>;
    lessons: Record<string, { day: string; score: number; total: number }>;
    guides: Record<string, string>;
    prayers: Record<string, PrayerName[]>;
    excused: Record<string, true>;
    journal: JournalEntry[];
    lastRead: LastRead | null;
}

const KEY = "fj_journey_v1";
const EMPTY: JourneyState = { version: 1, days: {}, lessons: {}, guides: {}, prayers: {}, excused: {}, journal: [], lastRead: null };

let cache: JourneyState | null = null;
const listeners = new Set<() => void>();

const isObject = (value: unknown): value is Record<string, unknown> =>
    typeof value === "object" && value !== null && !Array.isArray(value);

/** Accepts anything and returns a safe state, so a damaged or foreign file can never break the app. */
export function normalizeState(input: unknown): JourneyState | null {
    if (!isObject(input) || input.version !== 1) return null;
    const lastRead = isObject(input.lastRead) && Number(input.lastRead.surah) >= 1 && Number(input.lastRead.surah) <= 114
        ? { surah: Number(input.lastRead.surah), ayah: Math.max(1, Number(input.lastRead.ayah) || 1), at: String(input.lastRead.at ?? "") }
        : null;
    const listRecord = <T extends string>(value: unknown) =>
        Object.fromEntries(Object.entries(isObject(value) ? value : {}).filter(([, v]) => Array.isArray(v))) as Record<string, T[]>;
    return {
        version: 1,
        days: listRecord<DailyItem>(input.days),
        prayers: listRecord<PrayerName>(input.prayers),
        lessons: Object.fromEntries(Object.entries(isObject(input.lessons) ? input.lessons : {}).filter(([, v]) => isObject(v))) as JourneyState["lessons"],
        guides: (isObject(input.guides) ? input.guides : {}) as Record<string, string>,
        excused: (isObject(input.excused) ? input.excused : {}) as Record<string, true>,
        journal: (Array.isArray(input.journal) ? input.journal : [])
            .filter((e): e is JournalEntry => isObject(e) && typeof e.id === "string" && typeof e.text === "string" && typeof e.day === "string")
            .map((e) => ({ ...e, prompt: typeof e.prompt === "string" ? e.prompt : "" })),
        lastRead,
    };
}

function read(): JourneyState {
    if (cache) return cache;
    if (typeof window === "undefined") return EMPTY;
    try {
        const raw = localStorage.getItem(KEY);
        cache = (raw ? normalizeState(JSON.parse(raw)) : null) ?? EMPTY;
    } catch {
        cache = EMPTY;
    }
    return cache;
}

function write(next: JourneyState) {
    cache = next;
    try {
        localStorage.setItem(KEY, JSON.stringify(next));
    } catch (error) {
        console.warn("Progress could not be saved on this device.", error);
    }
    listeners.forEach((listener) => listener());
}

function onStorage(event: StorageEvent) {
    if (event.key !== KEY && event.key !== null) return;
    cache = null;
    listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
    if (listeners.size === 0) window.addEventListener("storage", onStorage);
    listeners.add(listener);
    return () => {
        listeners.delete(listener);
        if (listeners.size === 0) window.removeEventListener("storage", onStorage);
    };
}

export function useJourney(): JourneyState {
    return useSyncExternalStore(subscribe, read, () => EMPTY);
}

function withItem(state: JourneyState, item: DailyItem, day = dayKey()): JourneyState {
    const items = state.days[day] ?? [];
    return items.includes(item) ? state : { ...state, days: { ...state.days, [day]: [...items, item] } };
}

export function completeItem(item: DailyItem) {
    const state = read();
    const next = withItem(state, item);
    if (next !== state) write(next);
}

export function completeLesson(id: string, score: number, total: number) {
    const state = withItem(read(), "lesson");
    const best = Math.max(score, state.lessons[id]?.score ?? 0);
    write({ ...state, lessons: { ...state.lessons, [id]: { day: state.lessons[id]?.day ?? dayKey(), score: best, total } } });
}

export function toggleGuideRead(slug: string) {
    const state = read();
    const guides = { ...state.guides };
    if (guides[slug]) delete guides[slug];
    else guides[slug] = dayKey();
    write({ ...state, guides });
}

export function togglePrayer(prayer: PrayerName, day = dayKey()) {
    const state = read();
    const current = state.prayers[day] ?? [];
    const has = current.includes(prayer);
    const next = has ? current.filter((p) => p !== prayer) : [...current, prayer];
    const updated = { ...state, prayers: { ...state.prayers, [day]: next } };
    write(has ? updated : withItem(updated, "prayer", day));
}

export function toggleExcused(day = dayKey()) {
    const state = read();
    const excused = { ...state.excused };
    if (excused[day]) delete excused[day];
    else excused[day] = true;
    write({ ...state, excused });
}

export function addJournalEntry(entry: Omit<JournalEntry, "id" | "day">) {
    const state = withItem(read(), "reflect");
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    write({ ...state, journal: [{ ...entry, id, day: dayKey() }, ...state.journal] });
}

export function deleteJournalEntry(id: string) {
    const state = read();
    write({ ...state, journal: state.journal.filter((e) => e.id !== id) });
}

export function setLastRead(surah: number, ayah: number) {
    const before = read();
    const state = withItem(before, "quran");
    if (state === before && state.lastRead?.surah === surah && state.lastRead.ayah === ayah) return;
    write({ ...state, lastRead: { surah, ayah, at: new Date().toISOString() } });
}

/** Uses the account's reading position only when it is newer. Does not count as activity today. */
export function adoptAccountReading(remote: LastRead) {
    const state = read();
    if (!(remote.surah >= 1 && remote.surah <= 114) || (state.lastRead && state.lastRead.at >= remote.at)) return;
    write({ ...state, lastRead: remote });
}

/** Excused days neither add to nor break the streak. Today only counts once something is done. */
export function getStreak(state: JourneyState, today = new Date()): { current: number; best: number; doneToday: boolean } {
    const active = new Set(Object.keys(state.days).filter((day) => state.days[day].length > 0));
    const doneToday = active.has(dayKey(today));

    let current = 0;
    let cursor = doneToday ? today : addDays(today, -1);
    for (let i = 0; i < 3660; i += 1) {
        const key = dayKey(cursor);
        if (active.has(key)) current += 1;
        else if (!state.excused[key]) break;
        cursor = addDays(cursor, -1);
    }

    let best = current;
    let run = 0;
    const sorted = [...active].sort();
    if (sorted.length > 0) {
        const [y, m, d] = sorted[0].split("-").map(Number);
        let day = new Date(y, m - 1, d, 12);
        const end = dayKey(today);
        for (let i = 0; i < 36600 && dayKey(day) <= end; i += 1) {
            const key = dayKey(day);
            if (active.has(key)) { run += 1; best = Math.max(best, run); }
            else if (!state.excused[key]) run = 0;
            day = addDays(day, 1);
        }
    }
    return { current, best, doneToday };
}

export function exportJourney(): string {
    return JSON.stringify(read(), null, 2);
}

/** Merges a backup into what is on the device. Nothing already saved here is lost. */
export function mergeStates(a: JourneyState, b: JourneyState): JourneyState {
    const mergeLists = <T extends string>(x: Record<string, T[]>, y: Record<string, T[]>) => {
        const out: Record<string, T[]> = { ...x };
        for (const [k, v] of Object.entries(y)) out[k] = [...new Set([...(out[k] ?? []), ...v])];
        return out;
    };
    const lessons = { ...a.lessons };
    for (const [id, value] of Object.entries(b.lessons)) {
        if (!lessons[id] || value.score > lessons[id].score) lessons[id] = value;
    }
    const seen = new Set(a.journal.map((e) => e.id));
    const newer = !a.lastRead ? b.lastRead : !b.lastRead ? a.lastRead : a.lastRead.at >= b.lastRead.at ? a.lastRead : b.lastRead;
    return {
        version: 1,
        days: mergeLists(a.days, b.days),
        prayers: mergeLists(a.prayers, b.prayers),
        lessons,
        guides: { ...b.guides, ...a.guides },
        excused: { ...b.excused, ...a.excused },
        journal: [...a.journal, ...b.journal.filter((e) => !seen.has(e.id))].sort((x, y) => (x.day < y.day ? 1 : -1)),
        lastRead: newer,
    };
}

export function importJourney(json: string): boolean {
    try {
        const incoming = normalizeState(JSON.parse(json));
        if (!incoming) return false;
        write(mergeStates(read(), incoming));
        return true;
    } catch {
        return false;
    }
}

export function clearJourney() {
    write(EMPTY);
}
