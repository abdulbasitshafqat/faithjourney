"use client";

import Link from "next/link";
import { CheckCircle2, Circle } from "lucide-react";
import { duaOfTheDay, nextLesson, verseOfTheDay } from "@/lib/daily";
import { duaCategories } from "@/lib/data/duas";
import { lessonHref } from "@/lib/data/paths";
import { dayKey } from "@/lib/dates";
import { completeItem, useJourney, type DailyItem } from "@/lib/journey/store";
import { cn } from "@/lib/utils";

/** Today's four small steps. About five minutes in total. */
export function DayPlan() {
    const state = useJourney();
    const done = state.days[dayKey()] ?? [];
    const verse = verseOfTheDay();
    const dua = duaOfTheDay();
    const lesson = nextLesson(state);

    const items: { id: DailyItem; title: string; detail: string; href: string }[] = [
        { id: "verse", title: "Read today's verse", detail: `${verse.surahName} ${verse.key}`, href: "/journey#verse" },
        { id: "lesson", title: !lesson ? "Revisit a lesson" : done.includes("lesson") ? "Today's lesson" : lesson.title, detail: !lesson ? "You have finished every path" : done.includes("lesson") ? `Next up: ${lesson.title}` : `${lesson.pathTitle}, ${lesson.minutes} min`, href: lesson ? lessonHref(lesson) : "/learn" },
        { id: "dua", title: "Learn a dua", detail: (duaCategories[dua.category_id as keyof typeof duaCategories] ?? "Dua of the day").split(" (")[0], href: "/journey#dua" },
        { id: "dhikr", title: "Say your dhikr", detail: "33, 33 and 33 on the tasbih", href: "/tasbih" },
    ];

    return (
        <ul className="divide-y divide-border">
            {items.map((item) => {
                const isDone = done.includes(item.id);
                return (
                    <li key={item.id} className="flex items-center gap-2">
                        <button type="button" aria-label={isDone ? `${item.title}: done` : `Mark ${item.title} as done`} aria-pressed={isDone} disabled={isDone} onClick={() => completeItem(item.id)} className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full text-primary">
                            {isDone ? <CheckCircle2 className="h-6 w-6" /> : <Circle className="h-6 w-6 opacity-50" />}
                        </button>
                        <Link href={item.href} className="min-w-0 flex-1 py-4">
                            <span className={cn("block font-semibold text-foreground", isDone && "text-muted-foreground")}>{item.title}</span>
                            <span className="block truncate text-sm text-muted-foreground">{item.detail}</span>
                        </Link>
                    </li>
                );
            })}
        </ul>
    );
}
