"use client";

import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Bell, Volume2, PlayCircle, CircleCheck, Sun, Sunset, Moon, Sparkles } from "lucide-react";
import { useState, useEffect } from "react";
import { canUseNativeNotifications, createAdhanChannel, scheduleAdhanTest } from "@/lib/adhan-scheduler";
import Link from "next/link";
import { ALERT_DAYS, PRAYER_NAMES, readEnabledPrayerAlerts, updatePrayerAlerts } from "@/lib/prayer-notifications";
import { isReminderId } from "@/lib/daily-reminders";
import { toast } from "@/hooks/use-toast";
import { Switch } from "@/components/ui/switch";
import { LocalNotifications } from "@capacitor/local-notifications";
import { useAppLanguage } from "@/components/providers/LanguageProvider";

export default function NotificationSettingsPage() {
    const { t } = useAppLanguage();
    const [isScheduling, setIsScheduling] = useState(false);
    const [testMessage, setTestMessage] = useState<string | null>(null);

    // Individual notification states
    const [preferences, setPreferences] = useState({
        Fajr: false,
        Dhuhr: false,
        Asr: false,
        Maghrib: false,
        Isha: false,
        dailyAyat: false,
        dailyDua: false,
    });

    useEffect(() => {
        if (typeof window !== "undefined") {
            const saved = localStorage.getItem("fj_notification_preferences");
            let parsed: Record<string, unknown> = {};
            try {
                parsed = saved ? JSON.parse(saved) : {};
            } catch (e) {
                console.error("Failed to load notification preferences", e);
            }
            const enabled = new Set(readEnabledPrayerAlerts());
            setPreferences({
                Fajr: enabled.has("Fajr"),
                Dhuhr: enabled.has("Dhuhr"),
                Asr: enabled.has("Asr"),
                Maghrib: enabled.has("Maghrib"),
                Isha: enabled.has("Isha"),
                dailyAyat: parsed.dailyAyat === true,
                dailyDua: parsed.dailyDua === true,
            });
        }
        const listener = canUseNativeNotifications()
            ? LocalNotifications.addListener("localNotificationReceived", (notification) => {
                if (notification.extra?.type === "faithjourney-notification-test") {
                    setTestMessage("Delivered successfully. Faith Journey alerts are working on this device.");
                }
            })
            : null;

        return () => {
            listener?.then((handle) => handle.remove()).catch(() => undefined);
        };
    }, []);

    const savePreference = async (key: keyof typeof preferences, value: boolean) => {
        if ((PRAYER_NAMES as readonly string[]).includes(key)) {
            const current = readEnabledPrayerAlerts();
            const next = value
                ? [...current, key]
                : current.filter((name) => name !== key);
            try {
                const result = await updatePrayerAlerts(next);
                const updated = { ...preferences, [key]: value };
                setPreferences(updated);
                toast({
                    title: value ? "Prayer alert enabled" : "Prayer alert disabled",
                    description: value
                        ? `${key} is scheduled for ${result.scheduled} upcoming prayer times with your selected full adhan.`
                        : `${key} prayer alerts are turned off.`,
                });
            } catch (error: unknown) {
                console.error("Could not update prayer alert", error);
                toast({
                    title: "Prayer alert was not changed",
                    description: error instanceof Error ? error.message : "Check notification permissions and try again.",
                    variant: "destructive",
                });
            }
            return;
        }

        // If toggling off, cancel matching notifications
        if (!value) {
            const updated = { ...preferences, [key]: false };
            setPreferences(updated);
            localStorage.setItem("fj_notification_preferences", JSON.stringify(updated));
            window.dispatchEvent(new Event("faithjourney:notification-preferences"));
            try {
                if (!canUseNativeNotifications()) {
                    toast({ title: "Preference Saved", description: "This reminder is disabled." });
                    return;
                }
                const pending = await LocalNotifications.getPending();
                const toCancel = pending.notifications.filter(
                    n => (key === 'dailyAyat' || key === 'dailyDua') && isReminderId(key, n.id)
                );
                if (toCancel.length > 0) {
                    await LocalNotifications.cancel({ notifications: toCancel });
                }
                toast({
                    title: "Alert Disabled",
                    description: `Notifications for ${key === 'dailyAyat' ? 'Daily Ayat' : key === 'dailyDua' ? 'Daily Dua' : key} turned off.`,
                });
            } catch (error: unknown) {
                console.error("Failed to cancel notification", error);
            }
        } else {
            // Only persist an enabled reminder after Android has granted permission.
            try {
                if (!canUseNativeNotifications()) {
                    toast({
                        title: "Available in the Android app",
                        description: "System prayer reminders require the installed mobile app.",
                    });
                    return;
                }
                await createAdhanChannel();
                const updated = { ...preferences, [key]: true };
                setPreferences(updated);
                localStorage.setItem("fj_notification_preferences", JSON.stringify(updated));
                window.dispatchEvent(new Event("faithjourney:notification-preferences"));
                toast({
                    title: "Alert Enabled",
                    description: `Notifications for ${key === 'dailyAyat' ? 'Daily Ayat' : key === 'dailyDua' ? 'Daily Dua' : key} will sync shortly.`,
                });
            } catch (error: unknown) {
                console.error(error);
                toast({
                    title: "Notification permission needed",
                    description: error instanceof Error ? error.message : "Faith Journey could not enable this reminder.",
                    variant: "destructive",
                });
            }
        }
    };

    const handleTest = async () => {
        setIsScheduling(true);
        setTestMessage(null);
        try {
            if (!canUseNativeNotifications()) throw new Error(t("notifications.mobileOnly"));
            await scheduleAdhanTest();
            setTestMessage(t("notifications.scheduledDescription"));
            toast({
                title: t("notifications.scheduled"),
                description: t("notifications.scheduledDescription"),
            });
        } catch (error: unknown) {
            toast({
                title: "Scheduling Failed",
                description: error instanceof Error ? error.message : "Could not schedule the test notification.",
                variant: 'destructive',
            });
        } finally {
            setIsScheduling(false);
        }
    };

    // Reads the last successful sync, so the date is what the phone really holds.
    const [alertsUntil, setAlertsUntil] = useState<string | null>(null);
    useEffect(() => {
        const timer = window.setTimeout(() => {
            const synced = Date.parse(localStorage.getItem("fj_prayer_alerts_last_sync") ?? "");
            setAlertsUntil(Number.isFinite(synced) && readEnabledPrayerAlerts().length
                ? new Date(synced + (ALERT_DAYS - 1) * 86_400_000).toLocaleDateString(undefined, { weekday: "short", day: "numeric", month: "long" }) : null);
        }, 800);
        return () => window.clearTimeout(timer);
    }, [preferences]);

    const prayerConfig = [
        { key: "Fajr" as const, name: "Fajr", icon: Moon, color: "text-blue-900" },
        { key: "Dhuhr" as const, name: "Dhuhr", icon: Sun, color: "text-cyan-500" },
        { key: "Asr" as const, name: "Asr", icon: Sun, color: "text-amber-500" },
        { key: "Maghrib" as const, name: "Maghrib", icon: Sunset, color: "text-orange-600" },
        { key: "Isha" as const, name: "Isha", icon: Moon, color: "text-indigo-950" },
    ];

    return (
        <div className="min-h-screen flex flex-col bg-[#fafaf9] dark:bg-[#0c0c0b] font-sans">
            <Header />
            <main className="fj-safe-page-main flex-grow container mx-auto px-4 pb-24 md:py-32">
                <div className="max-w-2xl mx-auto space-y-8">
                    
                    {/* Header Reflection */}
                    <div className="text-center space-y-4">
                        <div className="w-16 h-16 bg-primary/10 rounded-[1.5rem] mx-auto flex items-center justify-center border border-primary/10 shadow-xl">
                            <Bell className="h-8 w-8 text-primary" />
                        </div>
                        <h1 className="text-4xl md:text-5xl font-serif font-black text-primary tracking-tight">{t("notifications.title")}</h1>
                        <p className="text-muted-foreground text-base max-w-lg mx-auto font-medium">
                            {t("notifications.description")}
                        </p>
                    </div>

                    {/* Prayer Notifications Settings */}
                    <Card className="border-primary/5 rounded-[2.5rem] bg-white/70 dark:bg-white/[0.02] backdrop-blur-2xl shadow-xl overflow-hidden">
                        <CardHeader className="pb-4">
                            <CardTitle className="flex items-center gap-3 font-serif text-2xl font-black text-primary">
                                <Volume2 className="h-6 w-6 text-primary" />
                                {t("notifications.prayerTitle")}
                            </CardTitle>
                            <CardDescription className="text-sm font-medium text-muted-foreground mt-1">
                                {t("notifications.prayerDescription")}
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            {prayerConfig.map((p) => (
                                <div 
                                    key={p.key} 
                                    className="flex items-center justify-between p-4 bg-muted/20 hover:bg-muted/45 rounded-2xl border border-primary/5 transition-all duration-300"
                                >
                                    <div className="flex items-center gap-4">
                                        <div className={`p-3 rounded-xl bg-white dark:bg-white/5 shadow-sm ${p.color}`}>
                                            <p.icon className="h-5 w-5" />
                                        </div>
                                        <div>
                                            <h3 className="font-bold text-foreground">{p.name} Prayer</h3>
                                            <p className="text-xs text-muted-foreground font-medium">Plays authentic adhan notification audio.</p>
                                        </div>
                                    </div>
                                    <Switch 
                                        aria-label={`${p.name} alert`}
                                        checked={preferences[p.key]} 
                                        onCheckedChange={(val) => savePreference(p.key, val)}
                                    />
                                </div>
                            ))}
                            {alertsUntil && <p className="px-1 text-sm leading-6 text-muted-foreground">Alerts are set until <strong className="text-foreground">{alertsUntil}</strong>. Open the app before then and they renew by themselves.</p>}
                            <p className="px-1 text-sm leading-6 text-muted-foreground">Times come from your method, Asr school and city in <Link href="/prayer-times" className="font-bold text-primary underline underline-offset-4">Prayer times</Link>.</p>
                        </CardContent>
                    </Card>

                    {/* Daily Reminders Settings */}
                    <Card className="border-primary/5 rounded-[2.5rem] bg-white/70 dark:bg-white/[0.02] backdrop-blur-2xl shadow-xl overflow-hidden">
                        <CardHeader className="pb-4">
                            <CardTitle className="flex items-center gap-3 font-serif text-2xl font-black text-primary">
                                <Sparkles className="h-6 w-6 text-secondary" />
                                {t("notifications.spiritualTitle")}
                            </CardTitle>
                            <CardDescription className="text-sm font-medium text-muted-foreground mt-1">
                                {t("notifications.spiritualDescription")}
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div className="flex items-center justify-between p-4 bg-muted/20 hover:bg-muted/45 rounded-2xl border border-primary/5 transition-all duration-300">
                                <div className="flex items-center gap-4">
                                    <div className="p-3 rounded-xl bg-white dark:bg-white/5 shadow-sm text-secondary">
                                        <Sparkles className="h-5 w-5" />
                                    </div>
                                    <div>
                                        <h3 className="font-bold text-foreground">{t("notifications.verse")}</h3>
                                        <p className="text-xs text-muted-foreground font-medium">Daily morning wisdom from the Holy Quran.</p>
                                    </div>
                                </div>
                                <Switch 
                                    checked={preferences.dailyAyat} 
                                    onCheckedChange={(val) => savePreference("dailyAyat", val)}
                                />
                            </div>

                            <div className="flex items-center justify-between p-4 bg-muted/20 hover:bg-muted/45 rounded-2xl border border-primary/5 transition-all duration-300">
                                <div className="flex items-center gap-4">
                                    <div className="p-3 rounded-xl bg-white dark:bg-white/5 shadow-sm text-secondary">
                                        <Sparkles className="h-5 w-5" />
                                    </div>
                                    <div>
                                        <h3 className="font-bold text-foreground">{t("notifications.dua")}</h3>
                                        <p className="text-xs text-muted-foreground font-medium">Daily evening selected Dua reminder.</p>
                                    </div>
                                </div>
                                <Switch 
                                    checked={preferences.dailyDua} 
                                    onCheckedChange={(val) => savePreference("dailyDua", val)}
                                />
                            </div>
                        </CardContent>
                    </Card>

                    {/* User-facing notification test */}
                    <Card className="border-primary/5 rounded-[2.5rem] bg-white/70 dark:bg-white/[0.02] backdrop-blur-2xl shadow-xl overflow-hidden">
                        <CardHeader>
                            <CardTitle className="flex items-center gap-3 font-serif text-2xl font-black text-primary">
                                <Bell className="h-6 w-6 text-primary" />
                                {t("notifications.testTitle")}
                            </CardTitle>
                            <CardDescription className="text-sm font-medium text-muted-foreground mt-1">
                                {t("notifications.testDescription")}
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div className="flex flex-col gap-4 rounded-2xl border border-primary/5 bg-muted/20 p-4 sm:flex-row sm:items-center sm:justify-between">
                                <div className="flex items-start gap-3">
                                    <span className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-secondary/10 text-secondary"><CircleCheck className="h-5 w-5" /></span>
                                    <div>
                                        <h3 className="font-bold text-foreground">Permission, sound and delivery</h3>
                                        <p className="mt-1 text-xs font-medium leading-5 text-muted-foreground">No separate initialization is required. Faith Journey prepares everything when you run the test.</p>
                                    </div>
                                </div>
                                <Button
                                    onClick={handleTest}
                                    disabled={isScheduling}
                                    className="h-11 shrink-0 rounded-xl bg-emerald-600 px-5 font-bold text-white shadow-lg shadow-emerald-500/10 hover:bg-emerald-700"
                                >
                                    {isScheduling ? t("notifications.testing") : t("notifications.runTest")}
                                    <PlayCircle className="ml-2 h-4 w-4" />
                                </Button>
                            </div>
                            {testMessage && <div role="status" className="rounded-2xl border border-emerald-500/20 bg-emerald-500/10 p-4 text-sm leading-6 text-emerald-800 dark:text-emerald-200">{testMessage}</div>}
                        </CardContent>
                    </Card>
                </div>
            </main>
            <Footer />
        </div>
    );
}
