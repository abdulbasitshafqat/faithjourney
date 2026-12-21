"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight, BookOpenText, StickyNote } from "lucide-react";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { AppPage, PageIntro } from "@/components/layout/AppPage";
import { getCanonicalSurahPath } from "@/lib/data/surah-names";
import { getSurahName } from "@/lib/quran-progress";
import { QURAN_NOTES_EVENT, readQuranNotes, type QuranNotes } from "@/lib/quran-notes";

export default function QuranNotesPage() {
    const [notes, setNotes] = useState<QuranNotes>({});

    useEffect(() => {
        const refresh = () => setNotes(readQuranNotes());
        const timer = window.setTimeout(refresh, 0);
        window.addEventListener(QURAN_NOTES_EVENT, refresh);
        window.addEventListener("storage", refresh);
        return () => {
            window.clearTimeout(timer);
            window.removeEventListener(QURAN_NOTES_EVENT, refresh);
            window.removeEventListener("storage", refresh);
        };
    }, []);

    const entries = useMemo(() => Object.entries(notes).sort(([left], [right]) => {
        const [leftSurah, leftAyah] = left.split(":").map(Number);
        const [rightSurah, rightAyah] = right.split(":").map(Number);
        return leftSurah - rightSurah || leftAyah - rightAyah;
    }), [notes]);

    return (
        <div className="min-h-screen bg-background font-sans">
            <Header />
            <AppPage width="reading">
                <PageIntro eyebrow="Private on this device" title="Quran reflections" description="Return to the thoughts, questions and reminders you saved beside an ayah. Nothing here is shared or synchronized." />

                {entries.length ? (
                    <div className="fj-surface overflow-hidden rounded-[1.65rem]">
                        {entries.map(([verseKey, note]) => {
                            const [surahId, ayahId] = verseKey.split(":").map(Number);
                            return (
                                <Link key={verseKey} href={`${getCanonicalSurahPath(surahId)}#ayah-${surahId}-${ayahId}`} className="fj-list-row group flex min-h-28 gap-4 px-4 py-5 transition hover:bg-secondary/[0.06] sm:px-6">
                                    <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-secondary/10 text-secondary"><StickyNote className="h-5 w-5" /></span>
                                    <span className="min-w-0 flex-1">
                                        <span className="block text-xs font-bold uppercase tracking-[0.13em] text-secondary">{getSurahName(surahId)} · Ayah {ayahId}</span>
                                        <span className="mt-2 block whitespace-pre-wrap text-sm leading-6 text-foreground/80">{note}</span>
                                    </span>
                                    <ArrowRight className="mt-1 h-4 w-4 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-1 group-hover:text-secondary" />
                                </Link>
                            );
                        })}
                    </div>
                ) : (
                    <section className="fj-surface rounded-[1.75rem] p-8 text-center sm:p-12">
                        <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-secondary/10 text-secondary"><BookOpenText className="h-6 w-6" /></span>
                        <h2 className="mt-5 font-serif text-2xl font-semibold">Your reflection space is empty</h2>
                        <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-muted-foreground">Open any ayah and choose “Add private note.” Your reflections will gather here.</p>
                        <Link href="/quran" className="mt-6 inline-flex min-h-11 items-center gap-2 rounded-full bg-primary px-5 text-sm font-bold text-primary-foreground">Open Quran <ArrowRight className="h-4 w-4" /></Link>
                    </section>
                )}
            </AppPage>
            <Footer />
        </div>
    );
}
