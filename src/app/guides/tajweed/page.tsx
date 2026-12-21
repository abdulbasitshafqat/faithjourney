"use client";

import Link from "next/link";
import { ArrowLeft, ArrowRight, Ear, Mic2, Palette, ShieldCheck, Waves } from "lucide-react";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { AppPage, PageIntro } from "@/components/layout/AppPage";
import { Button } from "@/components/ui/button";
import { TajweedLegend } from "@/components/quran/TajweedText";

const rules = [
    { title: "Madd · elongation", color: "#537fff", body: "A vowel is lengthened for the count required by its type. Begin by distinguishing the common two-count madd, then learn longer forms with a teacher." },
    { title: "Ghunnah · nasal resonance", color: "#e56a00", body: "A controlled nasal sound associated with noon and meem in specific conditions. Listen for its duration rather than forcing volume." },
    { title: "Ikhfa · concealment", color: "#9400a8", body: "The noon sakinah or tanween is pronounced between clarity and assimilation before its ikhfa letters, with ghunnah." },
    { title: "Idgham · assimilation", color: "#169777", body: "One sound merges into the next in defined letter combinations. Some forms include ghunnah and some do not." },
    { title: "Qalqalah · echo", color: "#dd0008", body: "A light rebound on the letters ق ط ب ج د when they carry sukoon. It should be clear without adding a full vowel." },
    { title: "Silent signs", color: "#8b8b8b", body: "Grey marks identify letters or signs not sounded in the connected recitation, including hamzat al-wasl and lam shamsiyyah contexts." },
];

export default function TajweedGuidePage() {
    return (
        <div className="min-h-screen bg-background font-sans">
            <Header />
            <AppPage width="reading">
                <Link href="/guides" className="mb-5 inline-flex min-h-11 items-center gap-2 rounded-full px-3 text-sm font-bold text-muted-foreground hover:bg-muted"><ArrowLeft className="h-4 w-4" /> All guides</Link>
                <PageIntro eyebrow="Quran learning" title="Tajweed foundations" description="A gentle introduction to the signs you will see in Faith Journey’s colour Tajweed reader—and a safe way to practise with your ears, eyes and a qualified teacher." />

                <section className="overflow-hidden rounded-[1.75rem] bg-[var(--fj-hero)] p-6 text-white sm:p-8">
                    <Palette className="h-8 w-8 text-[var(--fj-gold)]" />
                    <h2 className="mt-5 font-serif text-3xl font-semibold">Colour supports learning; listening shapes recitation.</h2>
                    <p className="mt-3 max-w-2xl text-sm leading-7 text-white/68">The colours call attention to common rules, but they cannot show every detail of articulation or correct a sound. Use them alongside careful listening and direct feedback.</p>
                    <div className="mt-6 rounded-2xl border border-white/10 bg-white/[0.06] p-4"><TajweedLegend /></div>
                </section>

                <section className="mt-7 grid gap-4 sm:grid-cols-2">
                    {rules.map((rule) => (
                        <article key={rule.title} className="fj-surface rounded-[1.4rem] p-5">
                            <span className="block h-1.5 w-12 rounded-full" style={{ backgroundColor: rule.color }} />
                            <h2 className="mt-4 font-serif text-xl font-semibold">{rule.title}</h2>
                            <p className="mt-2 text-sm leading-7 text-muted-foreground">{rule.body}</p>
                        </article>
                    ))}
                </section>

                <section className="mt-8 fj-surface rounded-[1.6rem] p-5 sm:p-7">
                    <p className="fj-eyebrow">A wholesome practice loop</p>
                    <h2 className="mt-2 font-serif text-2xl font-semibold">Listen · notice · repeat · verify</h2>
                    <div className="mt-6 grid gap-4 sm:grid-cols-3">
                        <PracticeStep icon={Ear} number="01" title="Listen first" text="Choose Al-Husary for a measured, teaching-friendly reference. Hear one ayah without reading." />
                        <PracticeStep icon={Waves} number="02" title="Follow the signs" text="Turn on colour Tajweed, replay the ayah and notice where the sound changes." />
                        <PracticeStep icon={Mic2} number="03" title="Recite and verify" text="Repeat slowly, then ask a qualified teacher to correct articulation and timing." />
                    </div>
                    <Button asChild className="mt-6 min-h-12 rounded-xl"><Link href="/quran/1-al-fatihah">Practise with Al-Fatihah <ArrowRight className="ml-2 h-4 w-4" /></Link></Button>
                </section>

                <section className="mt-6 flex gap-3 rounded-2xl border border-amber-500/25 bg-amber-500/8 p-4 text-sm leading-6 text-foreground/75">
                    <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-amber-600 dark:text-amber-300" />
                    <p>Faith Journey’s Tajweed colours are a reading aid based on the Al Quran Cloud Tajweed edition. They are not a pronunciation assessment or a substitute for an experienced teacher.</p>
                </section>

                <p className="mt-6 text-xs leading-6 text-muted-foreground">Technical colour reference: <a className="font-bold text-secondary underline underline-offset-4" href="https://alquran.cloud/tajweed-guide" target="_blank" rel="noreferrer">Al Quran Cloud Tajweed Guide</a>.</p>
            </AppPage>
            <Footer />
        </div>
    );
}

function PracticeStep({ icon: Icon, number, title, text }: { icon: typeof Ear; number: string; title: string; text: string }) {
    return <div className="rounded-2xl bg-muted/35 p-4"><div className="flex items-center justify-between"><Icon className="h-5 w-5 text-secondary" /><span className="text-[10px] font-bold text-muted-foreground">{number}</span></div><h3 className="mt-5 font-serif text-lg font-semibold">{title}</h3><p className="mt-2 text-xs leading-6 text-muted-foreground">{text}</p></div>;
}
