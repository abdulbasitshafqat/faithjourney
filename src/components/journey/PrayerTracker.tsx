"use client";

import { Check } from "lucide-react";
import { dayKey } from "@/lib/dates";
import { PRAYERS, togglePrayer, useJourney } from "@/lib/journey/store";
import { cn } from "@/lib/utils";

export function PrayerTracker() {
    const today = dayKey();
    const prayed = useJourney().prayers[today] ?? [];
    return (
        <div>
            <div className="grid grid-cols-5 gap-2">
                {PRAYERS.map((prayer) => {
                    const on = prayed.includes(prayer);
                    return (
                        <button key={prayer} type="button" aria-pressed={on} onClick={() => togglePrayer(prayer, today)}
                            className={cn("flex min-h-16 flex-col items-center justify-center gap-1 rounded-xl border text-xs font-semibold transition-colors sm:text-sm", on ? "border-primary bg-primary text-primary-foreground" : "border-border bg-card text-foreground hover:border-primary/50")}>
                            <Check aria-hidden className={cn("h-4 w-4", !on && "opacity-20")} />
                            {prayer}
                        </button>
                    );
                })}
            </div>
            <p className="mt-3 text-sm text-muted-foreground">{prayed.length} of 5 today. Only you can see this.</p>
        </div>
    );
}
