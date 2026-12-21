"use client";

import Link from "next/link";
import { useMounted } from "@/hooks/use-mounted";
import { getUpcomingEvents } from "@/lib/hijri";

export function UpcomingDates({ limit = 4 }: { limit?: number }) {
    const mounted = useMounted();
    if (!mounted) return <div className="min-h-56" />;
    return (
        <div>
            <ul className="divide-y divide-border border-y border-border">
                {getUpcomingEvents(new Date(), limit).map((event) => {
                    const row = (
                        <>
                            <span><span className="block text-lg font-semibold text-foreground">{event.name}</span><span className="block text-sm text-muted-foreground">{event.note}</span></span>
                            <span className="shrink-0 text-right"><span className="block font-bold text-primary">{event.daysAway === 0 ? "Today" : event.daysAway === 1 ? "Tomorrow" : `${event.daysAway} days`}</span><span className="block text-sm text-muted-foreground">{event.date.toLocaleDateString("en", { day: "numeric", month: "short", year: "numeric" })}</span></span>
                        </>
                    );
                    const style = "flex min-h-16 items-center justify-between gap-4 py-4";
                    return <li key={`${event.name}-${event.daysAway}`}>{event.href ? <Link href={event.href} className={`${style} hover:bg-primary/5`}>{row}</Link> : <div className={style}>{row}</div>}</li>;
                })}
            </ul>
            <p className="mt-3 text-sm text-muted-foreground">Expected dates from the Umm al-Qura calendar. Your local moon sighting may differ by a day or two.</p>
        </div>
    );
}
