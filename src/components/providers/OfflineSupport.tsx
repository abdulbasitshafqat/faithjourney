"use client";

import { useEffect } from "react";
import { Capacitor } from "@capacitor/core";

const CORE = ["/", "/journey", "/learn", "/guides", "/journal", "/tasbih", "/prayer-times", "/calendar", "/quran", "/duas"];

/** Saves the pages people need without a connection. Runs once a day, when the browser is idle. */
async function savePagesForOffline() {
    const connection = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
    const today = new Date().toDateString();
    if (connection?.saveData || localStorage.getItem("fj_offline_saved") === today) return;
    const [{ allLessons, lessonHref }, { guideCards }] = await Promise.all([import("@/lib/data/paths"), import("@/lib/data/guides")]);
    const cache = await caches.open("pages");
    for (const path of [...CORE, ...guideCards.map((g) => `/guides/${g.slug}`), ...allLessons.map(lessonHref)]) {
        const response = await fetch(path);
        if (response.ok) await cache.put(path, response);
    }
    localStorage.setItem("fj_offline_saved", today);
}

/** next-pwa only auto-registers for the old pages router, so the worker was built but never used. */
export function OfflineSupport() {
    useEffect(() => {
        if (process.env.NODE_ENV !== "production" || Capacitor.isNativePlatform() || !("serviceWorker" in navigator)) return;
        const start = async () => {
            try {
                await navigator.serviceWorker.register("/sw.js");
                await navigator.serviceWorker.ready;
                const run = () => savePagesForOffline().catch(() => undefined);
                if ("requestIdleCallback" in window) requestIdleCallback(run, { timeout: 10000 });
                else setTimeout(run, 4000);
            } catch (error) {
                console.warn("Offline support is unavailable.", error);
            }
        };
        if (document.readyState === "complete") void start();
        else window.addEventListener("load", start, { once: true });
        return () => window.removeEventListener("load", start);
    }, []);
    return null;
}
