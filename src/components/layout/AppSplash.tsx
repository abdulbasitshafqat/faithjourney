"use client";

import dynamic from "next/dynamic";
import { useState } from "react";
import { Capacitor } from "@capacitor/core";
import { useMounted } from "@/hooks/use-mounted";

const SplashScreen = dynamic(() => import("./SplashScreen").then((m) => m.SplashScreen), { ssr: false });

/** Only in the installed app. On the website it hid the page for almost a second on every visit. */
export function AppSplash() {
    const mounted = useMounted();
    const [finished, setFinished] = useState(false);
    if (!mounted || finished || !Capacitor.isNativePlatform()) return null;
    return <SplashScreen onFinish={() => setFinished(true)} />;
}
