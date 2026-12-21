"use client";

import { useState } from "react";
import Link from "next/link";
import {
    ArrowLeft,
    Car,
    Clock3,
    Focus,
    Headphones,
    MoonStar,
    Pause,
    Play,
    Repeat2,
    ShieldCheck,
    SkipBack,
    SkipForward,
    Sunrise,
    UsersRound,
    X,
} from "lucide-react";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { AppPage, PageIntro } from "@/components/layout/AppPage";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { reciterList, useAudioPlayer } from "@/components/providers/AudioPlayerContext";
import { quranListeningJourneys } from "@/lib/data/quran-playlists";

const icons = [Sunrise, Car, Focus, MoonStar, ShieldCheck, Repeat2, UsersRound];

export default function QuranListeningPage() {
    const [drivingMode, setDrivingMode] = useState(false);
    const {
        isPlaying,
        isLoading,
        currentSurahId,
        playlistName,
        reciterId,
        audioLanguage,
        setReciterId,
        setAudioLanguage,
        playPlaylist,
        togglePlay,
    } = useAudioPlayer();

    const commuteJourney = quranListeningJourneys.find((journey) => journey.id === "commute-with-quran")!;

    const openDrivingMode = () => {
        if (!currentSurahId) playPlaylist(commuteJourney.title, commuteJourney.chapters);
        setDrivingMode(true);
    };

    return (
        <div className="min-h-screen bg-background font-sans">
            <Header />
            <AppPage width="content">
                <Link href="/quran" className="mb-5 inline-flex min-h-11 items-center gap-2 rounded-full px-3 text-sm font-bold text-muted-foreground hover:bg-muted hover:text-foreground"><ArrowLeft className="h-4 w-4" /> Quran</Link>
                <PageIntro
                    eyebrow="Listen with intention"
                    title="Quran listening journeys"
                    description="Original, ad-free sequences for mornings, the road, focused work, family time and memorisation—pure recitation without attention traps."
                    action={<Button type="button" variant="outline" className="min-h-12 rounded-full px-5" onClick={openDrivingMode}><Car className="mr-2 h-4 w-4" /> Driving mode</Button>}
                />

                <section className="mb-6 grid gap-3 rounded-[1.6rem] border border-border bg-card p-4 sm:grid-cols-2 sm:p-5">
                    <div>
                        <label className="text-xs font-bold text-foreground" htmlFor="journey-reciter">Reciter</label>
                        <Select value={String(reciterId)} onValueChange={(value) => setReciterId(Number(value))}>
                            <SelectTrigger id="journey-reciter" className="mt-2 min-h-12 rounded-xl"><SelectValue /></SelectTrigger>
                            <SelectContent className="max-h-80">{reciterList.map((reciter) => <SelectItem key={reciter.id} value={String(reciter.id)}><span className="flex flex-col"><span>{reciter.name}</span><span className="text-[10px] text-muted-foreground">{reciter.style}</span></span></SelectItem>)}</SelectContent>
                        </Select>
                    </div>
                    <div>
                        <p className="text-xs font-bold text-foreground">Audio sequence</p>
                        <div className="mt-2 grid grid-cols-2 gap-2">
                            <button onClick={() => setAudioLanguage("ar")} className={`min-h-12 rounded-xl border text-sm font-bold ${audioLanguage === "ar" ? "border-secondary bg-secondary text-secondary-foreground" : "border-border"}`}>Arabic</button>
                            <button onClick={() => setAudioLanguage("ur")} className={`min-h-12 rounded-xl border text-sm font-bold ${audioLanguage === "ur" ? "border-secondary bg-secondary text-secondary-foreground" : "border-border"}`}>Arabic + Urdu</button>
                        </div>
                    </div>
                </section>

                <div className="grid gap-4 md:grid-cols-2">
                    {quranListeningJourneys.map((journey, index) => {
                        const Icon = icons[index] || Headphones;
                        const active = playlistName === journey.title;
                        return (
                            <article key={journey.id} className={`fj-surface flex flex-col rounded-[1.65rem] p-5 transition sm:p-6 ${active ? "border-secondary ring-2 ring-secondary/15" : ""}`}>
                                <div className="flex items-start justify-between gap-4">
                                    <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-secondary/10 text-secondary"><Icon className="h-6 w-6" /></div>
                                    <span className="rounded-full bg-muted px-3 py-1 text-[10px] font-bold uppercase tracking-[0.14em] text-muted-foreground">{journey.intention}</span>
                                </div>
                                <h2 className="mt-5 font-serif text-2xl font-semibold">{journey.title}</h2>
                                <p className="mt-2 flex-1 text-sm leading-6 text-muted-foreground">{journey.description}</p>
                                <div className="mt-4 flex items-center gap-2 text-xs font-semibold text-muted-foreground"><Clock3 className="h-3.5 w-3.5 text-secondary" /> {journey.duration} · {journey.chapters.length} surahs</div>
                                <p className="mt-3 line-clamp-2 text-xs leading-5 text-foreground/65">{journey.chapters.map((chapter) => chapter.name).join(" · ")}</p>
                                <Button
                                    className="mt-5 min-h-12 w-full rounded-xl"
                                    variant={active ? "secondary" : "default"}
                                    disabled={isLoading && active}
                                    onClick={() => active ? togglePlay() : playPlaylist(journey.title, journey.chapters)}
                                >
                                    {active && isPlaying ? <Pause className="mr-2 h-4 w-4" /> : <Play className="mr-2 h-4 w-4" />}
                                    {active && isPlaying ? "Pause journey" : active ? "Continue journey" : "Start journey"}
                                </Button>
                            </article>
                        );
                    })}
                </div>

                <div className="mt-6 flex gap-3 rounded-2xl border border-amber-500/25 bg-amber-500/8 p-4 text-sm leading-6 text-foreground/75">
                    <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-amber-600 dark:text-amber-300" />
                    <p><strong className="text-foreground">Driving safety:</strong> choose a journey and reciter before moving. Do not handle your phone while driving. Audio continues from one surah to the next automatically.</p>
                </div>
            </AppPage>
            <Footer />
            {drivingMode && <DrivingMode onExit={() => setDrivingMode(false)} />}
        </div>
    );
}

function DrivingMode({ onExit }: { onExit: () => void }) {
    const {
        isPlaying,
        isLoading,
        currentSurahName,
        activeVerseKey,
        playlistName,
        playlistPosition,
        playlistLength,
        reciterId,
        audioLanguage,
        playbackProgress,
        skipVerse,
        togglePlay,
    } = useAudioPlayer();
    const selectedReciter = reciterList.find((reciter) => reciter.id === reciterId) ?? reciterList[0];
    const ayah = activeVerseKey?.split(":")[1] ?? "—";

    return (
        <div className="fj-driving-mode fixed inset-0 z-[130] flex min-h-dvh flex-col bg-[#03251f] px-5 text-[#fff2d5]" role="dialog" aria-modal="true" aria-label="Quran driving mode">
            <header className="mx-auto flex w-full max-w-xl items-center justify-between gap-4">
                <div>
                    <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-[#d7b16e]">Driving mode</p>
                    <p className="mt-1 text-xs text-white/55">Set your route before moving. Keep your phone untouched.</p>
                </div>
                <button type="button" onClick={onExit} className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full border border-white/15 bg-white/[0.06]" aria-label="Exit driving mode"><X className="h-5 w-5" /></button>
            </header>

            <main className="mx-auto flex w-full max-w-xl flex-1 flex-col items-center justify-center py-8 text-center">
                <div className="flex h-24 w-24 items-center justify-center rounded-[2rem] border border-[#d7b16e]/25 bg-[#d7b16e]/10 shadow-[0_0_70px_rgba(215,177,110,0.16)]">
                    <Headphones className="h-11 w-11 text-[#e1bd79]" strokeWidth={1.5} />
                </div>
                <p className="mt-8 text-[10px] font-bold uppercase tracking-[0.2em] text-white/45">{playlistName || "Quran recitation"}{playlistName ? ` · ${playlistPosition}/${playlistLength}` : ""}</p>
                <h1 className="mt-3 font-serif text-4xl font-semibold tracking-tight sm:text-5xl">{currentSurahName || "Preparing recitation"}</h1>
                <p className="mt-3 text-sm text-white/60">Ayah {ayah} · {selectedReciter.name}</p>
                <p className="mt-1 text-xs font-semibold text-[#d7b16e]">{audioLanguage === "ur" ? "Arabic + Urdu" : "Arabic recitation"}</p>

                <div className="mt-10 h-1.5 w-full max-w-sm overflow-hidden rounded-full bg-white/10" aria-label={`${Math.round(playbackProgress)} percent complete`}>
                    <div className="h-full rounded-full bg-[#d7b16e] transition-[width] duration-300" style={{ width: `${playbackProgress}%` }} />
                </div>

                <div className="mt-12 flex items-center justify-center gap-6" role="group" aria-label="Large driving playback controls">
                    <button type="button" onClick={() => skipVerse(-1)} className="flex h-20 w-20 items-center justify-center rounded-full border border-white/15 bg-white/[0.06] active:scale-95" aria-label="Previous ayah"><SkipBack className="h-8 w-8" /></button>
                    <button type="button" onClick={togglePlay} disabled={isLoading} className="flex h-28 w-28 items-center justify-center rounded-full bg-[#e0b96f] text-[#153c32] shadow-[0_18px_55px_rgba(224,185,111,0.25)] active:scale-95" aria-label={isPlaying ? "Pause recitation" : "Play recitation"}>
                        {isPlaying ? <Pause className="h-12 w-12 fill-current" /> : <Play className="ml-2 h-12 w-12 fill-current" />}
                    </button>
                    <button type="button" onClick={() => skipVerse(1)} className="flex h-20 w-20 items-center justify-center rounded-full border border-white/15 bg-white/[0.06] active:scale-95" aria-label="Next ayah"><SkipForward className="h-8 w-8" /></button>
                </div>
            </main>

            <p className="mx-auto max-w-lg rounded-2xl border border-amber-300/15 bg-amber-200/[0.06] px-4 py-3 text-center text-xs leading-5 text-white/55">
                For safety, use hands-free vehicle controls whenever available. Stop somewhere safe before changing a reciter or collection.
            </p>
        </div>
    );
}
