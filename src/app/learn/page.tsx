"use client";

import Link from "next/link";
import { CheckCircle2 } from "lucide-react";
import { PageShell, PageTitle } from "@/components/common/PageShell";
import { learningPaths } from "@/lib/data/paths";
import { useJourney } from "@/lib/journey/store";

export default function LearnPage() {
    const { lessons } = useJourney();
    return (
        <PageShell>
            <div className="mx-auto max-w-4xl">
                <PageTitle title="Learning Paths">Each lesson is two or three minutes: one verse, one idea, one small action and a quiz. Nothing is locked, so begin wherever you like.</PageTitle>
                <div className="space-y-16">
                    {learningPaths.map((path) => {
                        const done = path.lessons.filter((l) => lessons[`${path.slug}/${l.slug}`]).length;
                        return (
                            <section key={path.slug} id={path.slug} className="scroll-mt-24">
                                <div className="flex flex-wrap items-baseline justify-between gap-2"><h2 className="font-serif text-3xl font-bold text-primary">{path.title}</h2><p className="text-sm font-semibold text-muted-foreground">{done} of {path.lessons.length} done</p></div>
                                <p className="mt-2 text-muted-foreground">{path.description}</p>
                                <ol className="mt-5 divide-y divide-border border-y border-border">
                                    {path.lessons.map((lesson, i) => {
                                        const result = lessons[`${path.slug}/${lesson.slug}`];
                                        return (
                                            <li key={lesson.slug}>
                                                <Link href={`/learn/${path.slug}/${lesson.slug}`} className="flex min-h-16 items-center gap-4 px-1 py-4 hover:bg-primary/5">
                                                    {result ? <CheckCircle2 aria-label="Done" className="h-8 w-8 shrink-0 text-primary" /> : <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary/10 text-sm font-bold text-primary">{i + 1}</span>}
                                                    <span className="flex-1 text-lg font-semibold text-foreground">{lesson.title}</span>
                                                    <span className="shrink-0 text-sm text-muted-foreground">{result ? `Quiz ${result.score}/${result.total}` : `${lesson.minutes} min`}</span>
                                                </Link>
                                            </li>
                                        );
                                    })}
                                </ol>
                            </section>
                        );
                    })}
                </div>
            </div>
        </PageShell>
    );
}
