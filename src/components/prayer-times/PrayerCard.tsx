"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Bell, BellOff, LocateFixed, Moon, PlayCircle, StopCircle, Sun, Sunrise, Sunset } from "lucide-react";
import { Geolocation } from "@capacitor/geolocation";
import { Capacitor } from "@capacitor/core";
import { getPrayerTimes, gregorianDate, CALCULATION_METHODS } from "@/lib/api/prayer-times";
import { CITY_PRESETS, formatClock, getCalculationSettings, getSavedLocation, saveCity, saveDeviceLocation, type PrayerLocation } from "@/lib/location";
import { alertsSupported, getPrayerAlerts, refreshAlerts, setPrayerAlert } from "@/lib/prayer-alerts";
import { PRAYERS, type PrayerName } from "@/lib/journey/store";
import { findNextPrayer } from "@/components/home/NextPrayer";
import { formatHijri, toHijri } from "@/lib/hijri";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { adhanOptions } from "@/lib/data/adhan";
import { cn } from "@/lib/utils";

const ROWS = [
    { name: "Fajr", icon: Moon }, { name: "Sunrise", icon: Sunrise }, { name: "Dhuhr", icon: Sun },
    { name: "Asr", icon: Sun }, { name: "Maghrib", icon: Sunset }, { name: "Isha", icon: Moon },
] as const;

function countdown(ms: number): string {
    const s = Math.max(0, Math.floor(ms / 1000));
    return [Math.floor(s / 3600), Math.floor((s % 3600) / 60), s % 60].map((n) => String(n).padStart(2, "0")).join(":");
}

async function readPosition(): Promise<{ lat: number; lng: number }> {
    if (Capacitor.isNativePlatform()) {
        let permission = await Geolocation.checkPermissions();
        if (permission.location !== "granted" && permission.coarseLocation !== "granted") permission = await Geolocation.requestPermissions();
        if (permission.location !== "granted" && permission.coarseLocation !== "granted") throw new Error("denied");
        const { coords } = await Geolocation.getCurrentPosition({ timeout: 12000 });
        return { lat: coords.latitude, lng: coords.longitude };
    }
    const { coords } = await new Promise<GeolocationPosition>((resolve, reject) => navigator.geolocation.getCurrentPosition(resolve, reject, { timeout: 12000 }));
    return { lat: coords.latitude, lng: coords.longitude };
}

export function PrayerCard() {
    const { toast } = useToast();
    const [location, setLocation] = useState<PrayerLocation | null>(null);
    const [settings, setSettings] = useState({ method: 0, school: 1 });
    const [locating, setLocating] = useState(false);
    const [now, setNow] = useState(() => new Date());
    const [alerts, setAlerts] = useState<PrayerName[]>([]);
    const [tone, setTone] = useState(adhanOptions[0].id);
    const [previewing, setPreviewing] = useState(false);
    const audio = useRef<HTMLAudioElement | null>(null);
    const lastTick = useRef<number>(0);

    useEffect(() => {
        // Saved choices only exist in the browser, so they are read after the page loads.
        /* eslint-disable react-hooks/set-state-in-effect */
        setLocation(getSavedLocation());
        setSettings(getCalculationSettings());
        setAlerts(getPrayerAlerts());
        const savedTone = localStorage.getItem("fj_adhan");
        if (adhanOptions.some((a) => a.id === savedTone)) setTone(savedTone!);
        /* eslint-enable react-hooks/set-state-in-effect */
        const timer = setInterval(() => setNow(new Date()), 1000);
        return () => { clearInterval(timer); audio.current?.pause(); };
    }, []);

    const { data, isError, refetch } = useQuery({
        queryKey: ["prayerTimes", location?.lat, location?.lng, settings.method, settings.school, now.toDateString()],
        queryFn: () => getPrayerTimes(location!.lat, location!.lng, settings.method, settings.school),
        enabled: Boolean(location),
        staleTime: 3600000,
    });
    const day = data?.data;
    const next = useMemo(() => (day ? findNextPrayer(day, now) : null), [day, now]);

    const play = useCallback((id: string) => {
        audio.current?.pause();
        const sound = new Audio(adhanOptions.find((a) => a.id === id)?.url);
        sound.onended = () => setPreviewing(false);
        audio.current = sound;
        return sound.play();
    }, []);

    // On the website, alerts can only sound while this page is open.
    useEffect(() => {
        const previous = lastTick.current;
        lastTick.current = now.getTime();
        if (!day || alertsSupported() || !previous) return;
        const due = alerts.find((name) => {
            const at = new Date(day.instants[name]).getTime();
            return at > previous && at <= now.getTime();
        });
        if (!due) return;
        toast({ title: `${due} prayer`, description: `It is time for ${due}.` });
        play(tone).catch(() => undefined);
    }, [now, day, alerts, tone, play, toast]);

    const applyLocation = () => {
        setLocation(getSavedLocation());
        void refreshAlerts().catch(() => undefined);
    };

    const locateMe = async () => {
        setLocating(true);
        try {
            const { lat, lng } = await readPosition();
            saveDeviceLocation(lat, lng);
            applyLocation();
        } catch {
            toast({ title: "Location is off", description: `Still showing ${location?.name}. Allow location for this app, or choose a city.`, variant: "destructive" });
        } finally {
            setLocating(false);
        }
    };

    const changeSetting = (key: "method" | "school", value: string) => {
        localStorage.setItem(`fj_${key}`, value);
        setSettings(getCalculationSettings());
        void refreshAlerts().catch(() => undefined);
    };

    const togglePreview = () => {
        if (previewing) { audio.current?.pause(); setPreviewing(false); return; }
        setPreviewing(true);
        play(tone).catch(() => { setPreviewing(false); toast({ title: "The adhan could not play", description: "Check your connection and try again.", variant: "destructive" }); });
    };

    const toggleAlert = async (prayer: PrayerName) => {
        const enable = !alerts.includes(prayer);
        const result = await setPrayerAlert(prayer, enable);
        setAlerts(getPrayerAlerts());
        if (result === "denied") toast({ title: "Notifications are blocked", description: "Allow notifications for Faith Journey in your phone settings, then try again.", variant: "destructive" });
        else if (result === "failed") toast({ title: "Alert saved, but not scheduled yet", description: "Open the app again when you are online.", variant: "destructive" });
        else if (enable) toast({ title: `${prayer} alert on`, description: result === "scheduled" ? "Set for the next 14 days, and renewed each time you open the app." : "On the website it only sounds while this page is open. The Android app can alert you any time." });
        else toast({ title: `${prayer} alert off` });
    };

    return (
        <div className="mx-auto grid max-w-5xl items-start gap-8 lg:grid-cols-2">
            <section aria-label="Next prayer" className="rounded-3xl bg-primary p-6 text-primary-foreground md:p-10">
                <p className="text-lg font-semibold">{location?.name ?? "Loading"}</p>
                {location?.source === "default" && <p className="mt-1 text-sm">This is a guess. Choose your city or use GPS below.</p>}
                {next && day ? (
                    <>
                        <p className="mt-10 font-serif text-6xl font-bold md:text-7xl">{next.name}</p>
                        <p className="mt-3 text-xl">at {formatClock(day.timings[next.name])}</p>
                        <p className="mt-6 font-mono text-4xl font-bold tabular-nums" role="timer" aria-label={`Time left until ${next.name}`}>{countdown(next.at.getTime() - now.getTime())}</p>
                        <p className="mt-10 border-t border-primary-foreground/25 pt-5 font-semibold">{day.date.readable}<br />{formatHijri(toHijri(gregorianDate(day)))}</p>
                    </>
                ) : isError ? (
                    <div className="mt-10"><p className="text-lg">Prayer times could not load. Check your connection, or choose another city.</p><Button variant="secondary" className="mt-4 min-h-11" onClick={() => void refetch()}>Try again</Button></div>
                ) : <Skeleton className="mt-10 h-56 bg-primary-foreground/15" />}
            </section>

            <section aria-label="Today's times">
                <ul className="divide-y divide-border border-y border-border">
                    {ROWS.map(({ name, icon: Icon }) => {
                        const isNext = next?.name === name;
                        const prayer = PRAYERS.find((p) => p === name);
                        const on = prayer ? alerts.includes(prayer) : false;
                        return (
                            <li key={name} className={cn("flex min-h-16 items-center gap-4 px-3", isNext && "rounded-xl bg-primary/10")}>
                                <Icon aria-hidden className="h-5 w-5 text-primary" />
                                <span className={cn("flex-1 text-lg", isNext ? "font-bold text-primary" : "font-semibold text-foreground")}>{name}</span>
                                <span className="text-lg font-bold tabular-nums text-foreground">{formatClock(day?.timings[name])}</span>
                                {prayer ? (
                                    <Button variant={on ? "default" : "ghost"} size="icon" className="h-11 w-11 rounded-full" aria-pressed={on} aria-label={`${prayer} alert`} onClick={() => void toggleAlert(prayer)}>{on ? <Bell className="h-5 w-5" /> : <BellOff className="h-5 w-5 text-muted-foreground" />}</Button>
                                ) : <span className="h-11 w-11" />}
                            </li>
                        );
                    })}
                </ul>

                <div className="mt-8 grid gap-5 sm:grid-cols-2">
                    <div className="space-y-2 sm:col-span-2">
                        <Label htmlFor="city">City</Label>
                        <div className="flex flex-col gap-3 sm:flex-row">
                            <Select value={location?.source === "device" ? "device" : location?.name ?? ""} onValueChange={(v) => { if (v !== "device") { saveCity(v); applyLocation(); } }}>
                                <SelectTrigger id="city" className="min-h-11 w-full"><SelectValue placeholder="Choose a city" /></SelectTrigger>
                                <SelectContent className="max-h-80">
                                    {location?.source === "device" && <SelectItem value="device">My location</SelectItem>}
                                    {CITY_PRESETS.map((c) => <SelectItem key={c.name} value={c.name}>{c.name}, {c.country}</SelectItem>)}
                                </SelectContent>
                            </Select>
                            <Button variant="outline" className="min-h-11 shrink-0 gap-2" disabled={locating} onClick={() => void locateMe()}><LocateFixed className="h-4 w-4" />{locating ? "Finding you" : "Use my location"}</Button>
                        </div>
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="method">Calculation method</Label>
                        <Select value={String(settings.method)} onValueChange={(v) => changeSetting("method", v)}>
                            <SelectTrigger id="method" className="min-h-11 w-full"><SelectValue /></SelectTrigger>
                            <SelectContent className="max-h-80">{CALCULATION_METHODS.map((m) => <SelectItem key={m.id} value={String(m.id)}>{m.name}</SelectItem>)}</SelectContent>
                        </Select>
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="school">Asr time</Label>
                        <Select value={String(settings.school)} onValueChange={(v) => changeSetting("school", v)}>
                            <SelectTrigger id="school" className="min-h-11 w-full"><SelectValue /></SelectTrigger>
                            <SelectContent><SelectItem value="1">Hanafi (later)</SelectItem><SelectItem value="0">Shafi&apos;i, Maliki, Hanbali</SelectItem></SelectContent>
                        </Select>
                    </div>
                    <div className="space-y-2 sm:col-span-2">
                        <Label htmlFor="tone">Adhan</Label>
                        <div className="flex gap-3">
                            <Select value={tone} onValueChange={(v) => { audio.current?.pause(); setPreviewing(false); setTone(v); localStorage.setItem("fj_adhan", v); void refreshAlerts().catch(() => undefined); }}>
                                <SelectTrigger id="tone" className="min-h-11 w-full"><SelectValue /></SelectTrigger>
                                <SelectContent>{adhanOptions.map((a) => <SelectItem key={a.id} value={a.id}>{a.name}</SelectItem>)}</SelectContent>
                            </Select>
                            <Button variant="outline" className="min-h-11 shrink-0 gap-2" onClick={togglePreview}>{previewing ? <><StopCircle className="h-4 w-4" /> Stop</> : <><PlayCircle className="h-4 w-4" /> Listen</>}</Button>
                        </div>
                    </div>
                </div>
                {day && <p className="mt-5 text-sm leading-relaxed text-muted-foreground">Method: {day.meta.method.name}. If your mosque publishes its own timetable, follow that.</p>}
            </section>
        </div>
    );
}
