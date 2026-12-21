import { LocalNotifications } from "@capacitor/local-notifications";
import {
    canUseNativeNotifications,
    ensureAdhanChannel,
    getAdhanChannelId,
    getAdhanResource,
    readSelectedAdhan,
    requestPrayerNotificationAccess,
} from "@/lib/prayer-notifications";

const TEST_NOTIFICATION_ID = 70701;

export { canUseNativeNotifications };

export async function createAdhanChannel() {
    if (!canUseNativeNotifications()) {
        throw new Error("Notification alerts are available in the installed Android app.");
    }
    await requestPrayerNotificationAccess();
    await ensureAdhanChannel(readSelectedAdhan());
}

export async function scheduleAdhanTest(delaySeconds = 8) {
    await createAdhanChannel();
    const sound = readSelectedAdhan();
    const channelId = getAdhanChannelId(sound);
    const resource = getAdhanResource(sound);
    const at = new Date(Date.now() + Math.max(5, delaySeconds) * 1000);

    await LocalNotifications.cancel({ notifications: [{ id: TEST_NOTIFICATION_ID }] }).catch(() => undefined);
    await LocalNotifications.schedule({
        notifications: [{
            id: TEST_NOTIFICATION_ID,
            title: "Faith Journey alerts are ready",
            body: `This test uses the full ${sound === "makkah" ? "Makkah" : "Madinah"} adhan selected for prayer alerts.`,
            schedule: { at, allowWhileIdle: true },
            channelId,
            sound: resource,
            extra: { type: "faithjourney-notification-test", sound },
        }],
    });

    const pending = await LocalNotifications.getPending();
    if (!pending.notifications.some((notification) => notification.id === TEST_NOTIFICATION_ID)) {
        throw new Error("Android did not accept the test alert. Check notification and exact-alarm permission, then try again.");
    }

    return at;
}
