"use client";

import Link from "next/link";
import { useState } from "react";
import { CheckCircle2, Search } from "lucide-react";
import { PageShell, PageTitle } from "@/components/common/PageShell";
import { Input } from "@/components/ui/input";
import { guideCards, type GuideCategory } from "@/lib/data/guides";
import { useJourney } from "@/lib/journey/store";

const ORDER: GuideCategory[] = ["Prayer", "Purification", "Special prayers", "Fasting & charity", "Pilgrimage", "Life events"];

export default function GuidesIndex() {
    const { guides: read } = useJourney();
    const [query, setQuery] = useState("");
    const q = query.trim().toLowerCase();
    const matches = guideCards.filter((g) => !q || `${g.title} ${g.description} ${g.category}`.toLowerCase().includes(q));
    const done = guideCards.filter((g) => read[g.slug]).length;

    return (
        <PageShell>
            <div className="mx-auto max-w-5xl">
                <PageTitle title="Islamic Guides">Short, practical guides with sources you can open and check. Where the schools differ, we say so.</PageTitle>
                <div className="mb-12 flex flex-col gap-4 sm:flex-row sm:items-center">
                    <div className="relative w-full max-w-md">
                        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                        <Input type="search" aria-label="Search guides" placeholder="Search guides, for example travel" value={query} onChange={(e) => setQuery(e.target.value)} className="h-12 pl-10" />
                    </div>
                    <p className="text-sm font-semibold text-muted-foreground">{done} of {guideCards.length} read</p>
                </div>

                {matches.length === 0 && <p className="py-12 text-lg text-muted-foreground">No guide matches &ldquo;{query}&rdquo;. Try a shorter word, such as wudu or eid.</p>}
                {ORDER.map((category) => {
                    const items = matches.filter((g) => g.category === category);
                    if (!items.length) return null;
                    return (
                        <section key={category} className="mb-12">
                            <h2 className="mb-4 font-serif text-2xl font-bold text-primary">{category}</h2>
                            <ul className="grid gap-4 md:grid-cols-2">
                                {items.map((g) => (
                                    <li key={g.slug}>
                                        <Link href={`/guides/${g.slug}`} className="flex h-full flex-col rounded-2xl border border-border bg-card p-6 transition-colors hover:border-primary/50 hover:bg-primary/5">
                                            <span className="flex items-start justify-between gap-3">
                                                <span className="font-serif text-xl font-bold text-foreground">{g.title}</span>
                                                {read[g.slug] && <CheckCircle2 aria-label="Read" className="h-5 w-5 shrink-0 text-primary" />}
                                            </span>
                                            <span className="mt-2 flex-1 leading-relaxed text-muted-foreground">{g.description}</span>
                                            <span className="mt-4 text-sm font-semibold text-primary">{g.minutes} min read</span>
                                        </Link>
                                    </li>
                                ))}
                            </ul>
                        </section>
                    );
                })}
            </div>
        </PageShell>
    );
}
