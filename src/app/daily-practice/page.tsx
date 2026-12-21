"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight, BookOpenText, Check, Circle, Flame, Heart, MoonStar, Sparkles, Sunrise } from "lucide-react";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { AppPage, PageIntro } from "@/components/layout/AppPage";

const STORAGE_KEY = "fj_daily_practice_v1";
const practices = [
    { id: "prayers", title: "Five daily prayers", description: "Protect the rhythm of your salah.", icon: MoonStar, href: "/prayer-times" },
    { id: "morning", title: "Morning adhkar", description: "Begin with remembrance and gratitude.", icon: Sunrise, href: "/duas" },
    { id: "quran", title: "Quran time", description: "Read or listen, even if only for five minutes.", icon: BookOpenText, href: "/quran" },
    { id: "kindness", title: "One act of goodness", description: "Choose a sincere deed, however small.", icon: Heart, href: "/guides" },
    { id: "evening", title: "Evening adhkar", description: "Close the day with protection and reflection.", icon: Sparkles, href: "/duas" },
] as const;

type PracticeId = typeof practices[number]["id"];
type PracticeHistory = Record<string, PracticeId[]>;

function dateKey(date = new Date()) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
}

function calculateStreak(history: PracticeHistory, today: string) {
    let streak = 0;
    const cursor = new Date(`${today}T12:00:00`);
    if ((history[today]?.length ?? 0) < practices.length) cursor.setDate(cursor.getDate() - 1);

    while ((history[dateKey(cursor)]?.length ?? 0) === practices.length) {
        streak += 1;
        cursor.setDate(cursor.getDate() - 1);
    }
    return streak;
}

export default function DailyPracticePage() {
    const today = dateKey();
    const [history, setHistory] = useState<PracticeHistory>({});
    const [ready, setReady] = useState(false);

    useEffect(() => {
        try {
            const stored = localStorage.getItem(STORAGE_KEY);
            if (stored) setHistory(JSON.parse(stored));
        } catch {
            localStorage.removeItem(STORAGE_KEY);
        } finally {
            setReady(true);
        }
    }, []);

    const completed = history[today] ?? [];
    const streak = useMemo(() => calculateStreak(history, today), [history, today]);
    const progress = Math.round((completed.length / practices.length) * 100);

    const togglePractice = (id: PracticeId) => {
        setHistory((current) => {
            const currentDay = current[today] ?? [];
            const nextDay = currentDay.includes(id) ? currentDay.filter((item) => item !== id) : [...currentDay, id];
            const next = { ...current, [today]: nextDay };
            localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
            return next;
        });
    };

    return (
        <div className="min-h-screen bg-background font-sans">
            <Header />
            <AppPage width="reading">
                <PageIntro
                    eyebrow="Private and free"
                    title="My daily practice"
                    description="A gentle, device-only check-in for the acts of worship you want to protect. No score, leaderboard or account required."
                />

                <section className="overflow-hidden rounded-[1.75rem] bg-[var(--fj-hero)] p-5 text-[var(--fj-on-dark)] shadow-[0_28px_70px_rgba(3,31,26,0.24)] sm:p-7">
                    <div className="flex items-end justify-between gap-5">
                        <div>
                            <p className="text-[10px] font-extrabold uppercase tracking-[0.2em] text-[var(--fj-gold)]">Today&apos;s rhythm</p>
                            <h2 className="mt-1 font-serif text-3xl font-semibold">{ready ? `${completed.length} of ${practices.length}` : "—"}</h2>
                            <p className="mt-1 text-sm text-white/60">Completed privately on this device</p>
                        </div>
                        <div className="rounded-2xl border border-white/10 bg-white/[0.06] px-4 py-3 text-center">
                            <Flame className="mx-auto h-5 w-5 text-[var(--fj-gold)]" />
                            <p className="mt-1 font-serif text-xl font-semibold">{streak}</p>
                            <p className="text-[9px] uppercase tracking-wider text-white/50">day streak</p>
                        </div>
                    </div>
                    <div className="mt-5 h-2 overflow-hidden rounded-full bg-white/10"><div className="h-full rounded-full bg-[var(--fj-gold)] transition-[width] duration-500" style={{ width: `${progress}%` }} /></div>
                </section>

                <section className="fj-surface mt-6 overflow-hidden rounded-[1.6rem]" aria-label="Daily practice checklist">
                    {practices.map(({ id, title, description, icon: Icon, href }) => {
                        const checked = completed.includes(id);
                        return (
                            <article key={id} className="fj-list-row flex items-center gap-3 p-4 sm:p-5">
                                <button
                                    type="button"
                                    aria-pressed={checked}
                                    aria-label={`${checked ? "Mark incomplete" : "Mark complete"}: ${title}`}
                                    onClick={() => togglePractice(id)}
                                    className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border transition ${checked ? "border-secondary bg-secondary text-secondary-foreground" : "border-border bg-background text-muted-foreground"}`}
                                >
                                    {checked ? <Check className="h-5 w-5" /> : <Circle className="h-5 w-5" />}
                                </button>
                                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-secondary/10 text-secondary"><Icon className="h-4.5 w-4.5" /></span>
                                <div className="min-w-0 flex-1">
                                    <h3 className="text-sm font-bold text-foreground">{title}</h3>
                                    <p className="mt-1 text-xs leading-5 text-muted-foreground">{description}</p>
                                </div>
                                <Link href={href} aria-label={`Open ${title}`} className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-secondary transition hover:bg-secondary/10"><ArrowRight className="h-4 w-4" /></Link>
                            </article>
                        );
                    })}
                </section>

                {completed.length === practices.length && (
                    <div role="status" className="mt-6 rounded-[1.5rem] border border-emerald-500/20 bg-emerald-500/10 p-5 text-center">
                        <p className="font-serif text-xl font-semibold text-emerald-800 dark:text-emerald-200">Alhamdulillah — today&apos;s practice is complete.</p>
                        <p className="mt-2 text-sm text-emerald-700/80 dark:text-emerald-200/75">The aim is steady sincerity, not perfection.</p>
                    </div>
                )}
            </AppPage>
            <Footer />
        </div>
    );
}
