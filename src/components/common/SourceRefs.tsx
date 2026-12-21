import Link from "next/link";
import refIndex from "@/lib/data/ref-index.json";
import { getCanonicalSurahPath } from "@/lib/data/surah-names";
import { cn } from "@/lib/utils";

const LABELS: [string, string][] = [["Bukhari ", "Sahih al-Bukhari "], ["Muslim ", "Sahih Muslim "], ["Abu Dawud ", "Sunan Abi Dawud "]];

export function refHref(ref: string): string | null {
    const quran = ref.match(/^Quran (\d+):(\d+)/);
    if (quran) return `${getCanonicalSurahPath(Number(quran[1]))}#ayah-${quran[1]}-${quran[2]}`;
    return (refIndex as Record<string, string>)[ref] ?? null;
}

export function refLabel(ref: string): string {
    const match = LABELS.find(([short]) => ref.startsWith(short));
    return match ? ref.replace(match[0], match[1]) : ref;
}

/** Each source opens the actual verse or hadith inside the app. */
export function SourceRefs({ refs, className }: { refs?: string[]; className?: string }) {
    if (!refs?.length) return null;
    return (
        <ul className={cn("flex flex-wrap gap-2", className)} aria-label="Sources">
            {refs.map((ref) => {
                const href = refHref(ref);
                const style = "inline-flex min-h-8 items-center rounded-full border border-primary/20 bg-primary/5 px-3 text-xs font-semibold text-primary";
                return (
                    <li key={ref}>
                        {href ? <Link href={href} className={cn(style, "transition-colors hover:bg-primary/15")}>{refLabel(ref)}</Link> : <span className={style}>{refLabel(ref)}</span>}
                    </li>
                );
            })}
        </ul>
    );
}
