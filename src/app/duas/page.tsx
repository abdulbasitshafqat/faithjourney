"use client";

import Link from "next/link";
import { ArrowRight, BookOpenText, Heart, MoonStar, Shield, Sparkles, Sun } from "lucide-react";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { AppPage, PageIntro } from "@/components/layout/AppPage";
import { duaCategories } from "@/lib/data/duas";

function categoryIcon(key: string) {
    if (key.includes("morning") || key.includes("waking")) return Sun;
    if (key.includes("evening") || key.includes("night") || key.includes("sleep")) return MoonStar;
    if (key.includes("healing") || key.includes("mercy") || key.includes("accepted")) return Heart;
    if (key.includes("protection") || key.includes("enemy") || key.includes("evil")) return Shield;
    if (key.includes("allah") || key.includes("praise") || key.includes("tranquility")) return Sparkles;
    return BookOpenText;
}

export default function DuasLandingPage() {
    return (
        <div className="min-h-screen bg-background font-sans">
            <Header />
            <AppPage width="content">
                <PageIntro eyebrow="Hisn al-Muslim" title="Duas & Azkar" description="Authentic supplications for the moments that shape a day—from waking and prayer to travel, healing, protection and rest." />

                <div className="fj-surface overflow-hidden rounded-[1.75rem] md:grid md:grid-cols-2">
                    {Object.entries(duaCategories).map(([key, label]) => {
                        const Icon = categoryIcon(key);
                        const [english, urdu] = label.split(" (");
                        return (
                            <Link href={`/duas/${key}`} key={key} className="fj-list-row group flex min-h-[5.75rem] items-center gap-4 px-4 py-4 transition hover:bg-secondary/[0.07] md:border-r md:px-5">
                                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-secondary/20 bg-secondary/8 text-secondary">
                                    <Icon className="h-5 w-5" strokeWidth={1.8} />
                                </span>
                                <span className="min-w-0 flex-1">
                                    <span className="block font-serif text-lg font-semibold leading-tight text-foreground">{english}</span>
                                    {urdu && <span lang="ur" dir="rtl" className="mt-1 block truncate font-urdu text-sm text-muted-foreground">{urdu.replace(")", "")}</span>}
                                </span>
                                <ArrowRight className="h-4 w-4 shrink-0 text-secondary transition-transform group-hover:translate-x-1" />
                            </Link>
                        );
                    })}
                </div>
            </AppPage>
            <Footer />
        </div>
    );
}
