import { addDays } from "@/lib/dates";

export interface HijriDate { day: number; month: number; year: number }

export const HIJRI_MONTHS = [
    "Muharram", "Safar", "Rabi al-Awwal", "Rabi al-Thani", "Jumada al-Ula", "Jumada al-Akhirah",
    "Rajab", "Sha'ban", "Ramadan", "Shawwal", "Dhul-Qa'dah", "Dhul-Hijjah",
];

const formatter = typeof Intl !== "undefined"
    ? new Intl.DateTimeFormat("en-u-ca-islamic-umalqura-nu-latn", { day: "numeric", month: "numeric", year: "numeric" })
    : null;

export function toHijri(date: Date): HijriDate {
    const parts = formatter?.formatToParts(date) ?? [];
    const read = (type: string) => parseInt(parts.find((p) => p.type === type)?.value ?? "0", 10);
    return { day: read("day"), month: read("month"), year: read("year") };
}

export function formatHijri(h: HijriDate): string {
    return `${h.day} ${HIJRI_MONTHS[h.month - 1] ?? ""} ${h.year} AH`;
}

export interface IslamicEvent { name: string; note: string; month: number; day: number; href?: string }

/** Only days with a clear basis in the Quran or the authentic Sunnah. */
export const ISLAMIC_EVENTS: IslamicEvent[] = [
    { name: "Fast of Ashura", note: "10 Muharram. Fasting the 9th with it is recommended.", month: 1, day: 10 },
    { name: "Ramadan begins", note: "The month of fasting.", month: 9, day: 1, href: "/guides/fasting" },
    { name: "Last ten nights begin", note: "Seek Laylat al-Qadr, especially in the odd nights.", month: 9, day: 21, href: "/guides/tahajjud-witr" },
    { name: "Eid al-Fitr", note: "Pay Zakat al-Fitr before the prayer.", month: 10, day: 1, href: "/guides/eid" },
    { name: "First ten days of Dhul-Hijjah", note: "Among the best days of the year for good deeds.", month: 12, day: 1, href: "/guides/hajj" },
    { name: "Day of Arafah", note: "Fasting is recommended for those not on Hajj.", month: 12, day: 9, href: "/guides/hajj" },
    { name: "Eid al-Adha", note: "Prayer, then sacrifice.", month: 12, day: 10, href: "/guides/eid" },
];

export interface UpcomingEvent extends IslamicEvent { date: Date; daysAway: number }

/** Dates follow the Umm al-Qura calendar; local moon sighting can move them by a day or two. */
export function getUpcomingEvents(from: Date = new Date(), limit = 4): UpcomingEvent[] {
    const found: UpcomingEvent[] = [];
    const start = new Date(from.getFullYear(), from.getMonth(), from.getDate(), 12);
    for (let i = 0; i < 370 && found.length < limit; i += 1) {
        const date = addDays(start, i);
        const hijri = toHijri(date);
        for (const event of ISLAMIC_EVENTS) {
            if (event.month === hijri.month && event.day === hijri.day) found.push({ ...event, date, daysAway: i });
        }
    }
    return found.slice(0, limit);
}
