import assert from "node:assert/strict";
import { test } from "node:test";
import { getStreak, mergeStates, normalizeState, type JourneyState } from "@/lib/journey/store";
import { calculateZakat } from "@/lib/zakat";
import { getUpcomingEvents, toHijri } from "@/lib/hijri";
import { dayKey, dayNumber } from "@/lib/dates";
import { buildPrayerNotifications } from "@/lib/prayer-alerts";
import { findNextPrayer } from "@/components/home/NextPrayer";
import { allLessons } from "@/lib/data/paths";
import { guideCards, guideExtras, guides } from "@/lib/data/guides";
import { nextLesson, verseOfTheDay } from "@/lib/daily";
import type { DayTimes } from "@/lib/api/prayer-times";

const empty: JourneyState = { version: 1, days: {}, lessons: {}, guides: {}, prayers: {}, excused: {}, journal: [], lastRead: null };
const today = new Date(2026, 11, 22, 4, 30);
const zero = { cash: 0, gold: 0, silver: 0, business: 0, investments: 0, receivables: 0, debts: 0 };

test("a streak counts back from today, or from yesterday if today is still open", () => {
    const days = { "2026-12-19": ["verse"], "2026-12-20": ["verse"], "2026-12-21": ["dua"] } as JourneyState["days"];
    assert.deepEqual(getStreak({ ...empty, days }, today), { current: 3, best: 3, doneToday: false });
    assert.equal(getStreak({ ...empty, days: { ...days, "2026-12-22": ["quran"] } }, today).current, 4);
});

test("a missed day breaks the streak, and an excused day does not", () => {
    const days = { "2026-12-18": ["verse"], "2026-12-19": ["verse"], "2026-12-21": ["verse"] } as JourneyState["days"];
    assert.equal(getStreak({ ...empty, days }, today).current, 1);
    assert.equal(getStreak({ ...empty, days }, today).best, 2);
    assert.equal(getStreak({ ...empty, days, excused: { "2026-12-20": true } }, today).current, 3);
});

test("days follow local time, not UTC", () => {
    assert.equal(dayKey(new Date(2026, 11, 22, 0, 5)), "2026-12-22");
    assert.equal(dayNumber(new Date(2026, 0, 2, 23, 59)), 1);
});

test("restoring a backup never loses local progress and rejects foreign files", () => {
    const a = { ...empty, days: { "2026-12-20": ["verse"] }, lessons: { x: { day: "2026-12-20", score: 2, total: 2 } } } as JourneyState;
    const b = { ...empty, days: { "2026-12-20": ["dua"] }, lessons: { x: { day: "2026-12-19", score: 1, total: 2 } } } as JourneyState;
    const merged = mergeStates(a, b);
    assert.deepEqual(merged.days["2026-12-20"], ["verse", "dua"]);
    assert.equal(merged.lessons.x.score, 2);
    assert.equal(normalizeState({ hello: 1 }), null);
    assert.equal(normalizeState([1]), null);
    assert.deepEqual(normalizeState({ version: 1, days: { a: "bad" }, journal: [null, 4], lastRead: { surah: 999 } }), empty);
});

test("zakat is only due at or above nisab", () => {
    assert.equal(calculateZakat({ ...zero, cash: 1000 }, "silver", 0).status, "need-price");
    assert.equal(calculateZakat({ ...zero, cash: 612 }, "silver", 1).zakat, 0);
    assert.equal(calculateZakat({ ...zero, cash: 10000 }, "silver", 1).zakat, 250);
    assert.equal(calculateZakat({ ...zero, cash: 1000, debts: 500 }, "silver", 1).status, "below");
});

test("Hijri dates match the Umm al-Qura calendar", () => {
    assert.deepEqual(toHijri(new Date(2026, 11, 22, 12)), { day: 13, month: 7, year: 1448 });
    const ramadan = getUpcomingEvents(today, 7).find((e) => e.name === "Ramadan begins")!;
    assert.equal(dayKey(ramadan.date), "2027-02-08");
});

const makeDay = (date: string): DayTimes => {
    const t = { Fajr: "05:31", Sunrise: "06:58", Dhuhr: "12:01", Asr: "15:27", Maghrib: "17:04", Isha: "18:31" };
    const instants = Object.fromEntries(Object.entries(t).map(([k, v]) => [k, `${date}T${v}:00+05:00`]));
    return { timings: t, instants, date: {}, meta: {} } as unknown as DayTimes;
};

test("the next prayer is never Sunrise, and rolls over to Fajr after Isha", () => {
    const day = makeDay("2026-12-22");
    assert.equal(findNextPrayer(day, new Date("2026-12-22T06:00:00+05:00")).name, "Dhuhr");
    const late = findNextPrayer(day, new Date("2026-12-22T21:00:00+05:00"));
    assert.equal(late.name, "Fajr");
    assert.equal(late.at.toISOString(), new Date("2026-12-23T05:31:00+05:00").toISOString());
});

test("alerts cover 14 days with unique, repeatable ids and nothing in the past", () => {
    const days = Array.from({ length: 31 }, (_, i) => makeDay(`2026-12-${String(i + 1).padStart(2, "0")}`));
    const now = new Date("2026-12-10T13:00:00+05:00");
    const run = () => buildPrayerNotifications(days, ["Fajr", "Dhuhr", "Isha"], now, "makkah.mp3", "c");
    const list = run();
    assert.equal(list.length, 42);
    assert.equal(new Set(list.map((n) => n.id)).size, list.length);
    assert.deepEqual(run().map((n) => n.id), list.map((n) => n.id));
    assert.ok(list.every((n) => n.schedule!.at! > now && n.id < 710000));
});

test("lesson and guide content is well formed", () => {
    assert.equal(new Set(allLessons.map((l) => l.id)).size, allLessons.length);
    for (const l of allLessons) for (const q of l.quiz) {
        assert.ok(q.options[q.answer], `${l.id}: ${q.question}`);
        assert.equal(new Set(q.options).size, q.options.length);
    }
    const slugs = new Set(guideCards.map((g) => g.slug));
    assert.equal(slugs.size, guideCards.length);
    for (const g of [...guides, ...Object.values(guideExtras)]) for (const r of g.related) assert.ok(slugs.has(r), r);
});

test("every day has a verse, and finished lessons are skipped", () => {
    for (let i = 0; i < 400; i += 1) assert.ok(verseOfTheDay(new Date(2026, 11, 1 + i)).en);
    const first = nextLesson(empty)!;
    assert.notEqual(nextLesson({ ...empty, lessons: { [first.id]: { day: "2026-12-22", score: 2, total: 2 } } })!.id, first.id);
});
