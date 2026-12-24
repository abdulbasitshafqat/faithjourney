import { Capacitor } from "@capacitor/core";
import { LocalNotifications } from "@capacitor/local-notifications";
import type { LocalNotificationSchema } from "@capacitor/local-notifications";
import { dailyAyats } from "@/lib/data/daily-ayats";
import { duasData } from "@/lib/data/duas";

export type DailyReminder = "dailyAyat" | "dailyDua";

/** Reminders are set one per day, this far ahead, and topped up when the app opens. */
export const REMINDER_DAYS = 14;

// Builds up to 1.1.0 set one notification under these ids. It fired once and
// did not return until the app was opened again.
const LEGACY_ID: Record<DailyReminder, number> = { dailyAyat: 88888, dailyDua: 99999 };
const ID_BASE: Record<DailyReminder, number> = { dailyAyat: 20_000_000, dailyDua: 30_000_000 };
const HOUR: Record<DailyReminder, number> = { dailyAyat: 9, dailyDua: 20 };
const DAY_MS = 86_400_000;

function epochDay(date: Date) {
    return Math.floor(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / DAY_MS);
}

export function isReminderId(kind: DailyReminder, id: number) {
    return id === LEGACY_ID[kind] || (id >= ID_BASE[kind] && id < ID_BASE[kind] + 1_000_000);
}

/** One notification a day, each with its own verse or dua. */
export function planDailyReminders(kind: DailyReminder, now = new Date()): LocalNotificationSchema[] {
    const planned: LocalNotificationSchema[] = [];
    for (let offset = 0; planned.length < REMINDER_DAYS; offset += 1) {
        const at = new Date(now.getFullYear(), now.getMonth(), now.getDate() + offset, HOUR[kind], 0, 0, 0);
        if (at <= now) continue;
        const day = epochDay(at);
        const ayat = dailyAyats[day % dailyAyats.length];
        const text = kind === "dailyAyat"
            ? { title: "Daily Verse", body: `"${ayat.text}" - ${ayat.reference}` }
            : { title: "Daily Dua", body: duasData[day % duasData.length].translations.en };
        planned.push({
            ...text,
            id: ID_BASE[kind] + day,
            schedule: { at, allowWhileIdle: true },
            extra: { type: `faithjourney-${kind}` },
        });
    }
    return planned;
}

function isEnabled(kind: DailyReminder) {
    try {
        return JSON.parse(localStorage.getItem("fj_notification_preferences") || "{}")?.[kind] === true;
    } catch {
        localStorage.removeItem("fj_notification_preferences");
        return false;
    }
}

let queue: Promise<unknown> = Promise.resolve();

async function syncReminder(kind: DailyReminder) {
    const { notifications } = await LocalNotifications.getPending();
    const pending = notifications.filter(({ id }) => isReminderId(kind, id));

    if (!isEnabled(kind)) {
        if (pending.length) await LocalNotifications.cancel({ notifications: pending.map(({ id }) => ({ id })) });
        return;
    }
    if ((await LocalNotifications.checkPermissions()).display !== "granted") return;

    const plan = planDailyReminders(kind);
    const held = new Set(pending.map(({ id }) => id));
    const missing = plan.filter(({ id }) => !held.has(id));
    if (missing.length) await LocalNotifications.schedule({ notifications: missing });
    if (held.has(LEGACY_ID[kind])) await LocalNotifications.cancel({ notifications: [{ id: LEGACY_ID[kind] }] });
}

/** Makes the phone match the two daily switches. Safe to call often. */
export function syncDailyReminders() {
    if (!Capacitor.isNativePlatform() || !Capacitor.isPluginAvailable("LocalNotifications")) return Promise.resolve();
    const task = queue.then(async () => {
        await syncReminder("dailyAyat");
        await syncReminder("dailyDua");
    });
    queue = task.catch(() => undefined);
    return task;
}
