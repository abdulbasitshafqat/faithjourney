export interface PrayerTimes {
    Fajr: string;
    Sunrise: string;
    Dhuhr: string;
    Asr: string;
    Maghrib: string;
    Isha: string;
    [key: string]: string;
}

export interface DayTimes {
    /** "HH:MM" in the location's own time zone, for display. */
    timings: PrayerTimes;
    /** Exact moments with offset, for countdowns and alerts. Correct even when the phone is in another time zone. */
    instants: PrayerTimes;
    date: {
        readable: string;
        timestamp: string;
        hijri: { date: string; month: { number: number; en: string; ar: string }; year: string; day: string };
        gregorian: { date: string };
    };
    meta: { method: { id: number; name: string }; school: string; timezone: string };
}

export interface PrayerTimesResponse { code: number; status: string; data: DayTimes }
export interface CalendarResponse { code: number; status: string; data: DayTimes[] }

/** 0 lets the service choose the authority closest to the location. */
export const AUTO_METHOD = 0;

export const CALCULATION_METHODS = [
    { id: AUTO_METHOD, name: "Automatic (closest authority)" },    { id: 1, name: "University of Islamic Sciences, Karachi" },
    { id: 2, name: "Islamic Society of North America (ISNA)" },
    { id: 3, name: "Muslim World League" },
    { id: 4, name: "Umm Al-Qura University, Makkah" },
    { id: 5, name: "Egyptian General Authority of Survey" },
    { id: 7, name: "Institute of Geophysics, University of Tehran" },
    { id: 8, name: "Gulf Region" },
    { id: 9, name: "Kuwait" },
    { id: 10, name: "Qatar" },
    { id: 11, name: "Majlis Ugama Islam Singapura, Singapore" },
    { id: 12, name: "Union Organization islamic de France" },
    { id: 13, name: "Diyanet İşleri Başkanlığı, Turkey" },
    { id: 14, name: "Spiritual Administration of Muslims of Russia" },
    { id: 15, name: "Moonsighting Committee Worldwide" },
];

const CACHE_NAME = "fj-prayer-v1";

/** Network first, then the last saved copy, so times still show with no connection. */
async function fetchWithFallback<T>(url: string, label: string): Promise<T> {
    const store = typeof caches !== "undefined" ? await caches.open(CACHE_NAME).catch(() => null) : null;
    try {
        const response = await fetch(url, { signal: AbortSignal.timeout(12000) });
        if (!response.ok) throw new Error(`${label} returned ${response.status}`);
        await store?.put(url, response.clone()).catch(() => undefined);
        return await response.json() as T;
    } catch (error) {
        const saved = await store?.match(url);
        if (saved) return await saved.json() as T;
        throw error;
    }
}

type RawDay = Omit<DayTimes, "instants">;

function normalizeDay(raw: RawDay): DayTimes {
    const timings = Object.fromEntries(Object.entries(raw.timings).map(([name, iso]) => [name, iso.slice(11, 16)])) as PrayerTimes;
    return { ...raw, timings, instants: raw.timings };
}

function params(latitude: number, longitude: number, method: number, school: number): string {
    // Rounded to about 100 m: precise enough for prayer times, and kinder to privacy and caching.
    const query = new URLSearchParams({ latitude: latitude.toFixed(3), longitude: longitude.toFixed(3), school: String(school), iso8601: "true" });
    if (method !== AUTO_METHOD) query.set("method", String(method));
    return query.toString();
}

export async function getPrayerCalendar(
    latitude: number, longitude: number, method = AUTO_METHOD, school = 1, month?: number, year?: number,
): Promise<CalendarResponse> {
    const now = new Date();
    const url = `https://api.aladhan.com/v1/calendar/${year ?? now.getFullYear()}/${month ?? now.getMonth() + 1}?${params(latitude, longitude, method, school)}`;
    const raw = await fetchWithFallback<{ code: number; status: string; data: RawDay[] }>(url, "Prayer calendar");
    return { ...raw, data: raw.data.map(normalizeDay) };
}

/** Today at the location, read from the month so one saved download covers the whole month offline. */
export async function getPrayerTimes(latitude: number, longitude: number, method = AUTO_METHOD, school = 1): Promise<PrayerTimesResponse> {
    const calendar = await getPrayerCalendar(latitude, longitude, method, school);
    const zone = calendar.data[0]?.meta.timezone;
    const parts = new Intl.DateTimeFormat("en-CA", { timeZone: zone, year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date());
    const [year, month, day] = parts.split("-");
    const find = (days: DayTimes[]) => days.find((d) => d.date.gregorian.date === `${day}-${month}-${year}`);
    let today = find(calendar.data);
    // On the first or last day of a month the location can already be in a different month from the phone.
    if (!today) today = find((await getPrayerCalendar(latitude, longitude, method, school, Number(month), Number(year))).data);
    if (!today) throw new Error("Today's prayer times were missing from the calendar");
    return { code: calendar.code, status: calendar.status, data: today };
}

/** The calendar date at the location, which can differ from the phone's date. */
export function gregorianDate(day: DayTimes): Date {
    const [d, m, y] = day.date.gregorian.date.split("-").map(Number);
    return new Date(y, m - 1, d, 12);
}
