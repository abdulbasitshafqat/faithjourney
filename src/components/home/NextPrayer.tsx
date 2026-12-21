"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { MapPin } from "lucide-react";
import { getPrayerTimes, gregorianDate, type DayTimes } from "@/lib/api/prayer-times";
import { formatClock, getCalculationSettings, getSavedLocation, type PrayerLocation } from "@/lib/location";
import { formatHijri, toHijri } from "@/lib/hijri";
import { PRAYERS, type PrayerName } from "@/lib/journey/store";
import { addDays } from "@/lib/dates";

export function findNextPrayer(day: DayTimes, now: Date): { name: PrayerName; at: Date } {
    for (const name of PRAYERS) {
        const at = new Date(day.instants[name]);
        if (at > now) return { name, at };
    }
    return { name: "Fajr", at: addDays(new Date(day.instants.Fajr), 1) };
}

export function formatRemaining(ms: number): string {
    const minutes = Math.max(0, Math.ceil(ms / 60000));
    const h = Math.floor(minutes / 60);
    return h > 0 ? `${h} h ${minutes % 60} min` : `${minutes} min`;
}

export function NextPrayer() {
    const [location, setLocation] = useState<PrayerLocation | null>(null);
    const [now, setNow] = useState<Date | null>(null);

    useEffect(() => {
        const update = () => { setLocation(getSavedLocation()); setNow(new Date()); };
        update();
        const timer = setInterval(() => setNow(new Date()), 15000);
        window.addEventListener("fj_location_updated", update);
        return () => { clearInterval(timer); window.removeEventListener("fj_location_updated", update); };
    }, []);

    const settings = location ? getCalculationSettings() : null;
    const { data, isError } = useQuery({
        queryKey: ["prayerTimes", location?.lat, location?.lng, settings?.method, settings?.school, now?.toDateString()],
        queryFn: () => getPrayerTimes(location!.lat, location!.lng, settings!.method, settings!.school),
        enabled: Boolean(location && settings),
        staleTime: 3600000,
    });
    const day = data?.data;
    const next = day && now ? findNextPrayer(day, now) : null;

    return (
        <section aria-label="Next prayer" className="rounded-3xl bg-primary p-6 text-primary-foreground md:p-8">
            <div className="flex items-start justify-between gap-4 text-sm font-semibold">
                <Link href="/prayer-times" className="inline-flex min-h-11 items-center gap-2"><MapPin className="h-4 w-4" />{location?.name ?? "Loading"}{location?.source === "default" && ". Tap to change"}</Link>
                <span className="pt-3 text-right">{now ? formatHijri(toHijri(day ? gregorianDate(day) : now)) : ""}</span>
            </div>
            <div className="mt-6 min-h-28">
                {next && day && now ? (
                    <>
                        <p className="font-serif text-5xl font-bold md:text-6xl">{next.name}</p>
                        <p className="mt-2 text-lg">at {formatClock(day.timings[next.name])}, in {formatRemaining(next.at.getTime() - now.getTime())}</p>
                    </>
                ) : (
                    <p className="text-lg">{isError ? "Prayer times could not load. Check your connection." : "Loading prayer times"}</p>
                )}
            </div>
            <dl className="mt-6 grid grid-cols-5 gap-1 border-t border-primary-foreground/25 pt-4 text-center text-xs sm:text-sm">
                {PRAYERS.map((name) => (
                    <div key={name}>
                        <dt>{name}</dt>
                        <dd className="mt-1 font-bold">{day ? formatClock(day.timings[name]) : "--:--"}</dd>
                    </div>
                ))}
            </dl>
        </section>
    );
}
