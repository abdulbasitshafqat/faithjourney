"use client";

import { useEffect } from 'react';
import { App } from '@capacitor/app';
import { useRouter, usePathname } from 'next/navigation';
import { Toast } from '@capacitor/toast';
import { syncDailyReminders } from '@/lib/daily-reminders';
import { useWebMCP } from '@/hooks/useWebMCP';
import { supabase } from '@/lib/supabase';
import { describeAuthLinkError } from '@/lib/auth-redirect';
import { Browser } from '@capacitor/browser';
import { PermissionPrimer } from '@/components/onboarding/PermissionPrimer';
import { Capacitor, SystemBars, SystemBarsStyle } from '@capacitor/core';
import { PRAYER_LOCATION_EVENT, refreshPrayerLocation } from '@/lib/prayer-location';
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
                localStorage.setItem('fj_auth_message', describeAuthLinkError(err));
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

        const syncSpiritualReminders = () => {
            void syncDailyReminders().catch((error: unknown) => {
                console.warn("Daily reminders could not be refreshed.", error);
            });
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
                // Check the place first, so alerts are set for where the phone is now.
                void refreshPrayerLocation().finally(syncPrayerAlerts);
            })
            : null;
        const handleVisible = () => {
            if (document.visibilityState === "visible") void refreshPrayerLocation();
        };

        syncSpiritualReminders();
        void refreshPrayerLocation().finally(syncPrayerAlerts);
        document.addEventListener("visibilitychange", handleVisible);
        window.addEventListener(PRAYER_LOCATION_EVENT, syncPrayerAlerts);
        window.addEventListener("faithjourney:notification-preferences", syncSpiritualReminders);

        return () => {
            window.removeEventListener("faithjourney:notification-preferences", syncSpiritualReminders);
            document.removeEventListener("visibilitychange", handleVisible);
            window.removeEventListener(PRAYER_LOCATION_EVENT, syncPrayerAlerts);
            backButtonListener?.then(listener => listener.remove()).catch(() => undefined);
            appUrlOpenListener?.then(listener => listener.remove()).catch(() => undefined);
            appStateListener?.then(listener => listener.remove()).catch(() => undefined);
        };
    }, [pathname, router]);

    return <>{children}<PermissionPrimer /></>;
}
