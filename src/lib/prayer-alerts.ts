"use client";

import { LocalNotifications, type LocalNotificationSchema } from "@capacitor/local-notifications";
import { getPrayerCalendar, type DayTimes } from "@/lib/api/prayer-times";
import { getCalculationSettings, getSavedLocation } from "@/lib/location";
import { PRAYERS, type PrayerName } from "@/lib/journey/store";
import { addDays, dayNumber } from "@/lib/dates";
import { dailyAyats } from "@/lib/data/daily-ayats";
import { duasData } from "@/lib/data/duas";

/**
 * One place that schedules every notification.
 * Alerts are rebuilt for the next DAYS_AHEAD days each time the app opens, so they keep going
 * for anyone who opens it at least once in that window.
 */
const DAYS_AHEAD = 14;
const PRAYER_KEY = "fj_web_scheduled_prayers";
const PREFS_KEY = "fj_notification_preferences";
const ID_BASE = 700000;
const DAILY_IDS = { ayat: 710000, dua: 720000, journey: 730000 } as const;
const LEGACY_IDS = [88888, 99999];

const SOUNDS: Record<string, string> = { makkah: "makkah", madina: "madinah", "al-afasy": "alafasay", "abdul-basit": "adhan" };

export interface ReminderPrefs { dailyAyat: boolean; dailyDua: boolean; dailyJourney: boolean; journeyTime: string }
const DEFAULT_PREFS: ReminderPrefs = { dailyAyat: false, dailyDua: false, dailyJourney: false, journeyTime: "20:30" };

type CapacitorWindow = Window & { Capacitor?: { isNativePlatform?: () => boolean; isPluginAvailable?: (name: string) => boolean; getPlatform?: () => string } };
const capacitor = () => (typeof window === "undefined" ? undefined : (window as CapacitorWindow).Capacitor);

export const alertsSupported = () => Boolean(capacitor()?.isNativePlatform?.() && capacitor()?.isPluginAvailable?.("LocalNotifications"));

function readJson(key: string): unknown {
    try { return JSON.parse(localStorage.getItem(key) ?? "null"); } catch { return null; }
}

export function getPrayerAlerts(): PrayerName[] {
    const stored = readJson(PRAYER_KEY);
    const old = readJson(PREFS_KEY) as Record<string, unknown> | null;
    // Earlier versions saved switches in Notification Center that were never scheduled. Honour them now.
    const legacy = PRAYERS.filter((p) => old?.[p] === true);
    const current = Array.isArray(stored) ? PRAYERS.filter((p) => stored.includes(p)) : [];
    return PRAYERS.filter((p) => current.includes(p) || legacy.includes(p));
}

export function getReminderPrefs(): ReminderPrefs {
    const stored = (readJson(PREFS_KEY) ?? {}) as Partial<ReminderPrefs>;
    return {
        dailyAyat: stored.dailyAyat === true,
        dailyDua: stored.dailyDua === true,
        dailyJourney: stored.dailyJourney === true,
        journeyTime: /^\d{2}:\d{2}$/.test(stored.journeyTime ?? "") ? stored.journeyTime! : DEFAULT_PREFS.journeyTime,
    };
}

export type AlertResult = "scheduled" | "saved" | "denied" | "failed";

async function ensurePermission(): Promise<boolean> {
    const current = await LocalNotifications.checkPermissions();
    if (current.display === "granted") return true;
    return (await LocalNotifications.requestPermissions()).display === "granted";
}

export async function setPrayerAlert(prayer: PrayerName, enabled: boolean): Promise<AlertResult> {
    if (enabled && alertsSupported() && !(await ensurePermission())) return "denied";
    const next = PRAYERS.filter((p) => (p === prayer ? enabled : getPrayerAlerts().includes(p)));
    localStorage.setItem(PREFS_KEY, JSON.stringify(getReminderPrefs())); // drops the old per-prayer switches
    localStorage.setItem(PRAYER_KEY, JSON.stringify(next));
    return sync();
}

export async function setReminderPrefs(prefs: ReminderPrefs): Promise<AlertResult> {
    const wantsAny = prefs.dailyAyat || prefs.dailyDua || prefs.dailyJourney;
    if (wantsAny && alertsSupported() && !(await ensurePermission())) return "denied";
    localStorage.setItem(PRAYER_KEY, JSON.stringify(getPrayerAlerts()));
    localStorage.setItem(PREFS_KEY, JSON.stringify(prefs));
    return sync();
}

async function sync(): Promise<AlertResult> {
    if (!alertsSupported()) return "saved";
    try { await refreshAlerts(); return "scheduled"; }
    catch (error) { console.error("Alerts could not be scheduled.", error); return "failed"; }
}

async function upcomingDays(): Promise<DayTimes[]> {
    const { lat, lng } = getSavedLocation();
    const { method, school } = getCalculationSettings();
    const now = new Date();
    const end = addDays(now, DAYS_AHEAD);
    const days = [...(await getPrayerCalendar(lat, lng, method, school, now.getMonth() + 1, now.getFullYear())).data];
    if (end.getMonth() !== now.getMonth()) {
        days.push(...(await getPrayerCalendar(lat, lng, method, school, end.getMonth() + 1, end.getFullYear())).data);
    }
    return days;
}

export function buildPrayerNotifications(days: DayTimes[], prayers: PrayerName[], now: Date, sound: string, channelId: string): LocalNotificationSchema[] {
    const end = addDays(now, DAYS_AHEAD).getTime();
    return days.flatMap((day) => prayers.flatMap((prayer) => {
        const at = new Date(day.instants[prayer]);
        if (at <= now || at.getTime() > end) return [];
        // Same prayer on the same day always gets the same id, so rebuilding can never duplicate an alert.
        const id = ID_BASE + (dayNumber(at) % 1000) * 5 + PRAYERS.indexOf(prayer);
        return [{ id, title: `Time for ${prayer}`, body: `It is ${day.timings[prayer]}. Come to prayer.`, schedule: { at, allowWhileIdle: true }, sound, channelId, extra: { prayerName: prayer, route: "/prayer-times" } }];
    }));
}

function buildDailyNotifications(prefs: ReminderPrefs, now: Date): LocalNotificationSchema[] {
    const out: LocalNotificationSchema[] = [];
    const at = (offset: number, hours: number, minutes: number) => {
        const date = addDays(now, offset);
        date.setHours(hours, minutes, 0, 0);
        return date;
    };
    const [jh, jm] = prefs.journeyTime.split(":").map(Number);
    for (let i = 0; i < DAYS_AHEAD; i += 1) {
        const n = dayNumber(addDays(now, i));
        if (prefs.dailyAyat) {
            const ayat = dailyAyats[n % dailyAyats.length];
            out.push({ id: DAILY_IDS.ayat + i, title: "Verse of the day", body: `${ayat.text} (${ayat.reference})`, schedule: { at: at(i, 9, 0) }, extra: { route: "/journey" } });
        }
        if (prefs.dailyDua) {
            const dua = duasData[n % duasData.length];
            out.push({ id: DAILY_IDS.dua + i, title: "Dua of the day", body: dua.translations.en, schedule: { at: at(i, 18, 0) }, extra: { route: "/duas" } });
        }
        if (prefs.dailyJourney) {
            out.push({ id: DAILY_IDS.journey + i, title: "A few minutes for your heart", body: "Today's short lesson is ready when you are.", schedule: { at: at(i, jh, jm) }, extra: { route: "/journey" } });
        }
    }
    return out.filter((n) => n.schedule!.at! > now);
}

let running: Promise<void> | null = null;

/** Safe to call often. If times cannot be loaded, the alerts already scheduled are left alone. */
export function refreshAlerts(): Promise<void> {
    // Queue instead of overlapping: two quick switches must not schedule from stale settings.
    running = (running ?? Promise.resolve()).catch(() => undefined).then(rebuild);
    return running;
}

async function rebuild(): Promise<void> {
    if (!alertsSupported()) return;
    if ((await LocalNotifications.checkPermissions()).display !== "granted") return;

    const prayers = getPrayerAlerts();
    const now = new Date();
    const tone = localStorage.getItem("fj_adhan") ?? "makkah";
    const sound = `${SOUNDS[tone] ?? "adhan"}.mp3`;
    const channelId = `fj-adhan-${tone.replace(/[^a-z0-9-]/gi, "-")}`;

    const next = buildDailyNotifications(getReminderPrefs(), now);
    if (prayers.length) next.push(...buildPrayerNotifications(await upcomingDays(), prayers, now, sound, channelId));

    if (prayers.length && capacitor()?.getPlatform?.() === "android") {
        await LocalNotifications.createChannel({ id: channelId, name: "Prayer alerts", description: "Adhan at each prayer time you choose.", importance: 5, visibility: 1, sound, vibration: true });
    }

    const pending = await LocalNotifications.getPending();
    const ours = pending.notifications.filter((n) => (n.id >= ID_BASE && n.id < 740000) || LEGACY_IDS.includes(n.id) || Boolean(n.extra?.prayerName));
    if (ours.length) await LocalNotifications.cancel({ notifications: ours.map(({ id }) => ({ id })) });
    if (next.length) await LocalNotifications.schedule({ notifications: next });
}

export async function sendTestAlert(): Promise<AlertResult> {
    if (!alertsSupported()) return "saved";
    if (!(await ensurePermission())) return "denied";
    await LocalNotifications.schedule({ notifications: [{ id: 799999, title: "Test alert", body: "Alerts are working on this phone.", schedule: { at: new Date(Date.now() + 10000), allowWhileIdle: true } }] });
    return "scheduled";
}
