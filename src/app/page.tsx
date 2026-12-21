import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { Button } from "@/components/ui/button";
import { FeatureGrid } from "@/components/home/FeatureGrid";
import { NextPrayer } from "@/components/home/NextPrayer";
import { UpcomingDates } from "@/components/home/UpcomingDates";
import { ContinueReading } from "@/components/journey/ContinueReading";
import { DayPlan } from "@/components/journey/DayPlan";
import { PathList } from "@/components/journey/PathList";
import { PrayerTracker } from "@/components/journey/PrayerTracker";
import { StreakWeek } from "@/components/journey/StreakWeek";
import { VerseCard } from "@/components/journey/VerseCard";
import { guideCards } from "@/lib/data/guides";
import { ClientOnly } from "@/components/common/ClientOnly";

const FEATURED_GUIDES = ["salah", "wudu", "fasting", "sujud-as-sahw", "travel-prayer", "istikhara"];

const FAQS = [
    { q: "Is Faith Journey free?", a: "Yes. There are no ads, no subscriptions and no trial that turns into a charge. If you want to help, there is a support page." },
    { q: "Do I need an account?", a: "No. Reading, lessons, streaks, the prayer tracker and the journal all work without one. Signing in lets you bookmark hadith and duas." },
    { q: "How accurate are the prayer times?", a: "They come from the AlAdhan service for your city or GPS position. You can choose the calculation method and the Asr school. If your mosque publishes its own timetable, follow that." },
    { q: "Where do the hadith come from?", a: "From Sahih al-Bukhari, Sahih Muslim and Sunan Abi Dawud. Each hadith shows its number. Abu Dawud also shows gradings, because not every hadith in it is authentic." },
    { q: "Does it work offline?", a: "Lessons, guides, the journal and the tasbih do once the app has loaded. Surahs you have opened and this month's prayer times are saved too. Audio needs a connection." },
];

export default function Home() {
    const featured = FEATURED_GUIDES.flatMap((slug) => guideCards.find((g) => g.slug === slug) ?? []);

    return (
        <div className="flex min-h-screen flex-col bg-background font-sans">
            <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify({ "@context": "https://schema.org", "@type": "FAQPage", mainEntity: FAQS.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })) }) }} />
            <Header />
            <main className="container mx-auto max-w-6xl flex-grow space-y-20 px-4 pb-20 pt-24 md:pt-28">
                <div className="grid items-center gap-8 lg:grid-cols-[1.1fr_1fr] lg:gap-14">
                    <div>
                        <h1 className="font-serif text-4xl font-bold leading-[1.1] text-primary sm:text-5xl md:text-6xl">Five quiet minutes with your faith, every day.</h1>
                        <p className="mt-5 max-w-xl text-lg leading-relaxed text-muted-foreground">Quran, prayer times, hadith and short lessons in one calm place. Free, without ads, and no account needed.</p>
                        <div className="mt-7 flex flex-wrap gap-3">
                            <Button asChild className="h-12 rounded-xl px-6 text-base"><Link href="/journey">Start today&apos;s plan</Link></Button>
                            <Button asChild variant="outline" className="h-12 rounded-xl px-6 text-base"><Link href="/quran">Read the Quran</Link></Button>
                        </div>
                    </div>
                    <NextPrayer />
                </div>

                <section aria-labelledby="today" className="grid gap-8 lg:grid-cols-[1.3fr_1fr] lg:gap-14">
                    <div>
                        <h2 id="today" className="mb-2 font-serif text-3xl font-bold text-primary">Today</h2>
                        <div className="min-h-72"><ClientOnly><DayPlan /></ClientOnly></div>
                    </div>
                    <div className="min-h-96 space-y-8">
                        <ClientOnly><StreakWeek /><PrayerTracker /><ContinueReading /></ClientOnly>
                    </div>
                </section>

                <section aria-labelledby="verse-title" className="rounded-3xl border border-border bg-card p-6 md:p-12">
                    <h2 id="verse-title" className="mb-6 font-serif text-3xl font-bold text-primary">Verse of the day</h2>
                    <div className="min-h-64"><ClientOnly><VerseCard /></ClientOnly></div>
                </section>

                <section aria-labelledby="paths">
                    <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
                        <div><h2 id="paths" className="font-serif text-3xl font-bold text-primary">Learn in two minutes</h2><p className="mt-2 text-muted-foreground">Short lessons with a quiz. Open any lesson, in any order.</p></div>
                        <Link href="/learn" className="inline-flex min-h-11 items-center gap-1 font-semibold text-primary">All lessons <ArrowRight className="h-4 w-4" /></Link>
                    </div>
                    <PathList />
                </section>

                <section aria-labelledby="everything">
                    <h2 id="everything" className="mb-6 font-serif text-3xl font-bold text-primary">Everything in the app</h2>
                    <FeatureGrid />
                </section>

                <div className="grid gap-14 lg:grid-cols-2">
                    <section aria-labelledby="guides">
                        <h2 id="guides" className="mb-4 font-serif text-3xl font-bold text-primary">Guides people need most</h2>
                        <ul className="divide-y divide-border border-y border-border">
                            {featured.map((g) => (
                                <li key={g.slug}><Link href={`/guides/${g.slug}`} className="flex min-h-16 items-center justify-between gap-4 py-4 hover:bg-primary/5"><span className="text-lg font-semibold text-foreground">{g.title}</span><span className="shrink-0 text-sm text-muted-foreground">{g.minutes} min</span></Link></li>
                            ))}
                        </ul>
                        <Link href="/guides" className="mt-3 inline-flex min-h-11 items-center gap-1 font-semibold text-primary">All {guideCards.length} guides <ArrowRight className="h-4 w-4" /></Link>
                    </section>
                    <section aria-labelledby="dates">
                        <h2 id="dates" className="mb-4 font-serif text-3xl font-bold text-primary">Coming up</h2>
                        <UpcomingDates />
                    </section>
                </div>

                <section aria-labelledby="faq" className="max-w-3xl">
                    <h2 id="faq" className="mb-4 font-serif text-3xl font-bold text-primary">Questions</h2>
                    <div className="divide-y divide-border border-y border-border">
                        {FAQS.map((f) => (
                            <details key={f.q} className="py-4"><summary className="cursor-pointer text-lg font-semibold text-foreground marker:text-primary">{f.q}</summary><p className="mt-3 leading-relaxed text-muted-foreground">{f.a}</p></details>
                        ))}
                    </div>
                    <p className="mt-6 text-muted-foreground">Have an Android phone? <Link href="/beta" className="font-semibold text-primary underline underline-offset-4">Help test the app before it launches.</Link></p>
                </section>
            </main>
            <Footer />
        </div>
    );
}
