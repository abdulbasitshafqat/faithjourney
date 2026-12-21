"use client";

import Link from "next/link";
import { ArrowRight, BookOpenText, HeartHandshake, Pause, Play, ShieldCheck } from "lucide-react";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { AppPage, PageIntro } from "@/components/layout/AppPage";
import { Button } from "@/components/ui/button";
import { useAudioPlayer } from "@/components/providers/AudioPlayerContext";
import { quranListeningJourneys } from "@/lib/data/quran-playlists";
import { getCanonicalSurahPath } from "@/lib/data/surah-names";

const ruqyahSelections = [
    { surahId: 1, surahName: "Al-Fatihah", start: 1, end: 7, purpose: "Opening and seeking Allah's help" },
    { surahId: 2, surahName: "Al-Baqarah", start: 1, end: 5, purpose: "Guidance and certainty" },
    { surahId: 2, surahName: "Al-Baqarah", start: 102, end: 102, purpose: "Protection from harmful practices" },
    { surahId: 2, surahName: "Al-Baqarah", start: 163, end: 163, purpose: "Affirming the oneness of Allah" },
    { surahId: 2, surahName: "Al-Baqarah", start: 255, end: 255, purpose: "Ayat al-Kursi" },
    { surahId: 2, surahName: "Al-Baqarah", start: 285, end: 286, purpose: "Faith, mercy and reliance" },
    { surahId: 112, surahName: "Al-Ikhlas", start: 1, end: 4, purpose: "Pure monotheism" },
    { surahId: 113, surahName: "Al-Falaq", start: 1, end: 5, purpose: "Seeking refuge from outward harms" },
    { surahId: 114, surahName: "An-Nas", start: 1, end: 6, purpose: "Seeking refuge from inward whispers" },
];

export default function RuqyahPage() {
    const {
        currentSurahId,
        activeVerseKey,
        isPlaying,
        playAyah,
        playPlaylist,
        pauseAudio,
        setRepeatMode,
        setRepeatRange,
    } = useAudioPlayer();
    const journey = quranListeningJourneys.find((item) => item.id === "ruqyah-and-protection");

    const playCompleteCollection = () => {
        if (!journey) return;
        setRepeatMode("off");
        playPlaylist(journey.title, journey.chapters);
    };

    const playSelection = (selection: typeof ruqyahSelections[number]) => {
        setRepeatRange(selection.start, selection.end);
        setRepeatMode("range");
        playAyah(selection.surahId, selection.surahName, selection.start - 1);
    };

    return (
        <div className="min-h-screen bg-background font-sans">
            <Header />
            <AppPage width="reading">
                <PageIntro
                    eyebrow="Free for everyone"
                    title="Ruqyah & Quranic protection"
                    description="A calm, ad-free collection of Quran passages commonly recited for personal ruqyah, with precise references and repeat controls."
                />

                <section className="overflow-hidden rounded-[1.75rem] bg-[var(--fj-hero)] p-5 text-[var(--fj-on-dark)] shadow-[0_28px_70px_rgba(3,31,26,0.24)] sm:p-7">
                    <div className="flex items-start gap-4">
                        <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-white/10 bg-white/[0.07] text-[var(--fj-gold)]"><ShieldCheck className="h-6 w-6" /></span>
                        <div>
                            <p className="text-[10px] font-extrabold uppercase tracking-[0.2em] text-[var(--fj-gold)]">Complete listening collection</p>
                            <h2 className="mt-1 font-serif text-2xl font-semibold">Begin with intention and trust</h2>
                            <p className="mt-2 text-sm leading-6 text-white/65">Al-Fatihah, Al-Baqarah, Al-Ikhlas, Al-Falaq and An-Nas play continuously with your chosen reciter.</p>
                        </div>
                    </div>
                    <Button onClick={playCompleteCollection} className="mt-6 h-12 w-full rounded-xl bg-[var(--fj-gold)] font-bold text-[#153b31] hover:bg-[var(--fj-gold-soft)] sm:w-auto">
                        <Play className="mr-2 h-4 w-4 fill-current" /> Start complete collection
                    </Button>
                </section>

                <section className="mt-7">
                    <div className="mb-4">
                        <p className="fj-eyebrow">Focused selections</p>
                        <h2 className="mt-1 font-serif text-2xl font-semibold">Read or repeat a passage</h2>
                        <p className="mt-2 text-sm leading-6 text-muted-foreground">Starting a passage turns on range repeat. You can change repeat, reciter and Arabic + Urdu from the player.</p>
                    </div>
                    <div className="fj-surface overflow-hidden rounded-[1.6rem]">
                        {ruqyahSelections.map((selection) => {
                            const active = currentSurahId === selection.surahId && activeVerseKey === `${selection.surahId}:${selection.start}` && isPlaying;
                            const reference = selection.start === selection.end ? `${selection.start}` : `${selection.start}–${selection.end}`;
                            return (
                                <article key={`${selection.surahId}-${selection.start}`} className="fj-list-row flex flex-col gap-4 p-4 sm:flex-row sm:items-center sm:p-5">
                                    <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-secondary/10 text-secondary"><BookOpenText className="h-5 w-5" /></span>
                                    <div className="min-w-0 flex-1">
                                        <h3 className="font-serif text-lg font-semibold">{selection.surahName} · {reference}</h3>
                                        <p className="mt-1 text-xs leading-5 text-muted-foreground">{selection.purpose}</p>
                                    </div>
                                    <div className="flex gap-2">
                                        <Button asChild variant="outline" size="sm" className="rounded-full">
                                            <Link href={`${getCanonicalSurahPath(selection.surahId)}#ayah-${selection.surahId}-${selection.start}`}>Read <ArrowRight className="ml-1.5 h-3.5 w-3.5" /></Link>
                                        </Button>
                                        <Button size="sm" className="rounded-full" onClick={() => active ? pauseAudio() : playSelection(selection)}>
                                            {active ? <Pause className="mr-1.5 h-3.5 w-3.5" /> : <Play className="mr-1.5 h-3.5 w-3.5" />}
                                            {active ? "Pause" : "Repeat"}
                                        </Button>
                                    </div>
                                </article>
                            );
                        })}
                    </div>
                </section>

                <aside className="mt-7 flex items-start gap-3 rounded-[1.5rem] border border-secondary/20 bg-secondary/[0.07] p-5">
                    <HeartHandshake className="mt-0.5 h-5 w-5 shrink-0 text-secondary" />
                    <div>
                        <h2 className="font-serif text-lg font-semibold">Spiritual support, not a medical claim</h2>
                        <p className="mt-1 text-sm leading-6 text-muted-foreground">Ruqyah is an act of worship and supplication. It does not replace qualified medical or mental-health care. For personal religious questions, consult a trusted scholar.</p>
                    </div>
                </aside>
            </AppPage>
            <Footer />
        </div>
    );
}
