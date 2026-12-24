"use client";

import { Flame } from "lucide-react";
import { useMounted } from "@/hooks/use-mounted";
import { addDays, dayKey } from "@/lib/dates";
import { getStreak, toggleExcused, useJourney } from "@/lib/journey/store";
import { cn } from "@/lib/utils";

export function StreakWeek({ showExcuse = false }: { showExcuse?: boolean }) {
    const state = useJourney();
    // The page is built on another day, so weekday names wait for the visitor's clock.
    const mounted = useMounted();
    const today = new Date();
    const { current, best, doneToday } = getStreak(state, today);
    const excused = Boolean(state.excused[dayKey(today)]);
    const week = Array.from({ length: 7 }, (_, i) => addDays(today, i - 6));

    return (
        <div>
            <div className="flex items-center gap-4">
                <Flame aria-hidden className={cn("h-10 w-10", doneToday ? "fill-secondary text-secondary dark:fill-amber-500 dark:text-amber-500" : "text-muted-foreground")} />
                <div>
                    <p className="text-2xl font-bold text-foreground">{current} {current === 1 ? "day" : "days"}</p>
                    <p className="text-sm text-muted-foreground">
                        {doneToday ? "Today is counted. One small act a day is enough." : current > 0 ? "Do one small thing today to keep going." : "One small act starts it."}
                        {best > current && ` Your best is ${best}.`}
                    </p>
                </div>
            </div>
            <ol className="mt-5 grid grid-cols-7 gap-2" aria-label="Last seven days">
                {week.map((date) => {
                    const key = dayKey(date);
                    const active = (state.days[key]?.length ?? 0) > 0;
                    const label = state.excused[key] && !active ? "excused" : active ? "active" : "no activity";
                    return (
                        <li key={key} className="text-center text-xs font-semibold text-muted-foreground">
                            <span className="sr-only">{mounted ? `${date.toLocaleDateString("en", { weekday: "long" })}: ${label}` : ""}</span>
                            <span aria-hidden className={cn("mx-auto mb-1 block h-9 w-full max-w-10 rounded-lg border", active ? "border-primary bg-primary" : state.excused[key] ? "border-dashed border-primary bg-primary/10" : "border-border bg-muted/50")} />
                            <span aria-hidden>{mounted ? date.toLocaleDateString("en", { weekday: "narrow" }) : "\u00a0"}</span>
                        </li>
                    );
                })}
            </ol>
            {showExcuse && (
                <button type="button" aria-pressed={excused} onClick={() => toggleExcused()} className="mt-4 min-h-11 text-left text-sm font-semibold text-primary underline-offset-4 hover:underline">
                    {excused ? "Remove today's excused day" : "Ill, travelling or on your period? Mark today as excused"}
                </button>
            )}
        </div>
    );
}
