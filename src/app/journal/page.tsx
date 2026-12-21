"use client";

import Link from "next/link";
import { useState } from "react";
import { Trash2 } from "lucide-react";
import { PageShell, PageTitle } from "@/components/common/PageShell";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { addJournalEntry, deleteJournalEntry, useJourney } from "@/lib/journey/store";

export default function JournalPage() {
    const { journal } = useJourney();
    const [text, setText] = useState("");
    const [confirming, setConfirming] = useState<string | null>(null);

    return (
        <PageShell>
            <div className="mx-auto max-w-2xl">
                <PageTitle title="Journal">A private place for reflections and duas. Entries stay on this device unless you save a backup.</PageTitle>
                <form onSubmit={(e) => { e.preventDefault(); if (!text.trim()) return; addJournalEntry({ prompt: "", text: text.trim() }); setText(""); }}>
                    <label htmlFor="entry" className="mb-2 block font-semibold text-foreground">What is on your heart today?</label>
                    <Textarea id="entry" rows={4} value={text} onChange={(e) => setText(e.target.value)} />
                    <Button type="submit" disabled={!text.trim()} className="mt-3 min-h-11 rounded-xl">Save entry</Button>
                </form>
                <h2 className="mb-2 mt-14 font-serif text-2xl font-bold text-primary">Your entries</h2>
                {journal.length === 0 ? (
                    <p className="py-6 text-lg text-muted-foreground">Nothing here yet. Not sure what to write? <Link href="/journey#verse" className="font-semibold text-primary underline underline-offset-4">Start with today&apos;s verse and question.</Link></p>
                ) : (
                    <ul className="divide-y divide-border">
                        {journal.map((entry) => (
                            <li key={entry.id} className="py-6">
                                <div className="flex items-center justify-between gap-4 text-sm text-muted-foreground">
                                    <span><time dateTime={entry.day}>{new Date(`${entry.day}T12:00`).toLocaleDateString("en", { day: "numeric", month: "long", year: "numeric" })}</time>{entry.reference && `, ${entry.reference}`}</span>
                                    {confirming === entry.id ? (
                                        <span className="flex gap-2"><Button size="sm" variant="destructive" onClick={() => { deleteJournalEntry(entry.id); setConfirming(null); }}>Delete</Button><Button size="sm" variant="outline" onClick={() => setConfirming(null)}>Keep</Button></span>
                                    ) : (
                                        <Button size="icon" variant="ghost" aria-label="Delete this entry" className="h-11 w-11" onClick={() => setConfirming(entry.id)}><Trash2 className="h-4 w-4" /></Button>
                                    )}
                                </div>
                                {entry.prompt && <p className="mt-1 font-semibold text-primary">{entry.prompt}</p>}
                                <p className="mt-2 whitespace-pre-wrap text-lg leading-relaxed text-foreground">{entry.text}</p>
                            </li>
                        ))}
                    </ul>
                )}
            </div>
        </PageShell>
    );
}
