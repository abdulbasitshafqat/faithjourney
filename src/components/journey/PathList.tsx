"use client";

import Link from "next/link";
import { learningPaths } from "@/lib/data/paths";
import { useJourney } from "@/lib/journey/store";

export function PathList() {
    const { lessons } = useJourney();
    return (
        <ul className="grid gap-4 md:grid-cols-3">
            {learningPaths.map((path) => {
                const done = path.lessons.filter((l) => lessons[`${path.slug}/${l.slug}`]).length;
                return (
                    <li key={path.slug}>
                        <Link href={`/learn#${path.slug}`} className="flex h-full flex-col rounded-2xl border border-border bg-card p-6 transition-colors hover:border-primary/50">
                            <span className="font-serif text-xl font-bold text-foreground">{path.title}</span>
                            <span className="mt-2 flex-1 leading-relaxed text-muted-foreground">{path.description}</span>
                            <span className="mt-5 block h-2 overflow-hidden rounded-full bg-muted"><span className="block h-full rounded-full bg-secondary" style={{ width: `${(done / path.lessons.length) * 100}%` }} /></span>
                            <span className="mt-2 text-sm font-semibold text-muted-foreground">{done} of {path.lessons.length} lessons</span>
                        </Link>
                    </li>
                );
            })}
        </ul>
    );
}
