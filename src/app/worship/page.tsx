import Link from "next/link";
import {
    ArrowRight,
    BookHeart,
    BookOpenText,
    CalendarDays,
    CalendarCheck2,
    Clock3,
    Compass,
    GraduationCap,
    HandCoins,
    Heart,
    Sparkles,
    ShieldCheck,
} from "lucide-react";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { AppPage, PageIntro } from "@/components/layout/AppPage";

const primaryActions = [
    {
        title: "Prayer times",
        description: "Local salah times, reminders and calculation settings.",
        href: "/prayer-times",
        icon: Clock3,
    },
    {
        title: "Qibla",
        description: "Find the direction of the Kaaba with a clear compass view.",
        href: "/qibla",
        icon: Compass,
    },
    {
        title: "Duas & Azkar",
        description: "Authentic supplications with Arabic, meaning and sources.",
        href: "/duas",
        icon: Heart,
    },
    {
        title: "Tasbih",
        description: "A quiet, distraction-free counter for daily remembrance.",
        href: "/tasbih",
        icon: Sparkles,
    },
    {
        title: "Ruqyah & protection",
        description: "Quranic selections, repeat controls and a complete listening collection.",
        href: "/ruqyah",
        icon: ShieldCheck,
    },
    {
        title: "My Journey",
        description: "A five-minute daily plan, prayer tracker and gentle streak, kept on this device.",
        href: "/journey",
        icon: CalendarCheck2,
    },
];

const learningActions = [
    { title: "Worship guides", description: "Step-by-step salah, wudu, fasting, Hajj and Umrah guidance.", href: "/guides", icon: BookOpenText },
    { title: "Two-minute lessons", description: "Three short paths with a quiz after each lesson.", href: "/learn", icon: GraduationCap },
    { title: "Hadith", description: "Read trusted collections and continue where you stopped.", href: "/hadith", icon: BookHeart },
    { title: "Islamic calendar", description: "Keep important dates and seasons close at hand.", href: "/calendar", icon: CalendarDays },
    { title: "Zakat", description: "Learn the essentials and calculate with care.", href: "/zakat", icon: HandCoins },
];

export default function WorshipPage() {
    return (
        <div className="min-h-screen bg-background font-sans">
            <Header />
            <AppPage width="content">
                <PageIntro
                    eyebrow="Worship"
                    title="Everything you need, without the noise"
                    description="Prayer, direction, remembrance and trusted guidance in one calm place. No ads, no promotions and no account required."
                />

                <section className="grid gap-3 sm:grid-cols-2" aria-label="Daily worship tools">
                    {primaryActions.map(({ title, description, href, icon: Icon }) => (
                        <Link key={href} href={href} className="fj-surface group flex min-h-36 items-start gap-4 rounded-[1.5rem] p-5 transition hover:-translate-y-0.5 hover:border-secondary/45">
                            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-secondary/20 bg-secondary/10 text-secondary">
                                <Icon className="h-6 w-6" strokeWidth={1.8} />
                            </span>
                            <span className="min-w-0 flex-1">
                                <span className="flex items-center justify-between gap-3">
                                    <span className="font-serif text-xl font-semibold text-foreground">{title}</span>
                                    <ArrowRight className="h-4 w-4 shrink-0 text-secondary transition-transform group-hover:translate-x-1" />
                                </span>
                                <span className="mt-2 block text-sm leading-6 text-muted-foreground">{description}</span>
                            </span>
                        </Link>
                    ))}
                </section>

                <section className="mt-9">
                    <div className="mb-4">
                        <p className="fj-eyebrow">Learn with confidence</p>
                        <h2 className="mt-1 font-serif text-2xl font-semibold">Guides and knowledge</h2>
                    </div>
                    <div className="fj-surface overflow-hidden rounded-[1.6rem] sm:grid sm:grid-cols-2">
                        {learningActions.map(({ title, description, href, icon: Icon }) => (
                            <Link key={href} href={href} className="fj-list-row group flex min-h-24 items-center gap-4 px-4 py-4 transition hover:bg-secondary/[0.07] sm:border-r sm:px-5">
                                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-muted text-secondary"><Icon className="h-5 w-5" /></span>
                                <span className="min-w-0 flex-1">
                                    <span className="block text-sm font-bold text-foreground">{title}</span>
                                    <span className="mt-1 block text-xs leading-5 text-muted-foreground">{description}</span>
                                </span>
                                <ArrowRight className="h-4 w-4 shrink-0 text-secondary transition-transform group-hover:translate-x-1" />
                            </Link>
                        ))}
                    </div>
                </section>
            </AppPage>
            <Footer />
        </div>
    );
}
