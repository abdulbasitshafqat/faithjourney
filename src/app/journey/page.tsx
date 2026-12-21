"use client";

import Link from "next/link";
import { useRef } from "react";
import { PageShell, PageTitle } from "@/components/common/PageShell";
import { DayPlan } from "@/components/journey/DayPlan";
import { ContinueReading } from "@/components/journey/ContinueReading";
import { PrayerTracker } from "@/components/journey/PrayerTracker";
import { StreakWeek } from "@/components/journey/StreakWeek";
import { VerseCard } from "@/components/journey/VerseCard";
import { ReadingGoals } from "@/components/dashboard/ReadingGoals";
import { Button } from "@/components/ui/button";
import { duaOfTheDay } from "@/lib/daily";
import { completeItem, exportJourney, importJourney } from "@/lib/journey/store";
import { useMounted } from "@/hooks/use-mounted";
import { toast } from "@/hooks/use-toast";
import { saveTextFile, shareText } from "@/lib/share";
import { dayKey } from "@/lib/dates";

function DuaCard() {
    const dua = duaOfTheDay();
    return (
        <div id="dua" className="scroll-mt-24">
            <p lang="ar" dir="rtl" className="font-arabic text-3xl leading-[2.1] text-primary">{dua.arabic_text}</p>
            <p className="mt-5 italic leading-relaxed text-foreground/85">{dua.transliteration}</p>
            <p className="mt-3 max-w-prose text-lg leading-relaxed text-foreground">{dua.translations.en}</p>
            <p className="mt-3 text-sm text-muted-foreground">Reference: {dua.reference}</p>
            <div className="mt-5 flex flex-wrap gap-3">
                <Button className="min-h-11 rounded-xl" onClick={() => { completeItem("dua"); toast({ title: "Done for today", description: "May it be accepted." }); }}>I said it</Button>
                <Button variant="outline" className="min-h-11 rounded-xl" onClick={() => void shareText(`${dua.arabic_text}\n\n${dua.translations.en}\n(${dua.reference})`, `/duas/${dua.category_id}`)}>Share</Button>
            </div>
        </div>
    );
}

function Backup() {
    const input = useRef<HTMLInputElement>(null);
    const save = () => saveTextFile(`faith-journey-backup-${dayKey()}.json`, exportJourney());
    return (
        <section className="rounded-2xl bg-muted/60 p-6">
            <h2 className="font-serif text-2xl font-bold text-primary">Keep your progress</h2>
            <p className="mt-2 max-w-prose leading-relaxed text-muted-foreground">Your streak, lessons and journal live on this device. Save a backup before you change phones, or to move from the website to the app. Restoring adds to what is here and never removes anything.</p>
            <div className="mt-5 flex flex-wrap gap-3">
                <Button variant="outline" className="min-h-11 rounded-xl" onClick={() => void save()}>Save a backup</Button>
                <Button variant="outline" className="min-h-11 rounded-xl" onClick={() => input.current?.click()}>Restore a backup</Button>
                <input ref={input} type="file" accept="application/json,.json" className="hidden" aria-label="Choose a backup file" onChange={async (e) => {
                    const file = e.target.files?.[0];
                    e.target.value = "";
                    if (!file) return;
                    const ok = importJourney(await file.text());
                    toast(ok ? { title: "Progress restored" } : { title: "That file is not a Faith Journey backup", description: "Nothing was changed.", variant: "destructive" });
                }} />
            </div>
        </section>
    );
}

export default function JourneyPage() {
    const mounted = useMounted();
    return (
        <PageShell>
            <div className="mx-auto max-w-5xl">
                <PageTitle title="My Journey">About five minutes. Do what you can, and come back tomorrow.</PageTitle>
                {!mounted ? <div className="min-h-screen" /> : (
                    <div className="space-y-16">
                        <div className="grid gap-10 lg:grid-cols-[1.3fr_1fr] lg:gap-14">
                            <section><h2 className="mb-1 font-serif text-2xl font-bold text-primary">Today&apos;s plan</h2><DayPlan /></section>
                            <section className="space-y-8"><StreakWeek showExcuse /><ContinueReading /></section>
                        </div>
                        <section><h2 className="mb-4 font-serif text-2xl font-bold text-primary">Prayers today</h2><PrayerTracker /></section>
                        <ReadingGoals />
                        <section className="rounded-3xl border border-border bg-card p-6 md:p-10"><h2 className="mb-6 font-serif text-2xl font-bold text-primary">Verse and reflection</h2><VerseCard reflect /></section>
                        <section><h2 className="mb-6 font-serif text-2xl font-bold text-primary">Dua of the day</h2><DuaCard /></section>
                        <Backup />
                        <p className="text-muted-foreground">Want a nudge? <Link href="/settings/notifications" className="font-semibold text-primary underline underline-offset-4">Set a daily reminder</Link> at a time that suits you.</p>
                    </div>
                )}
            </div>
        </PageShell>
    );
}
