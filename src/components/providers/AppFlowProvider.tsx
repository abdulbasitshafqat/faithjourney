"use client";

import { useEffect } from 'react';
import { App } from '@capacitor/app';
import { Capacitor } from '@capacitor/core';
import { useRouter, usePathname } from 'next/navigation';
import { Toast } from '@capacitor/toast';
import { LocalNotifications } from '@capacitor/local-notifications';
import { refreshAlerts } from '@/lib/prayer-alerts';
import { useWebMCP } from '@/hooks/useWebMCP';
import { supabase } from '@/lib/supabase';
import { Browser } from '@capacitor/browser';

export default function AppFlowProvider({ children }: { children: React.ReactNode }) {
    useWebMCP();
    const router = useRouter();
    const pathname = usePathname();

    // Scroll to top on route change to ensure pages start from the top
    useEffect(() => {
        // Links such as /quran/2-al-baqarah#ayah-2-255 choose their own position.
        if (window.location.hash) return;
        window.scrollTo({ top: 0, behavior: 'instant' });
    }, [pathname]);

    // Renew the next 14 days of alerts when the app opens and whenever it returns to the front.
    useEffect(() => {
        if (!Capacitor.isNativePlatform()) return;
        let lastRun = 0;
        const run = () => {
            if (Date.now() - lastRun < 6 * 3600000) return;
            lastRun = Date.now();
            refreshAlerts().catch((error) => { lastRun = 0; console.warn("Alerts were not renewed.", error); });
        };
        run();
        const resume = App.addListener('appStateChange', ({ isActive }) => { if (isActive) run(); });
        const tap = LocalNotifications.addListener('localNotificationActionPerformed', ({ notification }) => {
            const route = notification.extra?.route;
            if (typeof route === "string" && route.startsWith("/")) router.push(route);
        });
        return () => {
            resume.then((l) => l.remove()).catch(() => undefined);
            tap.then((l) => l.remove()).catch(() => undefined);
        };
    }, [router]);

    useEffect(() => {
        let lastBackPress = 0;
        const isPluginAvailable = (name: string) =>
            typeof window !== "undefined" && Boolean((window as Window & { Capacitor?: { isPluginAvailable?: (pluginName: string) => boolean } }).Capacitor?.isPluginAvailable?.(name));

        const capacitor = (window as Window & { Capacitor?: { isNativePlatform?: () => boolean } }).Capacitor;
        if (capacitor?.isNativePlatform?.() && "serviceWorker" in navigator) {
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

    
                // Replace scheme with a parseable URL scheme for URL parsing
                // Since data.url could be com.faithjourney.pro://auth/callback?code=...
                // we can convert it to https://faithjourney.pro/auth/callback?code=... for standard URL parsing
                const normalizedUrl = new URL(urlStr.replace('com.faithjourney.pro://', 'https://faithjourney.pro/'));
                
                const code = normalizedUrl.searchParams.get('code');
                if (code) {
                    const { error } = await supabase.auth.exchangeCodeForSession(code);
                    if (error) throw error;
                    await Browser.close().catch(() => undefined);
                    router.push('/');
                    return;
                }

                // Handle hash parameters (implicit grant)
                const hash = normalizedUrl.hash;
                if (hash) {
                    const params = new URLSearchParams(hash.substring(1));
                    const access_token = params.get('access_token');
                    const refresh_token = params.get('refresh_token');
                    if (access_token && refresh_token) {
                        const { error } = await supabase.auth.setSession({
                            access_token,
                            refresh_token
                        });
                        if (error) throw error;
                        await Browser.close().catch(() => undefined);
                        router.push('/');
                    }
                }
            } catch (err: unknown) {
                console.error("Deep link auth error:", err instanceof Error ? err.message : err);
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

        return () => {
            backButtonListener?.then(listener => listener.remove()).catch(() => undefined);
            appUrlOpenListener?.then(listener => listener.remove()).catch(() => undefined);
        };
    }, [pathname, router]);

    return <>{children}</>;
}
