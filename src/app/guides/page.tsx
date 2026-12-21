"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight, BookOpen, Check, Circle, Droplets, HandHeart, MapPin, Milestone, Palette, Route, Search, Sparkles, Users } from "lucide-react";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { AppPage, PageIntro } from "@/components/layout/AppPage";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

const STORAGE_KEY = "fj_completed_guides_v1";

const guides = [
    { title: "Namaz (Salah)", description: "Prerequisites, prayer structure, positions, recitations and views from the four major Sunni schools.", outcome: "Perform each step with confidence", time: "18 min", category: "Essentials", icon: BookOpen, href: "/guides/salah" },
    { title: "Ablution (Wudu)", description: "A calm step-by-step purification guide with order, repetition and practical reminders.", outcome: "Complete wudu in the correct order", time: "7 min", category: "Essentials", icon: Droplets, href: "/guides/wudu" },
    { title: "Tajweed Foundations", description: "Understand the colour key, makharij, madd, ghunnah, qalqalah, ikhfa and safe practice habits.", outcome: "Use colour Tajweed as a learning aid", time: "12 min", category: "Quran", icon: Palette, href: "/guides/tajweed" },
    { title: "Fasting (Sawm)", description: "Intentions, suhoor, iftar, what breaks a fast and a practical Ramadan rhythm.", outcome: "Prepare for a mindful fast", time: "14 min", category: "Worship", icon: HandHeart, href: "/guides/fasting" },
    { title: "Zakat (Charity)", description: "Core concepts, eligibility, nisab and a calculator for a private estimate.", outcome: "Estimate and plan your zakat", time: "15 min", category: "Worship", icon: Sparkles, href: "/guides/zakat" },
    { title: "Hajj (Pilgrimage)", description: "A structured journey from ihram through the days of Hajj, with practical checkpoints.", outcome: "See the complete Hajj sequence", time: "22 min", category: "Pilgrimage", icon: MapPin, href: "/guides/hajj" },
    { title: "Umrah", description: "Ihram, tawaf, sa'i and completion explained in a simple, travel-friendly sequence.", outcome: "Prepare a personal Umrah checklist", time: "12 min", category: "Pilgrimage", icon: Milestone, href: "/guides/umrah" },
    { title: "Janazah (Funeral)", description: "The funeral prayer, care for the deceased and important community responsibilities.", outcome: "Follow the Janazah prayer sequence", time: "10 min", category: "Community", icon: Users, href: "/guides/janazah" },
];

const paths = [
    { title: "Begin with the essentials", description: "Wudu → Salah → short-surah Tajweed", href: "/guides/wudu", count: "3 guides" },
    { title: "Prepare for pilgrimage", description: "Umrah foundations → Hajj sequence", href: "/guides/umrah", count: "2 guides" },
];

export default function GuidesIndex() {
    const [query, setQuery] = useState("");
    const [completed, setCompleted] = useState<string[]>([]);

    useEffect(() => {
        const timer = window.setTimeout(() => {
            try {
                const stored = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
                if (Array.isArray(stored)) setCompleted(stored.filter((item): item is string => typeof item === "string"));
            } catch {
                localStorage.removeItem(STORAGE_KEY);
            }
        }, 0);
        return () => window.clearTimeout(timer);
    }, []);

    const visibleGuides = useMemo(() => {
        const normalized = query.trim().toLowerCase();
        if (!normalized) return guides;
        return guides.filter((guide) => `${guide.title} ${guide.description} ${guide.category}`.toLowerCase().includes(normalized));
    }, [query]);

    const toggleComplete = (href: string) => {
        setCompleted((current) => {
            const next = current.includes(href) ? current.filter((item) => item !== href) : [...current, href];
            localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
            return next;
        });
    };

    return (
        <div className="min-h-screen bg-background font-sans">
            <Header />
            <AppPage width="content">
                <PageIntro eyebrow="Learn · Practise · Return" title="Guides for the journey" description="Clear learning paths, practical checklists and respectful reminders for essential worship—saved privately on your device." />

                <section className="mb-7 grid gap-3 md:grid-cols-2">
                    {paths.map((path, index) => (
                        <Link key={path.title} href={path.href} className={cn("group rounded-[1.5rem] p-5 text-white transition hover:-translate-y-0.5", index === 0 ? "bg-[var(--fj-hero)]" : "bg-primary")}>
                            <div className="flex items-start justify-between"><Route className="h-6 w-6 text-[var(--fj-gold)]" /><span className="text-[10px] font-bold uppercase tracking-[0.16em] text-white/55">{path.count}</span></div>
                            <h2 className="mt-7 font-serif text-2xl font-semibold">{path.title}</h2>
                            <p className="mt-2 text-sm leading-6 text-white/65">{path.description}</p>
                            <span className="mt-5 inline-flex items-center gap-2 text-xs font-bold text-[var(--fj-gold-soft)]">Start path <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" /></span>
                        </Link>
                    ))}
                </section>

                <section className="mb-5 grid gap-3 rounded-[1.4rem] border border-border bg-card p-4 sm:grid-cols-[1fr_auto] sm:items-center">
                    <div className="relative">
                        <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-secondary" />
                        <Input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search prayer, fasting, Tajweed…" aria-label="Search Islamic guides" className="h-12 rounded-xl pl-10" />
                    </div>
                    <div className="rounded-xl bg-muted/50 px-4 py-3 text-center text-xs font-bold text-muted-foreground">{completed.length} of {guides.length} marked complete</div>
                </section>

                <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                    {visibleGuides.map((guide) => {
                        const done = completed.includes(guide.href);
                        return (
                            <article key={guide.href} className={cn("fj-surface flex h-full flex-col rounded-[1.5rem] p-5 transition hover:-translate-y-0.5", done && "border-emerald-500/30")}>
                                <div className="flex items-start justify-between gap-3">
                                    <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-secondary/10 text-secondary"><guide.icon className="h-6 w-6" /></div>
                                    <span className="rounded-full bg-muted px-3 py-1 text-[9px] font-bold uppercase tracking-[0.14em] text-muted-foreground">{guide.category} · {guide.time}</span>
                                </div>
                                <h2 className="mt-5 font-serif text-2xl font-semibold">{guide.title}</h2>
                                <p className="mt-2 flex-1 text-sm leading-6 text-muted-foreground">{guide.description}</p>
                                <div className="mt-4 rounded-xl bg-muted/40 p-3 text-xs leading-5 text-foreground/75"><strong>By the end:</strong> {guide.outcome}</div>
                                <Link href={guide.href} className="mt-5 inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-primary px-4 text-sm font-bold text-primary-foreground">Open guide <ArrowRight className="h-4 w-4" /></Link>
                                <button type="button" onClick={() => toggleComplete(guide.href)} className={cn("mt-2 inline-flex min-h-10 items-center justify-center gap-2 rounded-xl text-xs font-bold", done ? "text-emerald-700 dark:text-emerald-300" : "text-muted-foreground hover:bg-muted")}>{done ? <Check className="h-4 w-4" /> : <Circle className="h-4 w-4" />}{done ? "Completed" : "Mark complete"}</button>
                            </article>
                        );
                    })}
                </div>

                {!visibleGuides.length && <div className="py-16 text-center"><Search className="mx-auto h-8 w-8 text-secondary" /><h2 className="mt-4 font-serif text-xl font-semibold">No guide found</h2><p className="mt-2 text-sm text-muted-foreground">Try a broader worship topic.</p></div>}

                <div className="mt-8 rounded-2xl border border-border bg-muted/30 p-4 text-xs leading-6 text-muted-foreground">
                    These guides support learning and preparation; they do not replace a qualified local scholar for personal rulings, unusual circumstances or differences of opinion.
                </div>
            </AppPage>
            <Footer />
        </div>
    );
}
