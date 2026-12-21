"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, BellRing, Bookmark, BookOpenText, CalendarCheck2, GraduationCap, Headphones, NotebookPen, ListMusic, LogIn, Pause, Play, Settings2, StickyNote, UserRound } from "lucide-react";
import type { User } from "@supabase/supabase-js";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { AppPage, PageIntro } from "@/components/layout/AppPage";
import { Button } from "@/components/ui/button";
import { StreakWeek } from "@/components/journey/StreakWeek";
import { Skeleton } from "@/components/ui/skeleton";
import { useJourneyProgress } from "@/hooks/useJourneyProgress";
import { useAudioPlayer } from "@/components/providers/AudioPlayerContext";
import { getCanonicalSurahPath } from "@/lib/data/surah-names";
import { getSurahName } from "@/lib/quran-progress";
import { supabase } from "@/lib/supabase";

export default function ProfilePage() {
    const [user, setUser] = useState<User | null>(null);
    const [authLoading, setAuthLoading] = useState(true);
    const { reading, listening, loading: progressLoading } = useJourneyProgress();
    const { currentSurahId, isPlaying, isLoading, resumeListening, togglePlay } = useAudioPlayer();

    useEffect(() => {
        let active = true;
        supabase.auth.getSession().then(({ data }) => {
            if (active) setUser(data.session?.user ?? null);
        }).finally(() => {
            if (active) setAuthLoading(false);
        });
        const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => setUser(session?.user ?? null));
        return () => {
            active = false;
            subscription.unsubscribe();
        };
    }, []);

    const displayName = getDisplayName(user);
    const avatarUrl = getAvatarUrl(user);
    const isListeningNow = Boolean(listening && currentSurahId === listening.surahId && isPlaying);

    const handleListen = () => {
        if (!listening) return;
        if (currentSurahId === listening.surahId) togglePlay();
        else resumeListening(listening);
    };

    return (
        <div className="min-h-screen bg-background font-sans">
            <Header />
            <AppPage width="reading">
                <PageIntro eyebrow="Your journey" title="Profile" description="Your account, reading place and listening place—ready whenever you return." />

                {authLoading ? (
                    <Skeleton className="h-36 rounded-[1.75rem]" />
                ) : user ? (
                    <section className="fj-surface flex items-center gap-4 rounded-[1.75rem] p-5 sm:p-7">
                        <span className="relative flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-full border border-secondary/25 bg-secondary/10 font-serif text-xl font-semibold text-secondary">
                            {avatarUrl ? <span className="absolute inset-0 bg-cover bg-center" style={{ backgroundImage: `url(${JSON.stringify(avatarUrl).slice(1, -1)})` }} /> : displayName.charAt(0).toUpperCase()}
                        </span>
                        <div className="min-w-0">
                            <p className="fj-eyebrow">Assalamu alaikum</p>
                            <h2 className="mt-1 truncate font-serif text-2xl font-semibold">{displayName}</h2>
                            <p className="mt-1 truncate text-xs text-muted-foreground">{user.email}</p>
                        </div>
                    </section>
                ) : (
                    <section className="fj-surface rounded-[1.75rem] p-6 text-center sm:p-8">
                        <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-secondary/10 text-secondary"><UserRound className="h-6 w-6" /></span>
                        <h2 className="mt-4 font-serif text-2xl font-semibold">Keep your journey with you</h2>
                        <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-muted-foreground">Sign in to restore your last reading place on another device. Listening progress remains private on this device.</p>
                        <Button asChild className="mt-5 rounded-full"><Link href="/login"><LogIn className="mr-2 h-4 w-4" /> Sign in</Link></Button>
                    </section>
                )}

                <div className="mt-6 grid gap-4 sm:grid-cols-2">
                    {progressLoading ? <><Skeleton className="h-56 rounded-[1.75rem]" /><Skeleton className="h-56 rounded-[1.75rem]" /></> : (
                        <>
                            <JourneyCard
                                icon={BookOpenText}
                                eyebrow="Continue reading"
                                title={reading ? getSurahName(reading.surahId) : "Begin with the Quran"}
                                detail={reading ? `Ayah ${reading.ayahId}` : "Your last visible ayah will appear here."}
                                action={reading ? (
                                    <Button asChild className="mt-5 w-full rounded-xl"><Link href={`${getCanonicalSurahPath(reading.surahId)}#ayah-${reading.surahId}-${reading.ayahId}`}>Resume reading <ArrowRight className="ml-2 h-4 w-4" /></Link></Button>
                                ) : (
                                    <Button asChild className="mt-5 w-full rounded-xl"><Link href="/quran">Open Quran <ArrowRight className="ml-2 h-4 w-4" /></Link></Button>
                                )}
                            />
                            <JourneyCard
                                icon={Headphones}
                                eyebrow="Continue listening"
                                title={listening ? listening.surahName : "Choose a recitation"}
                                detail={listening ? `Ayah ${listening.ayahId} · ${listening.audioLanguage === "ur" ? "Arabic + Urdu" : "Arabic only"}` : "Your reciter, language and place will be remembered."}
                                action={listening ? (
                                    <Button className="mt-5 w-full rounded-xl" onClick={handleListen} disabled={isLoading}>
                                        {isListeningNow ? <Pause className="mr-2 h-4 w-4" /> : <Play className="mr-2 h-4 w-4" />}
                                        {isListeningNow ? "Pause" : "Resume listening"}
                                    </Button>
                                ) : (
                                    <Button asChild variant="outline" className="mt-5 w-full rounded-xl"><Link href="/quran/listen">Browse listening journeys <ArrowRight className="ml-2 h-4 w-4" /></Link></Button>
                                )}
                            />
                        </>
                    )}
                </div>

                <section className="fj-surface mt-6 rounded-[1.75rem] p-5 sm:p-7">
                    <div className="mb-5 flex items-end justify-between gap-4"><h2 className="font-serif text-2xl font-semibold">Your streak</h2><Link href="/journey" className="fj-text-link">Today&apos;s plan <ArrowRight className="h-3.5 w-3.5" /></Link></div>
                    <StreakWeek />
                </section>

                <section className="mt-6">
                    <div className="mb-3 flex items-end justify-between gap-4">
                        <div><p className="fj-eyebrow">Your library</p><h2 className="mt-1 font-serif text-2xl font-semibold">Return to what matters</h2></div>
                    </div>
                    <div className="fj-surface grid grid-cols-2 overflow-hidden rounded-[1.5rem] sm:grid-cols-4">
                        <ProfileLink href="/bookmarks" icon={Bookmark} label="Bookmarks" description="Saved ayahs and duas" />
                        <ProfileLink href="/notes" icon={StickyNote} label="Reflections" description="Private Quran notes" />
                        <ProfileLink href="/journal" icon={NotebookPen} label="Journal" description="Private reflections" />
                        <ProfileLink href="/learn" icon={GraduationCap} label="Lessons" description="Two minutes each" />
                        <ProfileLink href="/journey" icon={CalendarCheck2} label="Daily plan" description="Prayers and backup" />
                        <ProfileLink href="/quran/listen" icon={ListMusic} label="Listening" description="Journeys and reciters" />
                        <ProfileLink href="/settings/notifications" icon={BellRing} label="Reminders" description="Prayer notifications" />
                        <ProfileLink href="/settings" icon={Settings2} label="Settings" description="Language and display" />
                    </div>
                </section>
            </AppPage>
            <Footer />
        </div>
    );
}

function ProfileLink({ href, icon: Icon, label, description }: { href: string; icon: typeof Bookmark; label: string; description: string }) {
    return (
        <Link href={href} className="group flex min-h-32 flex-col border-b border-r border-border/65 p-4 transition-colors hover:bg-secondary/[0.06] sm:p-5">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-secondary/10 text-secondary"><Icon className="h-4.5 w-4.5" /></span>
            <span className="mt-4 text-sm font-bold text-foreground">{label}</span>
            <span className="mt-1 text-[10px] leading-4 text-muted-foreground">{description}</span>
            <ArrowRight className="mt-auto h-4 w-4 self-end text-muted-foreground transition-transform group-hover:translate-x-1 group-hover:text-secondary" />
        </Link>
    );
}

function JourneyCard({ icon: Icon, eyebrow, title, detail, action }: { icon: typeof BookOpenText; eyebrow: string; title: string; detail: string; action: React.ReactNode }) {
    return (
        <section className="fj-surface rounded-[1.75rem] p-5 sm:p-6">
            <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-secondary/10 text-secondary"><Icon className="h-5 w-5" /></span>
            <p className="fj-eyebrow mt-5">{eyebrow}</p>
            <h2 className="mt-1 font-serif text-2xl font-semibold">{title}</h2>
            <p className="mt-2 text-sm leading-6 text-muted-foreground">{detail}</p>
            {action}
        </section>
    );
}

function getDisplayName(user: User | null) {
    if (!user) return "Guest";
    const metadata = user.user_metadata;
    const candidate = [metadata?.full_name, metadata?.name, metadata?.display_name]
        .find((value): value is string => typeof value === "string" && value.trim().length > 0);
    return candidate?.trim() || user.email?.split("@")[0]?.replace(/[._-]+/g, " ").replace(/\b\w/g, (letter) => letter.toUpperCase()) || "Faith Journey member";
}

function getAvatarUrl(user: User | null) {
    const candidate = user ? [user.user_metadata?.avatar_url, user.user_metadata?.picture]
        .find((value): value is string => typeof value === "string" && /^https:\/\//.test(value)) : null;
    return candidate || null;
}
