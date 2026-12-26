import {
    CalculationMethod,
    Coordinates,
    HighLatitudeRule,
    Madhab,
    PolarCircleResolution,
    PrayerTimes as AdhanPrayerTimes,
} from "adhan";
import tzLookup from "tz-lookup";

export interface PrayerTimes {
    Fajr: string;
    Sunrise: string;
    Dhuhr: string;
    Asr: string;
    Maghrib: string;
    Isha: string;
    [key: string]: string;
}

interface HijriDate {
    date: string;
    month: { en: string; ar: string; number?: number };
    year: string;
    day: string;
}

interface PrayerDate {
    readable: string;
    timestamp: string;
    hijri: HijriDate;
    gregorian?: {
        date: string;
        format?: string;
        day: string;
        weekday?: { en: string; ar?: string };
        month: { number: number; en: string; ar?: string };
        year: string;
    };
}

interface PrayerMeta {
    method: { id: number; name: string };
    school: string;
    timezone?: string;
}

export interface PrayerTimesResponse {
    code: number;
    status: string;
    source?: "aladhan" | "local";
    data: {
        timings: PrayerTimes;
        date: PrayerDate;
        meta: PrayerMeta;
    };
}

export interface CalendarResponse {
    code: number;
    status: string;
    source?: "aladhan" | "local";
    data: PrayerTimesResponse["data"][];
}

export const CALCULATION_METHODS = [
    { id: 1, name: "University of Islamic Sciences, Karachi" },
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

const HIJRI_MONTHS = [
    "Muharram", "Safar", "Rabi al-Awwal", "Rabi al-Thani", "Jumada al-Awwal", "Jumada al-Thani",
    "Rajab", "Sha'ban", "Ramadan", "Shawwal", "Dhu al-Qi'dah", "Dhu al-Hijjah",
];

function datePartsInZone(date: Date, timeZone: string) {
    const parts = new Intl.DateTimeFormat("en-GB", {
        timeZone, year: "numeric", month: "2-digit", day: "2-digit",
    }).formatToParts(date);
    const values = Object.fromEntries(parts.map(({ type, value }) => [type, value]));
    return { year: Number(values.year), month: Number(values.month), day: Number(values.day) };
}

function safeTimeZone(latitude: number, longitude: number) {
    try {
        return tzLookup(latitude, longitude);
    } catch {
        return Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC";
    }
}

function gregorianDateKey(date: Date, timeZone: string) {
    const { year, month, day } = datePartsInZone(date, timeZone);
    return `${year}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
}

function parseDateKey(key: string) {
    const [year, month, day] = key.split("-").map(Number);
    return { year, month, day };
}

function makeLocalDate(year: number, month: number, day: number) {
    // Adhan reads only these Gregorian date fields; the selected location's
    // timezone is applied when its absolute prayer instants are formatted.
    return new Date(year, month - 1, day, 12, 0, 0, 0);
}

function makeZonedNoon(year: number, month: number, day: number, timeZone: string) {
    const targetUtc = Date.UTC(year, month - 1, day, 12, 0, 0, 0);
    let instant = targetUtc;
    for (let attempt = 0; attempt < 3; attempt += 1) {
        const parts = new Intl.DateTimeFormat("en-GB", {
            timeZone, year: "numeric", month: "2-digit", day: "2-digit",
            hour: "2-digit", minute: "2-digit", second: "2-digit", hourCycle: "h23",
        }).formatToParts(new Date(instant));
        const values = Object.fromEntries(parts.map(({ type, value }) => [type, Number(value)]));
        const representedUtc = Date.UTC(values.year, values.month - 1, values.day, values.hour, values.minute, values.second);
        instant += targetUtc - representedUtc;
    }
    return new Date(instant);
}

function getHijriDate(dateKey: string, timeZone: string): HijriDate {
    const { year, month, day } = parseDateKey(dateKey);
    const date = makeZonedNoon(year, month, day, timeZone);
    let hijri: HijriDate;
    try {
        const formatter = new Intl.DateTimeFormat("en-u-ca-islamic-umalqura-nu-latn", {
            timeZone, day: "numeric", month: "numeric", year: "numeric",
        });
        const parts = Object.fromEntries(formatter.formatToParts(date).map(({ type, value }) => [type, value]));
        const hijriDay = Number(parts.day);
        const hijriMonth = Number(parts.month);
        const hijriYear = Number(parts.year);
        hijri = {
            date: `${String(hijriDay).padStart(2, "0")}-${String(hijriMonth).padStart(2, "0")}-${hijriYear}`,
            day: String(hijriDay).padStart(2, "0"),
            month: { en: HIJRI_MONTHS[hijriMonth - 1] || "Hijri month", ar: "", number: hijriMonth },
            year: String(hijriYear),
        };
    } catch {
        hijri = { date: "", day: "", month: { en: "Hijri date unavailable", ar: "" }, year: "" };
    }
    return hijri;
}

function formatInZone(date: Date, timeZone: string, options: Intl.DateTimeFormatOptions) {
    return new Intl.DateTimeFormat("en-GB", { timeZone, ...options }).format(date);
}

function methodParameters(method: number, school: number, dateKey: string, timeZone: string) {
    const { year, month, day } = parseDateKey(dateKey);
    const parameters = (() => {
        switch (method) {
            case 1: return CalculationMethod.Karachi();
            case 2: return CalculationMethod.NorthAmerica();
            case 3: return CalculationMethod.MuslimWorldLeague();
            case 4: return CalculationMethod.UmmAlQura();
            case 5: return CalculationMethod.Egyptian();
            case 7: return CalculationMethod.Tehran();
            case 8: {
                const custom = CalculationMethod.Other();
                custom.fajrAngle = 19.5;
                custom.ishaInterval = 90;
                return custom;
            }
            case 9: return CalculationMethod.Kuwait();
            case 10: return CalculationMethod.Qatar();
            case 11: return CalculationMethod.Singapore();
            case 12: {
                const custom = CalculationMethod.Other();
                custom.fajrAngle = 12;
                custom.ishaAngle = 12;
                return custom;
            }
            case 13: return CalculationMethod.Turkey();
            case 14: {
                const custom = CalculationMethod.Other();
                custom.fajrAngle = 16;
                custom.ishaAngle = 15;
                return custom;
            }
            case 15: return CalculationMethod.MoonsightingCommittee();
            default: return CalculationMethod.Karachi();
        }
    })();
    parameters.madhab = school === 1 ? Madhab.Hanafi : Madhab.Shafi;
    const hijri = getHijriDate(dateKey, timeZone);
    if (method === 4 && Number(hijri.month.number) === 9) parameters.ishaInterval = 120;
    parameters.polarCircleResolution = PolarCircleResolution.AqrabYaum;
    return parameters;
}

/** About 1 km. The provider never needs an exact position, and prayer times change by only a few seconds. */
const roundForProvider = (degrees: number) => degrees.toFixed(2);

function localPrayerDay(latitude: number, longitude: number, method: number, school: number, dateKey: string, timeZone: string): PrayerTimesResponse["data"] {
    const { year, month, day } = parseDateKey(dateKey);
    const coordinates = new Coordinates(latitude, longitude);
    const parameters = methodParameters(method, school, dateKey, timeZone);
    parameters.highLatitudeRule = HighLatitudeRule.recommended(coordinates);
    const dayTimes = new AdhanPrayerTimes(coordinates, makeLocalDate(year, month, day), parameters);
    const time = (value: Date) => formatInZone(value, timeZone, { hour: "2-digit", minute: "2-digit", hourCycle: "h23" });
    const date = makeZonedNoon(year, month, day, timeZone);
    const monthName = new Intl.DateTimeFormat("en", { timeZone: "UTC", month: "long" })
        .format(new Date(Date.UTC(year, month - 1, 15)));
    const hijri = getHijriDate(dateKey, timeZone);
    return {
        timings: {
            Fajr: time(dayTimes.fajr),
            Sunrise: time(dayTimes.sunrise),
            Dhuhr: time(dayTimes.dhuhr),
            Asr: time(dayTimes.asr),
            Maghrib: time(dayTimes.maghrib),
            Isha: time(dayTimes.isha),
        },
        date: {
            readable: formatInZone(date, timeZone, { day: "2-digit", month: "short", year: "numeric" }),
            timestamp: String(Math.floor(date.getTime() / 1000)),
            hijri,
            gregorian: {
                date: `${String(day).padStart(2, "0")}-${String(month).padStart(2, "0")}-${year}`,
                day: String(day),
                month: { number: month, en: monthName },
                year: String(year),
            },
        },
        meta: {
            method: { id: method, name: CALCULATION_METHODS.find((item) => item.id === method)?.name || CALCULATION_METHODS[0].name },
            school: school === 1 ? "Hanafi" : "Shafi",
            timezone: timeZone,
        },
    };
}

function makeLocalResponse(latitude: number, longitude: number, method: number, school: number, dateKey?: string): PrayerTimesResponse {
    const timeZone = safeTimeZone(latitude, longitude);
    const key = dateKey || gregorianDateKey(new Date(), timeZone);
    return { code: 200, status: "OK", source: "local", data: localPrayerDay(latitude, longitude, method, school, key, timeZone) };
}

function makeLocalCalendar(latitude: number, longitude: number, method: number, school: number, month: number, year: number): CalendarResponse {
    const timeZone = safeTimeZone(latitude, longitude);
    const daysInMonth = new Date(year, month, 0).getDate();
    const data = Array.from({ length: daysInMonth }, (_, index) => {
        const key = `${year}-${String(month).padStart(2, "0")}-${String(index + 1).padStart(2, "0")}`;
        return localPrayerDay(latitude, longitude, method, school, key, timeZone);
    });
    return { code: 200, status: "OK", source: "local", data };
}

async function fetchJson<T>(url: string): Promise<T> {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 5_000);
    try {
        const response = await fetch(url, { signal: controller.signal, cache: "no-store" });
        if (!response.ok) throw new Error(`Prayer-time service returned ${response.status}`);
        return await response.json() as T;
    } finally {
        clearTimeout(timeout);
    }
}

function hasValidTimings(value: unknown): value is PrayerTimesResponse {
    if (!value || typeof value !== "object") return false;
    const payload = value as Partial<PrayerTimesResponse>;
    const timings = payload.data?.timings;
    return Boolean(timings && ["Fajr", "Sunrise", "Dhuhr", "Asr", "Maghrib", "Isha"].every((key) => typeof timings[key] === "string"));
}

export async function getPrayerTimes(
    latitude: number,
    longitude: number,
    method = 1,
    school = 1,
): Promise<PrayerTimesResponse> {
    const timestamp = Math.floor(Date.now() / 1000);
    const url = `https://api.aladhan.com/v1/timings/${timestamp}?latitude=${roundForProvider(latitude)}&longitude=${roundForProvider(longitude)}&method=${method}&school=${school}`;
    try {
        const payload = await fetchJson<unknown>(url);
        if (hasValidTimings(payload)) return { ...payload, source: "aladhan" };
    } catch (error) {
        console.warn("Prayer-time provider unavailable; using on-device calculation.", error);
    }
    return makeLocalResponse(latitude, longitude, method, school);
}

export async function getPrayerCalendar(
    latitude: number,
    longitude: number,
    method = 1,
    school = 1,
    month?: number,
    year?: number,
): Promise<CalendarResponse> {
    const today = new Date();
    const targetMonth = month || today.getMonth() + 1;
    const targetYear = year || today.getFullYear();
    const url = `https://api.aladhan.com/v1/calendar?latitude=${roundForProvider(latitude)}&longitude=${roundForProvider(longitude)}&method=${method}&school=${school}&month=${targetMonth}&year=${targetYear}`;
    try {
        const payload = await fetchJson<CalendarResponse>(url);
        if (Array.isArray(payload?.data) && payload.data.length > 0 && hasValidTimings({ data: payload.data[0] })) {
            return { ...payload, source: "aladhan" };
        }
    } catch (error) {
        console.warn("Prayer calendar provider unavailable; using on-device calculation.", error);
    }
    return makeLocalCalendar(latitude, longitude, method, school, targetMonth, targetYear);
}
