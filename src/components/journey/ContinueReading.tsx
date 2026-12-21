"use client";

import { useEffect } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { getCanonicalSurahPath, surahNames } from "@/lib/data/surah-names";
import { supabase } from "@/lib/supabase";
import { adoptAccountReading, useJourney } from "@/lib/journey/store";

export function ContinueReading() {
    const { lastRead } = useJourney();

    // A signed-in reader who last read on another device continues from there.
    useEffect(() => {
        supabase.auth.getSession().then(async ({ data: { session } }) => {
            if (!session) return;
            const { data } = await supabase.from("user_progress").select("last_surah_id,last_ayah_id,updated_at").eq("user_id", session.user.id).maybeSingle();
            if (data) adoptAccountReading({ surah: data.last_surah_id, ayah: data.last_ayah_id, at: new Date(data.updated_at).toISOString() });
        }).catch(() => undefined);
    }, []);

    const surah = lastRead?.surah ?? 1;
    const href = lastRead ? `${getCanonicalSurahPath(surah)}#ayah-${surah}-${lastRead.ayah}` : getCanonicalSurahPath(1);
    return (
        <Link href={href} className="flex min-h-20 items-center justify-between gap-4 rounded-2xl border border-border bg-card p-5 transition-colors hover:border-primary/50">
            <span>
                <span className="block text-sm text-muted-foreground">{lastRead ? "Continue reading" : "Start reading"}</span>
                <span className="block font-serif text-xl font-bold text-foreground">{surahNames[surah - 1]}{lastRead && `, ayah ${lastRead.ayah}`}</span>
            </span>
            <ArrowRight className="h-5 w-5 shrink-0 text-primary" />
        </Link>
    );
}
