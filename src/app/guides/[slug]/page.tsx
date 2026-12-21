import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { PageShell, PageTitle } from "@/components/common/PageShell";
import { SourceRefs } from "@/components/common/SourceRefs";
import { GuideExtrasBlock } from "@/components/guides/GuideExtrasBlock";
import { guides } from "@/lib/data/guides";

interface PageProps { params: Promise<{ slug: string }> }

export const dynamicParams = false;

export function generateStaticParams() {
    return guides.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
    const { slug } = await params;
    const guide = guides.find((g) => g.slug === slug);
    return guide ? { title: { absolute: `${guide.title} | Faith Journey` }, description: guide.description, alternates: { canonical: `/guides/${slug}` } } : {};
}

export default async function GuidePage({ params }: PageProps) {
    const { slug } = await params;
    const guide = guides.find((g) => g.slug === slug);
    if (!guide) notFound();

    return (
        <PageShell>
            <article className="mx-auto max-w-3xl">
                <Link href="/guides" className="mb-6 inline-flex min-h-11 items-center gap-2 font-semibold text-primary"><ArrowLeft className="h-4 w-4" /> All guides</Link>
                <PageTitle title={guide.title}>{guide.description}</PageTitle>

                <section className="mb-12 rounded-2xl bg-primary p-6 text-primary-foreground">
                    <h2 className="mb-3 font-serif text-xl font-bold">In short</h2>
                    <ul className="list-disc space-y-2 pl-5 leading-relaxed">{guide.summary.map((s) => <li key={s}>{s}</li>)}</ul>
                </section>

                {guide.sections.map((section) => (
                    <section key={section.title} className="mb-12">
                        <h2 className="mb-4 font-serif text-3xl font-bold text-primary">{section.title}</h2>
                        {section.intro && <p className="mb-5 text-lg leading-relaxed text-muted-foreground">{section.intro}</p>}
                        {section.points && <ul className="mb-5 list-disc space-y-2 pl-5 text-lg leading-relaxed text-foreground/85">{section.points.map((p) => <li key={p}>{p}</li>)}</ul>}
                        {section.steps && (
                            <ol className="space-y-7">
                                {section.steps.map((step, i) => (
                                    <li key={step.title} className="grid grid-cols-[2.5rem_1fr] gap-4">
                                        <span aria-hidden className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10 font-bold text-primary">{i + 1}</span>
                                        <div className="min-w-0 space-y-3">
                                            <h3 className="pt-1 text-xl font-bold text-foreground">{step.title}</h3>
                                            <p className="text-lg leading-relaxed text-foreground/80">{step.text}</p>
                                            {step.arabic && (
                                                <div className="space-y-4 rounded-2xl border border-primary/15 bg-card p-5">
                                                    <p lang="ar" dir="rtl" className="font-arabic text-3xl leading-[2.1] text-primary">{step.arabic}</p>
                                                    <p className="italic leading-relaxed text-foreground/85">{step.transliteration}</p>
                                                    <p className="leading-relaxed text-muted-foreground">{step.meaning}</p>
                                                </div>
                                            )}
                                            <SourceRefs refs={step.refs} />
                                        </div>
                                    </li>
                                ))}
                            </ol>
                        )}
                        <SourceRefs refs={section.refs} className="mt-5" />
                    </section>
                ))}
            </article>
            <GuideExtrasBlock slug={guide.slug} extras={guide} />
        </PageShell>
    );
}
