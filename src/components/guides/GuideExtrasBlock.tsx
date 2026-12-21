import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { SourceRefs } from "@/components/common/SourceRefs";
import { guideCards, guideExtras, type GuideExtras } from "@/lib/data/guides";
import { GuideReadButton } from "./GuideReadButton";

/** Common mistakes, differences between schools, questions, sources and next guides. */
export function GuideExtrasBlock({ slug, extras = guideExtras[slug] }: { slug: string; extras?: GuideExtras }) {
    if (!extras) return null;
    const related = extras.related.flatMap((s) => guideCards.find((g) => g.slug === s) ?? []);
    return (
        <div className="mx-auto mt-14 w-full max-w-3xl space-y-12 px-4 md:px-0">
            <section>
                <h2 className="mb-4 font-serif text-2xl font-bold text-primary">Common mistakes</h2>
                <ul className="list-disc space-y-2 pl-5 leading-relaxed text-foreground/85">{extras.mistakes.map((m) => <li key={m}>{m}</li>)}</ul>
            </section>

            {extras.differences && (
                <section className="rounded-2xl border border-secondary/40 bg-secondary/10 p-6">
                    <h2 className="mb-3 font-serif text-2xl font-bold text-primary">Where the schools differ</h2>
                    <ul className="list-disc space-y-2 pl-5 leading-relaxed text-foreground/85">{extras.differences.map((d) => <li key={d}>{d}</li>)}</ul>
                </section>
            )}

            <section>
                <h2 className="mb-4 font-serif text-2xl font-bold text-primary">Questions</h2>
                <div className="divide-y divide-border border-y border-border">
                    {extras.faqs.map((faq) => (
                        <details key={faq.q} className="group py-4">
                            <summary className="cursor-pointer text-lg font-semibold text-foreground marker:text-primary">{faq.q}</summary>
                            <p className="mt-3 leading-relaxed text-muted-foreground">{faq.a}</p>
                        </details>
                    ))}
                </div>
            </section>

            <section>
                <h2 className="mb-2 font-serif text-2xl font-bold text-primary">Sources</h2>
                <p className="mb-4 text-sm text-muted-foreground">Tap a source to read it in full. For a ruling about your own situation, ask a scholar you trust.</p>
                <SourceRefs refs={extras.refs} />
            </section>

            <div className="flex flex-wrap items-center gap-4 border-t border-border pt-8">
                <GuideReadButton slug={slug} />
                {related.map((g) => (
                    <Link key={g.slug} href={`/guides/${g.slug}`} className="inline-flex min-h-11 items-center gap-1 font-semibold text-primary underline-offset-4 hover:underline">
                        {g.title} <ArrowRight className="h-4 w-4" />
                    </Link>
                ))}
            </div>
        </div>
    );
}
