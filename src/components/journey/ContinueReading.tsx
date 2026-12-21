"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { getCanonicalSurahPath, surahNames } from "@/lib/data/surah-names";
import { useJourneyProgress } from "@/hooks/useJourneyProgress";

export function ContinueReading() {
    const { reading } = useJourneyProgress();
    const surah = reading?.surahId ?? 1;
    const href = reading ? `${getCanonicalSurahPath(surah)}#ayah-${surah}-${reading.ayahId}` : getCanonicalSurahPath(1);
    return (
        <Link href={href} className="fj-surface flex min-h-20 items-center justify-between gap-4 rounded-[1.5rem] p-5 transition hover:border-secondary/40">
            <span>
                <span className="fj-eyebrow block">{reading ? "Continue reading" : "Start reading"}</span>
                <span className="mt-1 block font-serif text-xl font-semibold text-foreground">{surahNames[surah - 1]}{reading && `, ayah ${reading.ayahId}`}</span>
            </span>
            <ArrowRight className="h-5 w-5 shrink-0 text-secondary" />
        </Link>
    );
}
