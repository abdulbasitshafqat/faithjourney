"use client";

import { useEffect } from 'react';
import { App } from '@capacitor/app';
import { useRouter, usePathname } from 'next/navigation';
import { Toast } from '@capacitor/toast';
import { LocalNotifications } from '@capacitor/local-notifications';
import { dailyAyats } from '@/lib/data/daily-ayats';
import { duasData } from '@/lib/data/duas';
import { useWebMCP } from '@/hooks/useWebMCP';
import { supabase } from '@/lib/supabase';
import { Browser } from '@capacitor/browser';
import { PermissionPrimer } from '@/components/onboarding/PermissionPrimer';
import { Capacitor, SystemBars, SystemBarsStyle } from '@capacitor/core';
import { readEnabledPrayerAlerts, shouldRefreshPrayerNotifications, syncPrayerNotifications } from '@/lib/prayer-notifications';

export default function AppFlowProvider({ children }: { children: React.ReactNode }) {
    useWebMCP();
    const router = useRouter();
    const pathname = usePathname();

    // Scroll to top on route change to ensure pages start from the top
    useEffect(() => {
        window.scrollTo({ top: 0, behavior: 'instant' });
    }, [pathname]);

    useEffect(() => {
        let lastBackPress = 0;
        const isPluginAvailable = (name: string) => Capacitor.isPluginAvailable(name);

        if (Capacitor.isNativePlatform()) {
            void SystemBars.setStyle({ style: SystemBarsStyle.Dark }).catch((error) => {
                console.warn("Could not style Android system bars.", error);
            });
        }

        if (Capacitor.isNativePlatform() && "serviceWorker" in navigator) {
            // Clean up service workers left by older Android builds so they cannot
            // serve an outdated HTML shell with missing JavaScript chunks.
            navigator.serviceWorker.getRegistrations()
                .then((registrations) => Promise.all(registrations.map((registration) => registration.unregister())))
                .catch((error) => console.warn("Could not clear legacy app cache.", error));
        }

        const appUrlOpenListener = isPluginAvailable("App") ? App.addListener('appUrlOpen', async (data: { url: string }) => {
            try {
                const urlStr = data.url;
                if (!urlStr) return;

                console.log("App opened with deep link URL:", urlStr);

                // Replace scheme with a parseable URL scheme for URL parsing
                // Since data.url could be com.faithjourney.pro://auth/callback?code=...
                // we can convert it to https://faithjourney.pro/auth/callback?code=... for standard URL parsing
                const normalizedUrl = new URL(urlStr.replace('com.faithjourney.pro://', 'https://faithjourney.pro/'));
                const authError = normalizedUrl.searchParams.get('error_description') || normalizedUrl.searchParams.get('error');
                if (authError) {
                    localStorage.setItem('fj_auth_message', authError.replace(/\+/g, ' '));
                    await Browser.close().catch(() => undefined);
                    router.replace('/auth');
                    return;
                }

                let isRecovery = normalizedUrl.searchParams.get('mode') === 'recovery' || normalizedUrl.searchParams.get('type') === 'recovery';
                const finishAuth = async () => {
                    await Browser.close().catch(() => undefined);
                    if (isRecovery) {
                        localStorage.setItem('fj_auth_recovery', '1');
                        router.replace('/auth?recovery=1');
                    } else {
                        router.replace('/');
                    }
                };
                
                const code = normalizedUrl.searchParams.get('code');
                if (code) {
                    const { error } = await supabase.auth.exchangeCodeForSession(code);
                    if (error) throw error;
                    await finishAuth();
                    return;
                }

                // Handle hash parameters (implicit grant)
                const hash = normalizedUrl.hash;
                if (hash) {
                    const params = new URLSearchParams(hash.substring(1));
                    isRecovery ||= params.get('type') === 'recovery';
                    const access_token = params.get('access_token');
                    const refresh_token = params.get('refresh_token');
                    if (access_token && refresh_token) {
                        const { error } = await supabase.auth.setSession({
                            access_token,
                            refresh_token
                        });
                        if (error) throw error;
                        await finishAuth();
                    }
                }
            } catch (err: unknown) {
                console.error("Deep link auth error:", err instanceof Error ? err.message : err);
                localStorage.setItem('fj_auth_message', err instanceof Error ? err.message : 'Sign in could not be completed.');
                await Browser.close().catch(() => undefined);
                router.replace('/auth');
            }
        }) : null;

        const backButtonListener = isPluginAvailable("App") ? App.addListener('backButton', async () => {
            const now = Date.now();

            // If on homepage, handle exit confirmation
            if (pathname === '/') {
                if (now - lastBackPress < 2000) {
                    App.exitApp();
                } else {
                    lastBackPress = now;
                    if (isPluginAvailable("Toast")) {
                        await Toast.show({
                            text: 'Press back again to exit',
                            duration: 'short',
                            position: 'bottom'
                        });
                    }
                }
            } else {
                // Otherwise navigate back
                router.back();
            }
        }) : null;

        const scheduleDailyAyat = async () => {
            try {
                if (!isPluginAvailable("LocalNotifications")) return;
                let isEnabled = false;
                if (typeof window !== "undefined") {
                    const saved = localStorage.getItem("fj_notification_preferences");
                    if (saved) {
                        try {
                            isEnabled = JSON.parse(saved).dailyAyat === true;
                        } catch {
                            localStorage.removeItem("fj_notification_preferences");
                        }
                    }
                }

                const pending = await LocalNotifications.getPending();
                const dailyNotification = pending.notifications.find(n => n.id === 88888);

                if (!isEnabled) {
                    if (dailyNotification) {
                        await LocalNotifications.cancel({ notifications: [dailyNotification] });
                    }
                    return;
                }

                const permission = await LocalNotifications.checkPermissions();
                if (permission.display !== "granted") return;

                if (!dailyNotification) {
                    const ayat = dailyAyats[Math.floor(Math.random() * dailyAyats.length)];
                    const scheduleDate = new Date();
                    scheduleDate.setHours(9);
                    scheduleDate.setMinutes(0);
                    if (scheduleDate <= new Date()) scheduleDate.setDate(scheduleDate.getDate() + 1);

                    await LocalNotifications.schedule({
                        notifications: [{
                            title: "Daily Verse",
                            body: `"${ayat.text}" - ${ayat.reference}`,
                            id: 88888,
                            schedule: { at: scheduleDate, every: 'day', allowWhileIdle: true }
                        }]
                    });
                }
            } catch (error) {
                console.error("Error scheduling daily ayat:", error);
            }
        };

        const scheduleDailyDua = async () => {
            try {
                if (!isPluginAvailable("LocalNotifications")) return;
                let isEnabled = false;
                if (typeof window !== "undefined") {
                    const saved = localStorage.getItem("fj_notification_preferences");
                    if (saved) {
                        try {
                            isEnabled = JSON.parse(saved).dailyDua === true;
                        } catch {
                            localStorage.removeItem("fj_notification_preferences");
                        }
                    }
                }

                const pending = await LocalNotifications.getPending();
                const dailyDuaNotification = pending.notifications.find(n => n.id === 99999);

                if (!isEnabled) {
                    if (dailyDuaNotification) {
                        await LocalNotifications.cancel({ notifications: [dailyDuaNotification] });
                    }
                    return;
                }

                const permission = await LocalNotifications.checkPermissions();
                if (permission.display !== "granted") return;

                if (!dailyDuaNotification) {
                    const today = new Date();
                    const dayOfYear = Math.floor((today.getTime() - new Date(today.getFullYear(), 0, 0).getTime()) / (1000 * 60 * 60 * 24));
                    const dua = duasData[dayOfYear % duasData.length];

                    const scheduleDate = new Date();
                    scheduleDate.setHours(20); // 8 PM
                    scheduleDate.setMinutes(0);
                    if (scheduleDate <= new Date()) scheduleDate.setDate(scheduleDate.getDate() + 1);

                    await LocalNotifications.schedule({
                        notifications: [{
                            title: "Daily Dua",
                            body: `${dua.translations.en}`,
                            id: 99999,
                            schedule: { at: scheduleDate, every: 'day', allowWhileIdle: true }
                        }]
                    });

                }
            } catch (error) {
                console.error("Error scheduling daily dua:", error);
            }
        };

        const syncSpiritualReminders = () => {
            void scheduleDailyAyat();
            void scheduleDailyDua();
        };

        const syncPrayerAlerts = () => {
            const hasAlerts = readEnabledPrayerAlerts().length > 0;
            // Do not invoke native notification APIs during ordinary startup
            // unless the user has opted into at least one prayer alert.
            if (!hasAlerts || !shouldRefreshPrayerNotifications()) return;
            void syncPrayerNotifications().catch((error: unknown) => {
                console.warn("Prayer alerts could not be refreshed. Existing scheduled alerts are preserved.", error);
            });
        };

        const appStateListener = isPluginAvailable("App")
            ? App.addListener("appStateChange", ({ isActive }) => {
                if (!isActive) return;
                syncSpiritualReminders();
                syncPrayerAlerts();
            })
            : null;

        syncSpiritualReminders();
        syncPrayerAlerts();
        window.addEventListener("faithjourney:notification-preferences", syncSpiritualReminders);

        return () => {
            window.removeEventListener("faithjourney:notification-preferences", syncSpiritualReminders);
            backButtonListener?.then(listener => listener.remove()).catch(() => undefined);
            appUrlOpenListener?.then(listener => listener.remove()).catch(() => undefined);
            appStateListener?.then(listener => listener.remove()).catch(() => undefined);
        };
    }, [pathname, router]);

    return <>{children}<PermissionPrimer /></>;
}
