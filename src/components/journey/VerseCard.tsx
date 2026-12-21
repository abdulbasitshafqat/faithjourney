"use client";

import Link from "next/link";
import { useState } from "react";
import { Check, Share2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { verseOfTheDay } from "@/lib/daily";
import { getCanonicalSurahPath } from "@/lib/data/surah-names";
import { addJournalEntry, completeItem } from "@/lib/journey/store";
import { shareText } from "@/lib/share";

export function VerseCard({ reflect = false }: { reflect?: boolean }) {
    const verse = verseOfTheDay();
    const [text, setText] = useState("");
    const [saved, setSaved] = useState(false);
    const reference = `Quran ${verse.key}`;

    return (
        <div id="verse" className="scroll-mt-24">
            <p lang="ar" dir="rtl" className="font-arabic text-3xl leading-[2.1] text-primary md:text-4xl md:leading-[2.1]">{verse.arabic}</p>
            <p className="mt-6 max-w-prose text-xl leading-relaxed text-foreground">{verse.en}</p>
            {reflect && <p lang="ur" dir="rtl" className="mt-4 font-urdu text-lg leading-[2.4] text-muted-foreground">{verse.ur}</p>}
            <div className="mt-6 flex flex-wrap items-center gap-3">
                <Link href={`${getCanonicalSurahPath(verse.surah)}#ayah-${verse.surah}-${verse.ayah}`} onClick={() => completeItem("verse")} className="inline-flex min-h-11 items-center font-semibold text-primary underline-offset-4 hover:underline">{verse.surahName} {verse.key}</Link>
                <Button type="button" variant="outline" className="min-h-11 gap-2 rounded-xl" onClick={() => void shareText(`${verse.arabic}\n\n${verse.en}\n(${reference})`, "/journey")}><Share2 className="h-4 w-4" /> Share</Button>
            </div>
            {reflect && (
                <form className="mt-8 rounded-2xl bg-muted/60 p-5" onSubmit={(e) => { e.preventDefault(); if (!text.trim()) return; addJournalEntry({ prompt: verse.prompt, text: text.trim(), reference }); completeItem("verse"); setText(""); setSaved(true); }}>
                    <label htmlFor="reflection" className="block text-lg font-semibold text-foreground">{verse.prompt}</label>
                    <Textarea id="reflection" value={text} onChange={(e) => { setText(e.target.value); setSaved(false); }} rows={3} placeholder="Write a line or two" className="mt-3" />
                    <div className="mt-3 flex flex-wrap items-center gap-4">
                        <Button type="submit" disabled={!text.trim()} className="min-h-11 rounded-xl">Save to journal</Button>
                        <p role="status" className="text-sm text-muted-foreground">{saved ? <span className="inline-flex items-center gap-1 font-semibold text-primary"><Check className="h-4 w-4" /> Saved. <Link href="/journal" className="underline">Open journal</Link></span> : "Stays on this device."}</p>
                    </div>
                </form>
            )}
        </div>
    );
}
