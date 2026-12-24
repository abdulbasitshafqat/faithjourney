import { Capacitor } from "@capacitor/core";
import { LocalNotifications } from "@capacitor/local-notifications";
import type { LocalNotificationSchema } from "@capacitor/local-notifications";
import { getPrayerCalendar, type CalendarResponse } from "@/lib/api/prayer-times";
import { hasChosenPrayerLocation, readPrayerLocation, requestAndSavePrayerLocation } from "@/lib/prayer-location";

export const PRAYER_ALERTS_KEY = "fj_prayer_alerts";
export const PRAYER_ALERTS_EVENT = "faithjourney:prayer-alert-preferences";
export const ADHAN_SOUND_KEY = "fj_adhan";

export const PRAYER_NAMES = ["Fajr", "Dhuhr", "Asr", "Maghrib", "Isha"] as const;
export type PrayerName = (typeof PRAYER_NAMES)[number];
export type AdhanSoundId = "makkah" | "madina";

const SOUND_RESOURCES: Record<AdhanSoundId, string> = {
    makkah: "makkah",
    madina: "madinah",
};

const SOUND_OFFSET: Record<AdhanSoundId, number> = { makkah: 1, madina: 2 };
const PRAYER_INDEX: Record<PrayerName, number> = {
    Fajr: 1,
    Dhuhr: 2,
    Asr: 3,
    Maghrib: 4,
    Isha: 5,
};
/** How far ahead alerts are set. Renewed whenever the app opens. */
export const ALERT_DAYS = 14;
let syncQueue: Promise<unknown> = Promise.resolve();

function isPrayerName(value: unknown): value is PrayerName {
    return typeof value === "string" && PRAYER_NAMES.includes(value as PrayerName);
}

function normalizePrayerNames(value: unknown): PrayerName[] {
    if (!Array.isArray(value)) return [];
    return PRAYER_NAMES.filter((name) => value.includes(name));
}

export function readSelectedAdhan(): AdhanSoundId {
    if (typeof window === "undefined") return "makkah";
    const saved = localStorage.getItem(ADHAN_SOUND_KEY);
    if (saved === "makkah" || saved === "madina") return saved;
    // Older builds offered short recitation clips in this setting. Those are not
    // adhan recordings, so migrate them to the complete Makkah adhan.
    localStorage.setItem(ADHAN_SOUND_KEY, "makkah");
    return "makkah";
}

export function getAdhanResource(sound: AdhanSoundId = readSelectedAdhan()) {
    return SOUND_RESOURCES[sound];
}

export function getAdhanChannelId(sound: AdhanSoundId = readSelectedAdhan()) {
    // Android notification-channel sound is immutable after channel creation.
    // Versioning lets existing installs move away from their old, incorrect tone.
    return `fj_prayer_adhan_${sound}_v2`;
}

export function readEnabledPrayerAlerts(): PrayerName[] {
    if (typeof window === "undefined") return [];
    const primary = localStorage.getItem(PRAYER_ALERTS_KEY);
    if (primary !== null) {
        try {
            return normalizePrayerNames(JSON.parse(primary));
        } catch {
            localStorage.removeItem(PRAYER_ALERTS_KEY);
        }
    }

    const migrated = new Set<PrayerName>();
    try {
        const legacyList = JSON.parse(localStorage.getItem("fj_web_scheduled_prayers") || "[]");
        normalizePrayerNames(legacyList).forEach((name) => migrated.add(name));
    } catch {
        localStorage.removeItem("fj_web_scheduled_prayers");
    }
    try {
        const legacyPreferences = JSON.parse(localStorage.getItem("fj_notification_preferences") || "{}");
        for (const name of PRAYER_NAMES) {
            if (legacyPreferences?.[name] === true) migrated.add(name);
        }
    } catch {
        localStorage.removeItem("fj_notification_preferences");
    }

    const names = PRAYER_NAMES.filter((name) => migrated.has(name));
    saveEnabledPrayerAlerts(names);
    return names;
}

export function saveEnabledPrayerAlerts(names: readonly string[]) {
    if (typeof window === "undefined") return;
    const normalized = normalizePrayerNames([...names]);
    localStorage.setItem(PRAYER_ALERTS_KEY, JSON.stringify(normalized));
    // Keep old settings screens/data compatible during the migration window.
    localStorage.setItem("fj_web_scheduled_prayers", JSON.stringify(normalized));
    try {
        const oldPreferences = JSON.parse(localStorage.getItem("fj_notification_preferences") || "{}");
        for (const name of PRAYER_NAMES) oldPreferences[name] = normalized.includes(name);
        localStorage.setItem("fj_notification_preferences", JSON.stringify(oldPreferences));
    } catch {
        localStorage.setItem("fj_notification_preferences", JSON.stringify(
            Object.fromEntries(PRAYER_NAMES.map((name) => [name, normalized.includes(name)])),
        ));
    }
    window.dispatchEvent(new Event(PRAYER_ALERTS_EVENT));
}

export function canUseNativeNotifications() {
    return Capacitor.isNativePlatform() && Capacitor.isPluginAvailable("LocalNotifications");
}

async function getPermissionState(request: boolean): Promise<"granted" | "denied"> {
    if (!canUseNativeNotifications()) {
        throw new Error("Prayer-time system alerts require the installed Faith Journey app.");
    }

    let permission = await LocalNotifications.checkPermissions();
    if (permission.display !== "granted" && request) {
        permission = await LocalNotifications.requestPermissions();
    }
    if (permission.display !== "granted") {
        if (request) throw new Error("Allow Faith Journey to send notifications, then try again.");
        return "denied";
    }

    if (Capacitor.getPlatform() === "android") {
        let exact = await LocalNotifications.checkExactNotificationSetting();
        if (exact.exact_alarm !== "granted" && request) {
            await LocalNotifications.changeExactNotificationSetting();
            exact = await LocalNotifications.checkExactNotificationSetting();
        }
        // Without exact alarms Android still delivers, a little late. A renewal
        // keeps going in that case: a late alert is better than none.
        if (exact.exact_alarm !== "granted" && request) {
            throw new Error("Allow Alarms & reminders for Faith Journey in Android settings so prayer alerts arrive on time.");
        }
    }
    return "granted";
}

export async function requestPrayerNotificationAccess() {
    await getPermissionState(true);
}

export async function ensureAdhanChannel(sound: AdhanSoundId = readSelectedAdhan()) {
    if (Capacitor.getPlatform() !== "android") return;
    await LocalNotifications.createChannel({
        id: getAdhanChannelId(sound),
        name: `Prayer adhan · ${sound === "makkah" ? "Makkah" : "Madinah"}`,
        description: "Full-length adhan for scheduled prayer-time alerts.",
        importance: 5,
        visibility: 1,
        sound: getAdhanResource(sound),
        vibration: true,
    });
}

function prayerNotifications(pending: LocalNotificationSchema[]) {
    return pending.filter((notification) =>
        isPrayerName(notification.extra?.prayerName)
        || notification.extra?.type === "faithjourney-prayer-adhan",
    );
}

function ymdInTimeZone(date: Date, timeZone: string) {
    const parts = new Intl.DateTimeFormat("en-CA", {
        timeZone,
        year: "numeric",
        month: "2-digit",
        day: "2-digit",
    }).formatToParts(date);
    const values = Object.fromEntries(parts.map((part) => [part.type, part.value]));
    return `${values.year}-${values.month}-${values.day}`;
}

function addDays(ymd: string, days: number) {
    const [year, month, day] = ymd.split("-").map(Number);
    const date = new Date(Date.UTC(year, month - 1, day + days));
    return `${date.getUTCFullYear()}-${String(date.getUTCMonth() + 1).padStart(2, "0")}-${String(date.getUTCDate()).padStart(2, "0")}`;
}

function dateParts(ymd: string) {
    const [year, month, day] = ymd.split("-").map(Number);
    return { year, month, day };
}

function prayerNotificationId(dateKey: string, sound: AdhanSoundId, prayerName: PrayerName) {
    const { year, month, day } = dateParts(dateKey);
    // Capacitor forwards notification IDs to Android's signed 32-bit int API.
    // A YYYYMMDD-based ID overflowed that range; epoch-day IDs stay compact,
    // deterministic, and unique across the two-week rolling schedule.
    const epochDay = Math.floor(Date.UTC(year, month - 1, day) / 86_400_000);
    return 1_000_000 + epochDay * 100 + SOUND_OFFSET[sound] * 10 + PRAYER_INDEX[prayerName];
}

function gregorianDateKey(calendarDay: CalendarResponse["data"][number]) {
    const dateValue = calendarDay.date.gregorian?.date;
    if (typeof dateValue === "string") {
        const [day, month, year] = dateValue.split("-");
        if (day && month && year) return `${year}-${month.padStart(2, "0")}-${day.padStart(2, "0")}`;
    }
    return null;
}

function zonedDateTime(dateKey: string, time: string, timeZone?: string) {
    const { year, month, day } = dateParts(dateKey);
    const [hours, minutes] = time.split(":").map(Number);
    if (!timeZone) return new Date(year, month - 1, day, hours, minutes, 0, 0);

    // Convert the prayer wall-clock time at the location into an absolute instant.
    // Iterating twice also handles daylight-saving offset changes around the date.
    const desiredUtc = Date.UTC(year, month - 1, day, hours, minutes, 0, 0);
    let instant = desiredUtc;
    for (let attempt = 0; attempt < 2; attempt += 1) {
        const parts = new Intl.DateTimeFormat("en-GB", {
            timeZone,
            year: "numeric",
            month: "2-digit",
            day: "2-digit",
            hour: "2-digit",
            minute: "2-digit",
            second: "2-digit",
            hourCycle: "h23",
        }).formatToParts(new Date(instant));
        const values = Object.fromEntries(parts.map((part) => [part.type, Number(part.value)]));
        const representedUtc = Date.UTC(values.year, values.month - 1, values.day, values.hour, values.minute, values.second);
        instant += desiredUtc - representedUtc;
    }
    return new Date(instant);
}

async function getCalendarDays(location: ReturnType<typeof readPrayerLocation>, method: number, school: number, dateKeys: string[], initialCalendar?: CalendarResponse) {
    const months = [...new Set(dateKeys.map((key) => {
        const parts = dateParts(key);
        return `${parts.year}-${String(parts.month).padStart(2, "0")}`;
    }))];
    const calendars = await Promise.all(months.filter((key) => {
        const [year, month] = key.split("-").map(Number);
        return !initialCalendar
            || initialCalendar.data[0]?.date.gregorian?.year !== String(year)
            || initialCalendar.data[0]?.date.gregorian?.month?.number !== month;
    }).map((key) => {
        const [year, month] = key.split("-").map(Number);
        return getPrayerCalendar(location.lat, location.lng, method, school, month, year);
    }));
    if (initialCalendar) calendars.unshift(initialCalendar);
    const allDays = calendars.flatMap((calendar) => calendar.data);
    const timeZone = calendars[0]?.data[0]?.meta?.timezone;
    const indexed = new Map(allDays.map((day) => [gregorianDateKey(day), day] as const).filter(([key]) => Boolean(key)));
    return { indexed, timeZone };
}

async function syncPrayerNotificationsInternal(options: {
    prayerNames?: readonly string[];
    sound?: AdhanSoundId;
    method?: number;
    school?: number;
    requestPermission?: boolean;
} = {}) {
    if (!canUseNativeNotifications()) return { scheduled: 0, skipped: "not-native" as const };

    const prayerNames = normalizePrayerNames(options.prayerNames ? [...options.prayerNames] : readEnabledPrayerAlerts());
    if (prayerNames.length === 0) {
        const pending = await LocalNotifications.getPending();
        const obsolete = prayerNotifications(pending.notifications);
        if (obsolete.length) await LocalNotifications.cancel({ notifications: obsolete });
        return { scheduled: 0, skipped: "disabled" as const };
    }

    const access = await getPermissionState(options.requestPermission === true);
    if (access !== "granted") return { scheduled: 0, skipped: "permission" as const };

    const sound = options.sound || readSelectedAdhan();
    const method = options.method ?? Number(localStorage.getItem("fj_method") || 1);
    const school = options.school ?? Number(localStorage.getItem("fj_school") || 1);
    const location = readPrayerLocation();
    const now = new Date();

    // First fetch the current month to learn the prayer location's timezone,
    // then fetch the correct month set if the phone and location cross a date boundary.
    const initialMonth = await getPrayerCalendar(location.lat, location.lng, method, school, now.getMonth() + 1, now.getFullYear());
    const timeZone = initialMonth.data[0]?.meta?.timezone || Intl.DateTimeFormat().resolvedOptions().timeZone;
    const firstDateKey = ymdInTimeZone(now, timeZone);
    const dateKeys = Array.from({ length: ALERT_DAYS }, (_, index) => addDays(firstDateKey, index));
    const { indexed, timeZone: calendarTimeZone } = await getCalendarDays(location, method, school, dateKeys, initialMonth);
    const effectiveTimeZone = calendarTimeZone || timeZone;

    const soundResource = getAdhanResource(sound);
    const channelId = getAdhanChannelId(sound);
    await ensureAdhanChannel(sound);

    const nextNotifications: LocalNotificationSchema[] = [];
    for (const dateKey of dateKeys) {
        const day = indexed.get(dateKey);
        if (!day) continue;
        for (const prayerName of prayerNames) {
            const rawTime = (day.timings as Record<string, string>)[prayerName];
            const time = rawTime?.match(/^(\d{1,2}:\d{2})/)?.[1];
            if (!time) continue;
            const at = zonedDateTime(dateKey, time, effectiveTimeZone);
            if (at.getTime() <= Date.now()) continue;

            const id = prayerNotificationId(dateKey, sound, prayerName);
            nextNotifications.push({
                id,
                title: `Time for ${prayerName}`,
                body: `It is time for ${prayerName}. Tap to open Faith Journey.`,
                schedule: { at, allowWhileIdle: true },
                sound: soundResource,
                channelId,
                extra: { type: "faithjourney-prayer-adhan", prayerName, date: dateKey, sound },
            });
        }
    }

    if (!nextNotifications.length) {
        throw new Error("Faith Journey could not prepare upcoming prayer times for this location. Check the location and internet connection, then try again.");
    }

    const existing = await LocalNotifications.getPending();
    const previousPrayerNotifications = prayerNotifications(existing.notifications);
    await LocalNotifications.schedule({ notifications: nextNotifications });
    const currentIds = new Set(nextNotifications.map((notification) => notification.id));
    const obsolete = previousPrayerNotifications.filter((notification) => !currentIds.has(notification.id));
    if (obsolete.length) await LocalNotifications.cancel({ notifications: obsolete });

    if (typeof window !== "undefined") {
        localStorage.setItem("fj_prayer_alerts_last_sync", new Date().toISOString());
        localStorage.setItem("fj_prayer_alerts_sync_config", JSON.stringify({
            prayerNames,
            sound,
            method,
            school,
            location: `${location.lat},${location.lng}`,
        }));
    }
    return { scheduled: nextNotifications.length, skipped: null };
}

export function syncPrayerNotifications(options: Parameters<typeof syncPrayerNotificationsInternal>[0] = {}) {
    const task = syncQueue.then(() => syncPrayerNotificationsInternal(options));
    syncQueue = task.catch(() => undefined);
    return task;
}

/** Alerts must never be set for the app's Karachi starting point by accident. */
async function ensurePrayerLocation() {
    if (!canUseNativeNotifications() || hasChosenPrayerLocation()) return;
    try {
        await requestAndSavePrayerLocation();
    } catch {
        throw new Error("Choose your city in Prayer times first, so alerts match where you are.");
    }
}

/** Removes every prayer alert held by the phone, for example when the account and its local data are deleted. */
export function cancelAllPrayerNotifications() {
    return syncPrayerNotifications({ prayerNames: [] });
}

export async function updatePrayerAlerts(nextNames: readonly string[]) {
    const next = normalizePrayerNames([...nextNames]);
    const previous = readEnabledPrayerAlerts();
    const added = next.some((name) => !previous.includes(name));
    const removed = previous.filter((name) => !next.includes(name));
    if (added) {
        await ensurePrayerLocation();
        await requestPrayerNotificationAccess();
    }

    saveEnabledPrayerAlerts(next);
    try {
        if (removed.length && canUseNativeNotifications()) {
            const pending = await LocalNotifications.getPending();
            const toCancel = prayerNotifications(pending.notifications)
                .filter((notification) => removed.includes(notification.extra?.prayerName));
            if (toCancel.length) await LocalNotifications.cancel({ notifications: toCancel });
        }
        const result = await syncPrayerNotifications({
            prayerNames: next,
            requestPermission: added,
        });
        if (added && result.scheduled === 0) {
            throw new Error("Prayer alerts were not scheduled. Check notification permissions and try again.");
        }
        return result;
    } catch (error) {
        if (added) {
            saveEnabledPrayerAlerts(previous);
            throw error;
        }
        // Turning an alert off stays off even if a network refresh fails. The
        // selected prayer's pending notifications were cancelled above.
        console.warn("Prayer alert preference was saved, but remaining alerts could not refresh.", error);
        return { scheduled: 0, skipped: "refresh-failed" as const };
    }
}

export function shouldRefreshPrayerNotifications(maxAgeMs = 6 * 60 * 60 * 1000) {
    if (typeof window === "undefined") return false;
    const lastSync = Date.parse(localStorage.getItem("fj_prayer_alerts_last_sync") || "");
    if (!Number.isFinite(lastSync) || Date.now() - lastSync >= maxAgeMs) return true;
    try {
        const expected = JSON.parse(localStorage.getItem("fj_prayer_alerts_sync_config") || "null");
        const location = readPrayerLocation();
        return JSON.stringify({
            prayerNames: readEnabledPrayerAlerts(),
            sound: readSelectedAdhan(),
            method: Number(localStorage.getItem("fj_method") || 1),
            school: Number(localStorage.getItem("fj_school") || 1),
            location: `${location.lat},${location.lng}`,
        }) !== JSON.stringify(expected);
    } catch {
        return true;
    }
}
