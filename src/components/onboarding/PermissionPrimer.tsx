"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Capacitor } from "@capacitor/core";
import { LocalNotifications } from "@capacitor/local-notifications";
import { BellRing, Check, ChevronRight, Loader2, MapPin, MoonStar, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { requestAndSavePrayerLocation } from "@/lib/prayer-location";

const STORAGE_KEY = "fj_permissions_primer_v2";

type PermissionState = "idle" | "working" | "granted" | "denied";

export function PermissionPrimer() {
    const router = useRouter();
    const [open, setOpen] = useState(false);
    const [locationState, setLocationState] = useState<PermissionState>("idle");
    const [notificationState, setNotificationState] = useState<PermissionState>("idle");

    useEffect(() => {
        const isDevelopmentPreview = process.env.NODE_ENV === "development"
            && new URLSearchParams(window.location.search).get("preview") === "permissions";
        if ((!Capacitor.isNativePlatform() && !isDevelopmentPreview) || (localStorage.getItem(STORAGE_KEY) && !isDevelopmentPreview)) return;
        const reveal = () => setOpen(true);
        window.addEventListener("fj:splash-finished", reveal, { once: true });
        const fallbackTimer = window.setTimeout(reveal, 3900);
        return () => {
            window.removeEventListener("fj:splash-finished", reveal);
            window.clearTimeout(fallbackTimer);
        };
    }, []);

    const close = () => {
        localStorage.setItem(STORAGE_KEY, "seen");
        setOpen(false);
    };

    const finishSetup = () => {
        close();
        if (locationState === "granted" || notificationState === "granted") {
            router.push("/prayer-times");
        }
    };

    const requestEssentials = async () => {
        setLocationState("working");
        setNotificationState("idle");
        try {
            await requestAndSavePrayerLocation();
            setLocationState("granted");
        } catch {
            setLocationState("denied");
        }

        setNotificationState("working");
        try {
            const status = await LocalNotifications.requestPermissions();
            const granted = status.display === "granted";
            setNotificationState(granted ? "granted" : "denied");
            if (granted) {
                const stored = localStorage.getItem("fj_notification_preferences");
                const current = stored ? JSON.parse(stored) as Record<string, boolean> : {};
                localStorage.setItem("fj_notification_preferences", JSON.stringify({ ...current, permissionGranted: true }));
            }
        } catch {
            setNotificationState("denied");
        }
    };

    if (!open) return null;

    return (
        <div className="fixed inset-0 z-[90] flex items-end justify-center bg-[#021712]/70 p-3 backdrop-blur-sm sm:items-center sm:p-6" role="dialog" aria-modal="true" aria-labelledby="permission-primer-title">
            <section className="max-h-[92vh] w-full max-w-lg overflow-y-auto rounded-[2rem] border border-white/10 bg-background p-5 shadow-2xl sm:p-7">
                <div className="flex items-start gap-4">
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-primary text-[var(--fj-gold-soft)]">
                        <MoonStar className="h-6 w-6" />
                    </div>
                    <div>
                        <p className="fj-eyebrow">Your daily rhythm</p>
                        <h2 id="permission-primer-title" className="mt-1 font-serif text-2xl font-semibold">Set up your daily worship rhythm</h2>
                        <p className="mt-2 text-sm leading-6 text-muted-foreground">One Faith Journey button starts the setup. Android will then show its location and notification prompts one after another.</p>
                    </div>
                </div>

                <div className="mt-5 flex items-center gap-2" aria-label={`${Number(locationState === "granted") + Number(notificationState === "granted")} of 2 setup steps complete`}>
                    {[locationState, notificationState].map((state, index) => (
                        <span key={index} className={cn("h-1.5 flex-1 rounded-full bg-muted", state === "granted" && "bg-secondary")} />
                    ))}
                </div>

                <div className="mt-6 grid gap-3 sm:grid-cols-2">
                    <PermissionStatus
                        icon={MapPin}
                        title="Accurate prayer times"
                        description="Approximate location is enough."
                        state={locationState}
                    />
                    <PermissionStatus
                        icon={BellRing}
                        title="Prayer reminders"
                        description="Choose the prayers you want to be reminded about next."
                        state={notificationState}
                    />
                </div>

                <div className="mt-5 flex items-center gap-2 rounded-2xl bg-muted/45 p-3 text-xs leading-5 text-muted-foreground">
                    <ShieldCheck className="h-4 w-4 shrink-0 text-secondary" />
                    Your location is never added to your account. Only a position rounded to about 1 km goes to the prayer-time service.
                </div>

                <div className="mt-6 grid grid-cols-[auto_1fr] gap-3">
                    <Button type="button" variant="outline" className="min-h-12 rounded-xl" onClick={close}>Not now</Button>
                    {locationState === "granted" || notificationState === "granted" ? (
                        <Button type="button" className="min-h-12 rounded-xl" onClick={finishSetup}>
                            Choose prayer reminders <ChevronRight className="ml-1 h-4 w-4" />
                        </Button>
                    ) : (
                        <Button
                            type="button"
                            className="min-h-12 rounded-xl"
                            onClick={() => void requestEssentials()}
                            disabled={locationState === "working" || notificationState === "working"}
                        >
                            {(locationState === "working" || notificationState === "working") && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                            {locationState === "denied" || notificationState === "denied" ? "Try permissions again" : "Enable essentials"}
                        </Button>
                    )}
                </div>
                {(locationState === "denied" || notificationState === "denied") && (
                    <p className="mt-3 text-center text-xs leading-5 text-destructive">One permission was not allowed. Faith Journey still works—choose a city manually or keep reminders off.</p>
                )}
            </section>
        </div>
    );
}

function PermissionStatus({
    icon: Icon,
    title,
    description,
    state,
}: {
    icon: typeof MapPin;
    title: string;
    description: string;
    state: PermissionState;
}) {
    const granted = state === "granted";
    return (
        <div className={cn("rounded-2xl border border-border p-4 transition-colors", granted && "border-emerald-500/30 bg-emerald-500/[0.05]")}>
            <div className="flex items-start gap-3">
                <div className={cn("flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-secondary/10 text-secondary", granted && "bg-emerald-500/10 text-emerald-600")}>
                    {granted ? <Check className="h-5 w-5" /> : state === "working" ? <Loader2 className="h-5 w-5 animate-spin" /> : <Icon className="h-5 w-5" />}
                </div>
                <div className="min-w-0">
                    <p className="text-sm font-bold text-foreground">{title}</p>
                    <p className="mt-1 text-xs leading-5 text-muted-foreground">{description}</p>
                    <p className={cn("mt-2 text-[10px] font-extrabold uppercase tracking-[0.14em] text-muted-foreground", granted && "text-emerald-600", state === "denied" && "text-destructive")}>
                        {state === "working" ? "Waiting for Android" : granted ? "Allowed" : state === "denied" ? "Not allowed" : "Included"}
                    </p>
                </div>
            </div>
        </div>
    );
}
