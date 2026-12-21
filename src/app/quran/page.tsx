"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import {
    ArrowRight,
    BookHeart,
    BookOpenText,
    Brain,
    ChevronRight,
    Compass,
    Headphones,
    ListMusic,
    Search,
    Sparkles,
    Target,
} from "lucide-react";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { AppPage, PageIntro } from "@/components/layout/AppPage";
import { getSurahs } from "@/lib/api/quran";
import { Skeleton } from "@/components/ui/skeleton";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { getSurahSlug } from "@/lib/utils";

interface LocalProgress {
    surahId: number;
    ayahId: number;
    updatedAt?: string;
}

const memorisationStarters = [1, 36, 55, 67];

function readLocalProgress(): LocalProgress | null {
    try {
        const value = localStorage.getItem("fj_quran_last_read");
        if (!value) return null;
        const parsed = JSON.parse(value) as Partial<LocalProgress>;
        if (!Number.isInteger(parsed.surahId) || !Number.isInteger(parsed.ayahId)) return null;
        return parsed as LocalProgress;
    } catch {
        return null;
    }
}

export default function QuranPage() {
    const [searchQuery, setSearchQuery] = useState("");
    const [progress, setProgress] = useState<LocalProgress | null>(null);
    const [dailyTarget, setDailyTarget] = useState(10);
    const { data: surahs, isLoading, isError, refetch } = useQuery({ queryKey: ["surahs"], queryFn: getSurahs });

    useEffect(() => {
        const timer = window.setTimeout(() => {
            setProgress(readLocalProgress());
            const storedTarget = Number(localStorage.getItem("fj_quran_daily_target"));
            if ([5, 10, 20, 40].includes(storedTarget)) setDailyTarget(storedTarget);
        }, 0);
        return () => window.clearTimeout(timer);
    }, []);

    const filteredSurahs = useMemo(() => surahs?.filter((surah) => {
        const query = searchQuery.trim().toLowerCase();
        if (!query) return true;
        return surah.name_simple.toLowerCase().includes(query)
            || surah.translated_name.name.toLowerCase().includes(query)
            || surah.name_arabic.includes(searchQuery.trim())
            || surah.id.toString() === query;
    }), [searchQuery, surahs]);

    const progressSurah = progress ? surahs?.find((surah) => surah.id === progress.surahId) : null;
    const progressHref = progressSurah ? `${getSurahSlug(progressSurah.id, progressSurah.name_simple)}#ayah-${progressSurah.id}-${progress?.ayahId}` : null;

    return (
        <div className="min-h-screen bg-background font-sans">
            <Header />
            <AppPage width="content">
                <PageIntro
                    eyebrow="Read · Listen · Understand · Remember"
                    title="The Quran, at your pace"
                    description="A focused, ad-free space for the words of Allah—with trusted translations, distinct reciters, tafsir and a private reading journey."
                />

                <section className="fj-quran-hero mb-7 overflow-hidden rounded-[2rem] border border-[#d2ad6d]/25 bg-[#08352c] p-5 text-[#fff3d8] shadow-[0_24px_70px_rgba(4,35,29,.2)] sm:p-8">
                    <div className="grid gap-6 md:grid-cols-[1.35fr_.65fr] md:items-center">
                        <div>
                            <div className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.2em] text-[#d8b476]">
                                <Sparkles className="h-4 w-4" /> Quiet companionship
                            </div>
                            <h2 className="mt-3 max-w-xl font-serif text-2xl font-semibold leading-tight sm:text-4xl">
                                Read with presence. Return with ease.
                            </h2>
                            <p className="mt-3 max-w-xl text-sm leading-7 text-[#d7e4dd]">
                                Choose your language and reading style inside any surah. Your place is kept privately on this device and can sync when you sign in.
                            </p>
                            <div className="mt-5 flex flex-wrap gap-3">
                                {progressHref && progressSurah ? (
                                    <Link href={`/quran/${progressHref}`} className="inline-flex min-h-11 items-center gap-2 rounded-full bg-[#d2ad6d] px-5 text-sm font-bold text-[#08251f] transition hover:bg-[#e0c087]">
                                        Continue {progressSurah.name_simple} · Ayah {progress?.ayahId}
                                        <ArrowRight className="h-4 w-4" />
                                    </Link>
                                ) : (
                                    <Link href="/quran/1-al-fatihah" className="inline-flex min-h-11 items-center gap-2 rounded-full bg-[#d2ad6d] px-5 text-sm font-bold text-[#08251f] transition hover:bg-[#e0c087]">
                                        Begin with Al-Fatihah <ArrowRight className="h-4 w-4" />
                                    </Link>
                                )}
                                <span className="inline-flex min-h-11 items-center gap-2 rounded-full border border-white/15 px-4 text-xs font-semibold text-[#edf6f1]">
                                    <BookHeart className="h-4 w-4 text-[#d8b476]" /> Always ad-free
                                </span>
                            </div>
                        </div>
                        <div className="flex justify-center md:justify-end" aria-hidden="true">
                            <div className="relative flex h-36 w-36 items-center justify-center rounded-full border border-[#d8b476]/30 bg-white/[0.04] sm:h-44 sm:w-44">
                                <div className="flex h-24 w-24 items-center justify-center rounded-[2rem] border border-[#d8b476]/35 bg-[#0c4438] shadow-2xl sm:h-28 sm:w-28">
                                    <BookOpenText className="h-12 w-12 text-[#efd7a6]" strokeWidth={1.35} />
                                </div>
                            </div>
                        </div>
                    </div>
                </section>

                <Link href="/quran/listen" className="group mb-7 flex min-h-24 items-center gap-4 rounded-[1.5rem] border border-secondary/25 bg-secondary/[0.07] p-4 transition hover:-translate-y-0.5 hover:border-secondary/50 sm:p-5">
                    <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-secondary text-secondary-foreground"><ListMusic className="h-6 w-6" /></span>
                    <span className="min-w-0 flex-1">
                        <span className="fj-eyebrow">New · listening journeys</span>
                        <span className="mt-1 block font-serif text-xl font-semibold text-foreground">Quran for the road, focus and quiet evenings</span>
                        <span className="mt-1 block text-xs leading-5 text-muted-foreground">Original ad-free playlists that continue automatically between surahs.</span>
                    </span>
                    <ArrowRight className="h-5 w-5 shrink-0 text-secondary transition-transform group-hover:translate-x-1" />
                </Link>

                <Tabs defaultValue="read" className="gap-5">
                    <TabsList className="grid h-12 w-full grid-cols-3 rounded-2xl border border-border/70 bg-card/70 p-1 sm:mx-auto sm:max-w-lg">
                        <TabsTrigger value="read" className="rounded-xl text-xs sm:text-sm"><BookOpenText /> Read</TabsTrigger>
                        <TabsTrigger value="learn" className="rounded-xl text-xs sm:text-sm"><Brain /> Learn</TabsTrigger>
                        <TabsTrigger value="journey" className="rounded-xl text-xs sm:text-sm"><Compass /> My journey</TabsTrigger>
                    </TabsList>

                    <TabsContent value="read" className="space-y-5">
                        <div className="sticky top-[4.5rem] z-30 -mx-2 bg-background/90 px-2 py-3 backdrop-blur-xl">
                            <div className="relative mx-auto max-w-xl">
                                <Search className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-secondary" />
                                <Input
                                    aria-label="Search Quran chapters"
                                    placeholder="Search surah, meaning, Arabic or number"
                                    className="h-12 rounded-2xl border-border/80 bg-card/90 pl-11 pr-4 shadow-sm focus-visible:ring-secondary"
                                    value={searchQuery}
                                    onChange={(event) => setSearchQuery(event.target.value)}
                                />
                            </div>
                        </div>

                        <div className="fj-surface overflow-hidden rounded-[1.75rem]">
                            {isLoading ? (
                                <div className="space-y-1 p-2">
                                    {Array.from({ length: 8 }).map((_, index) => <Skeleton key={index} className="h-[5.5rem] rounded-xl" />)}
                                </div>
                            ) : isError ? (
                                <div className="px-6 py-16 text-center">
                                    <BookOpenText className="mx-auto h-8 w-8 text-secondary" />
                                    <h2 className="mt-4 font-serif text-xl font-semibold">The Quran library could not load</h2>
                                    <p className="mt-2 text-sm text-muted-foreground">Check your connection. Your saved reading place is safe.</p>
                                    <button onClick={() => void refetch()} className="mt-5 rounded-full bg-primary px-5 py-2.5 text-sm font-bold text-primary-foreground">Try again</button>
                                </div>
                            ) : filteredSurahs?.length ? (
                                filteredSurahs.map((surah) => (
                                    <Link
                                        key={surah.id}
                                        href={`/quran/${getSurahSlug(surah.id, surah.name_simple)}`}
                                        className="fj-list-row group grid min-h-[5.8rem] grid-cols-[2.65rem_1fr_auto] items-center gap-3 px-4 py-3 transition hover:bg-secondary/[0.07] sm:grid-cols-[3rem_1fr_auto] sm:gap-4 sm:px-6"
                                    >
                                        <span className="flex h-10 w-10 items-center justify-center rounded-full border border-secondary/25 bg-secondary/8 text-xs font-bold text-secondary">{surah.id}</span>
                                        <span className="min-w-0">
                                            <span className="block font-serif text-lg font-semibold text-foreground transition-colors group-hover:text-primary">{surah.name_simple}</span>
                                            <span className="mt-0.5 block text-[11px] font-semibold text-muted-foreground">{surah.translated_name.name} · {surah.verses_count} ayahs · {surah.revelation_place}</span>
                                        </span>
                                        <span className="flex items-center gap-3 text-right">
                                            <span lang="ar" dir="rtl" className="font-arabic text-xl text-foreground/85 sm:text-2xl">{surah.name_arabic}</span>
                                            <ArrowRight className="hidden h-4 w-4 text-secondary transition-transform group-hover:translate-x-1 sm:block" />
                                        </span>
                                    </Link>
                                ))
                            ) : (
                                <div className="px-6 py-16 text-center">
                                    <Search className="mx-auto h-8 w-8 text-secondary" />
                                    <h2 className="mt-4 font-serif text-xl font-semibold">No surah found</h2>
                                    <p className="mt-2 text-sm text-muted-foreground">Try another name, meaning or chapter number.</p>
                                </div>
                            )}
                        </div>
                    </TabsContent>

                    <TabsContent value="learn" className="space-y-5">
                        <div className="fj-surface rounded-[1.75rem] p-6 sm:p-8">
                            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-secondary/12 text-secondary"><Brain /></div>
                            <h2 className="mt-5 font-serif text-2xl font-semibold">Memorise without pressure</h2>
                            <p className="mt-2 max-w-2xl text-sm leading-7 text-muted-foreground">Open a surah, choose Focus mode, listen from any ayah, hide extra reading layers and move one verse at a time. Repetition should feel attentive, not competitive.</p>
                        </div>
                        <div className="grid gap-3 sm:grid-cols-2">
                            {memorisationStarters.map((id) => {
                                const surah = surahs?.find((item) => item.id === id);
                                if (!surah) return <Skeleton key={id} className="h-28 rounded-2xl" />;
                                return (
                                    <Link key={id} href={`/quran/${getSurahSlug(id, surah.name_simple)}?mode=focus`} className="fj-surface group flex items-center justify-between rounded-2xl p-5 transition hover:-translate-y-0.5 hover:border-secondary/50">
                                        <span>
                                            <span className="text-[10px] font-bold uppercase tracking-[0.18em] text-secondary">Focus practice</span>
                                            <span className="mt-1 block font-serif text-xl font-semibold">{surah.name_simple}</span>
                                            <span className="mt-1 block text-xs text-muted-foreground">{surah.verses_count} ayahs</span>
                                        </span>
                                        <ChevronRight className="h-5 w-5 text-secondary transition-transform group-hover:translate-x-1" />
                                    </Link>
                                );
                            })}
                        </div>
                    </TabsContent>

                    <TabsContent value="journey" className="space-y-5">
                        <div className="grid gap-5 md:grid-cols-2">
                            <div className="fj-surface rounded-[1.75rem] p-6">
                                <Target className="h-7 w-7 text-secondary" />
                                <h2 className="mt-4 font-serif text-2xl font-semibold">Daily intention</h2>
                                <p className="mt-2 text-sm leading-6 text-muted-foreground">Set a gentle ayah target. It stays private on this device.</p>
                                <div className="mt-5 grid grid-cols-4 gap-2">
                                    {[5, 10, 20, 40].map((target) => (
                                        <button
                                            key={target}
                                            onClick={() => {
                                                setDailyTarget(target);
                                                localStorage.setItem("fj_quran_daily_target", String(target));
                                            }}
                                            className={`min-h-11 rounded-xl border text-sm font-bold transition ${dailyTarget === target ? "border-secondary bg-secondary text-secondary-foreground" : "border-border bg-card hover:border-secondary/60"}`}
                                            aria-pressed={dailyTarget === target}
                                        >
                                            {target}
                                        </button>
                                    ))}
                                </div>
                                <p className="mt-3 text-xs text-muted-foreground">Current intention: {dailyTarget} ayahs each day</p>
                            </div>
                            <div className="fj-surface rounded-[1.75rem] p-6">
                                <Headphones className="h-7 w-7 text-secondary" />
                                <h2 className="mt-4 font-serif text-2xl font-semibold">Your last place</h2>
                                {progressSurah && progressHref ? (
                                    <>
                                        <p className="mt-2 text-sm text-muted-foreground">{progressSurah.name_simple}, ayah {progress?.ayahId}</p>
                                        <Link href={`/quran/${progressHref}`} className="mt-5 inline-flex items-center gap-2 text-sm font-bold text-secondary">Continue reading <ArrowRight className="h-4 w-4" /></Link>
                                    </>
                                ) : (
                                    <p className="mt-2 text-sm leading-6 text-muted-foreground">Your journey begins when you open a surah. No account is required.</p>
                                )}
                            </div>
                        </div>
                    </TabsContent>
                </Tabs>
            </AppPage>
            <Footer />
        </div>
    );
}
