"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useQuery } from "@tanstack/react-query";
import {
  ArrowRight,
  BookHeart,
  BookOpenText,
  CalendarDays,
  Clock3,
  Compass,
  Heart,
  MoonStar,
  Lightbulb,
  ListMusic,
  GraduationCap,
  LoaderCircle,
  Pause,
  Play,
  ShieldCheck,
  Sparkles,
  Star,
  MapPin,
} from "lucide-react";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { SectionHeading } from "@/components/layout/AppPage";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { duaOfTheDay, verseOfTheDay } from "@/lib/daily";
import { DayPlan } from "@/components/journey/DayPlan";
import { getStreak, useJourney } from "@/lib/journey/store";
import { getPrayerTimes } from "@/lib/api/prayer-times";
import { getCanonicalSurahPath } from "@/lib/data/surah-names";
import { useAudioPlayer } from "@/components/providers/AudioPlayerContext";
import { getSurahName } from "@/lib/quran-progress";
import { useJourneyProgress } from "@/hooks/useJourneyProgress";
import { LocationError, PRAYER_LOCATION_EVENT, readPrayerLocation, requestAndSavePrayerLocation, type SavedPrayerLocation } from "@/lib/prayer-location";
import { useAppLanguage } from "@/components/providers/LanguageProvider";

const PRAYERS = ["Fajr", "Dhuhr", "Asr", "Maghrib", "Isha"] as const;

function parsePrayerTime(value: string, day = new Date()) {
  const match = value.match(/(\d{1,2}):(\d{2})/);
  if (!match) return null;
  const result = new Date(day);
  result.setHours(Number(match[1]), Number(match[2]), 0, 0);
  return result;
}

function formatClock(value?: string) {
  if (!value) return "--:--";
  const parsed = parsePrayerTime(value);
  return parsed?.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" }) ?? value;
}

function PrayerRhythm() {
  const [coords, setCoords] = useState({ lat: 24.8607, lng: 67.0011 });
  const [locationName, setLocationName] = useState("");
  const [locationChosen, setLocationChosen] = useState(true);
  const [locating, setLocating] = useState(false);
  const [locationProblem, setLocationProblem] = useState<string | null>(null);
  const [now, setNow] = useState<Date | null>(null);

  useEffect(() => {
    const initialTimer = window.setTimeout(() => setNow(new Date()), 0);
    const timer = window.setInterval(() => setNow(new Date()), 30_000);
    const applyLocation = (location: SavedPrayerLocation) => {
      setCoords({ lat: location.lat, lng: location.lng });
      setLocationName(location.label);
      setLocationChosen(Date.parse(location.updatedAt) > 0);
      setLocationProblem(null);
    };
    const locationTimer = window.setTimeout(() => applyLocation(readPrayerLocation()), 0);
    const handleLocation = (event: Event) => applyLocation((event as CustomEvent<SavedPrayerLocation>).detail);
    window.addEventListener(PRAYER_LOCATION_EVENT, handleLocation);
    return () => {
      window.clearTimeout(initialTimer);
      window.clearTimeout(locationTimer);
      window.clearInterval(timer);
      window.removeEventListener(PRAYER_LOCATION_EVENT, handleLocation);
    };
  }, []);

  const locateMe = async () => {
    setLocating(true);
    setLocationProblem(null);
    try {
      await requestAndSavePrayerLocation();
    } catch (error) {
      setLocationProblem(error instanceof LocationError ? error.message : "Your location could not be found.");
    } finally {
      setLocating(false);
    }
  };

  const { data, isLoading } = useQuery({
    queryKey: ["home-prayer-times", coords.lat, coords.lng],
    queryFn: () => getPrayerTimes(coords.lat, coords.lng),
    staleTime: 1000 * 60 * 30,
  });

  const nextPrayer = (() => {
    const timings = data?.data.timings;
    if (!timings || !now) return null;
    for (const prayer of PRAYERS) {
      const time = parsePrayerTime(timings[prayer], now);
      if (time && time > now) return { name: prayer, at: time };
    }
    const tomorrow = new Date(now);
    tomorrow.setDate(tomorrow.getDate() + 1);
    return { name: "Fajr", at: parsePrayerTime(timings.Fajr, tomorrow)! };
  })();

  const countdown = nextPrayer && now
    ? Math.max(0, Math.floor((nextPrayer.at.getTime() - now.getTime()) / 60000))
    : 0;

  return (
    <section className="overflow-hidden rounded-[1.75rem] bg-[var(--fj-hero)] text-[var(--fj-on-dark)] shadow-[0_28px_70px_rgba(3,31,26,0.24)]">
      <div className="relative px-5 pb-5 pt-6 sm:px-7 sm:pt-7">
        <div className="pointer-events-none absolute -right-12 -top-24 h-48 w-48 rounded-full border border-white/10" />
        <div className="pointer-events-none absolute right-5 top-7 h-20 w-20 rounded-full bg-secondary/10 blur-2xl" />
        <div className="relative flex items-start justify-between gap-4">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[var(--fj-gold)]">Next prayer</p>
            {isLoading ? (
              <Skeleton className="mt-3 h-10 w-40 bg-white/10" />
            ) : (
              <h2 className="mt-1 font-serif text-4xl font-semibold tracking-[-0.04em] text-[var(--fj-on-dark)] sm:text-5xl">
                {nextPrayer?.name ?? "Prayer"}
              </h2>
            )}
            <p className="mt-1 text-sm text-white/62">{locationName ? `${locationName} · ` : ""}{nextPrayer ? formatClock(nextPrayer.at.toTimeString()) : "Loading time"}</p>
          </div>
          <div className="rounded-2xl border border-white/10 bg-white/[0.06] px-4 py-3 text-right backdrop-blur-sm">
            <p className="text-[9px] font-bold uppercase tracking-[0.18em] text-white/50">Begins in</p>
            <p className="mt-1 font-serif text-2xl font-semibold text-[var(--fj-gold-soft)]">
              {nextPrayer ? `${Math.floor(countdown / 60)}h ${countdown % 60}m` : "—"}
            </p>
          </div>
        </div>
      </div>

      {!locationChosen && (
        <div className="border-t border-white/10 px-5 py-4 sm:px-7" role="status">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm text-white/80">These are Karachi times, not yours yet.</p>
            <button type="button" onClick={() => void locateMe()} disabled={locating} className="inline-flex min-h-11 items-center gap-2 rounded-full bg-[#f1d59d] px-5 text-sm font-bold text-[#17382f] transition hover:brightness-105 disabled:opacity-70">
              <MapPin className="h-4 w-4" aria-hidden="true" /> {locating ? "Finding you…" : "Use my location"}
            </button>
          </div>
          {locationProblem && <p role="alert" className="mt-3 text-sm leading-6 text-white/80">{locationProblem} <Link href="/prayer-times" className="font-bold underline">Choose my city</Link></p>}
        </div>
      )}

      <div className="grid grid-cols-5 border-t border-white/10 bg-black/10 px-2 py-4 sm:px-5">
        {PRAYERS.map((prayer) => {
          const active = nextPrayer?.name === prayer;
          return (
            <div key={prayer} className="relative text-center">
              <p className={`text-[9px] font-bold uppercase tracking-wide ${active ? "text-[var(--fj-gold)]" : "text-white/45"}`}>{prayer}</p>
              <p className={`mt-1 text-xs font-semibold ${active ? "text-white" : "text-white/70"}`}>{formatClock(data?.data.timings[prayer])}</p>
              {active && <span className="absolute -bottom-2 left-1/2 h-1 w-1 -translate-x-1/2 rounded-full bg-[var(--fj-gold)]" />}
            </div>
          );
        })}
      </div>
    </section>
  );
}

function ContinueQuran() {
  const { t } = useAppLanguage();
  const { reading, listening } = useJourneyProgress();
  const { isPlaying, isLoading, currentSurahId, currentSurahAyahCount, playAyah, resumeListening, pauseAudio, resumeAudio } = useAudioPlayer();
  const readingProgress = reading ?? { surahId: 1, ayahId: 1, updatedAt: "" };
  const listeningProgress = listening ?? { ...readingProgress, surahName: getSurahName(readingProgress.surahId), verseFraction: 0, reciterId: 7, audioLanguage: "ar" as const };
  const surahName = getSurahName(readingProgress.surahId);
  const isCurrent = currentSurahId === listeningProgress.surahId;

  const handleAudio = () => {
    if (isCurrent && currentSurahAyahCount > 0) {
      if (isPlaying) pauseAudio();
      else resumeAudio();
    }
    else if (listening) resumeListening(listening);
    else playAyah(readingProgress.surahId, surahName, Math.max(0, readingProgress.ayahId - 1));
  };

  return (
    <section>
      <div className="hidden sm:block">
        <SectionHeading eyebrow={t("nav.journey")} title={t("home.continueQuran")} action={<Link className="fj-text-link" href="/quran">{t("home.allSurahs")} <ArrowRight className="h-3.5 w-3.5" /></Link>} />
      </div>
      <div className="fj-surface relative overflow-hidden rounded-[1.75rem] bg-[var(--fj-hero)] text-[var(--fj-on-dark)] md:bg-card md:text-foreground">
        <div className="absolute inset-0 md:inset-y-0 md:left-auto md:right-0 md:w-[37%] md:border-l md:border-border/70">
          <Image src="/images/quran-quiet-rhythm.webp" alt="A Quran resting on a wooden stand over deep green linen" fill sizes="(max-width: 767px) 100vw, 37vw" className="object-cover object-[68%_50%] opacity-70 md:opacity-100" priority />
          <div className="absolute inset-0 bg-gradient-to-r from-[#062a23] via-[#062a23]/88 to-[#062a23]/20 md:hidden" />
          <button onClick={handleAudio} disabled={isLoading} aria-busy={isLoading} aria-label={isCurrent && isPlaying ? `Pause ${listeningProgress.surahName}` : `Continue listening to ${listeningProgress.surahName}`} className="absolute bottom-4 right-4 z-30 flex h-12 w-12 items-center justify-center rounded-full border border-white/20 bg-[#f1d59d] text-[#17382f] shadow-xl transition hover:scale-105 disabled:cursor-wait disabled:opacity-75 md:hidden">
            {isLoading ? <LoaderCircle className="h-5 w-5 animate-spin" /> : isCurrent && isPlaying ? <Pause className="h-5 w-5 fill-current" /> : <Play className="ml-0.5 h-5 w-5 fill-current" />}
          </button>
        </div>
        <div className="relative z-10 p-5 pr-16 sm:p-7 sm:pr-20 md:pr-[40%]">
          <div className="min-w-0">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/12 bg-white/[0.06] text-[var(--fj-gold)] md:h-11 md:w-11 md:border-secondary/20 md:bg-secondary/10 md:text-secondary">
                <BookOpenText className="h-5 w-5" />
              </div>
              <div>
                <h3 className="font-serif text-2xl font-semibold tracking-tight text-white md:text-foreground">
                  <span className="sm:hidden">{t("home.continueQuran")}</span>
                  <span className="hidden sm:inline">{surahName}</span>
                </h3>
                <p className="text-xs font-semibold text-white/55 md:text-muted-foreground">
                  <span className="sm:hidden">{surahName} · Ayah {readingProgress.ayahId}</span>
                  <span className="hidden sm:inline">Continue from ayah {readingProgress.ayahId}</span>
                </p>
              </div>
            </div>
            <div className="mt-4 h-1.5 max-w-[66%] overflow-hidden rounded-full bg-white/15 md:mt-5 md:max-w-none md:bg-muted">
              <div className="h-full rounded-full bg-secondary" style={{ width: `${Math.max(4, Math.min(100, readingProgress.ayahId))}%` }} />
            </div>
            <div className="mt-4 max-w-[86%] rounded-2xl border border-white/10 bg-black/10 p-3 backdrop-blur-sm sm:max-w-[82%] sm:p-4 md:mt-5 md:max-w-none md:border-border/65 md:bg-background/48 md:p-5">
              <p className="font-serif text-lg font-semibold text-white md:text-foreground">{t("home.remembered")}</p>
              <p className="mt-2 text-xs leading-5 text-white/65 sm:text-sm md:mt-3 md:leading-7 md:text-muted-foreground">
                {t("home.reading")}: {surahName}, ayah {readingProgress.ayahId}. {t("home.listening")}: {listening ? `${listening.surahName}, ayah ${listening.ayahId}` : t("home.startRecitation")}.
              </p>
            </div>
            <div className="mt-4 flex flex-wrap items-center gap-2 md:mt-5 md:gap-3">
              <Button asChild className="h-10 rounded-full bg-secondary px-4 text-xs font-bold text-secondary-foreground hover:bg-secondary/90 md:h-11 md:px-5 md:text-sm">
                <Link href={`${getCanonicalSurahPath(readingProgress.surahId)}#ayah-${readingProgress.surahId}-${readingProgress.ayahId}`}>{t("home.continueReading")} <ArrowRight className="ml-2 h-4 w-4" /></Link>
              </Button>
              <Button variant="ghost" className="h-10 rounded-full px-3 text-xs text-[var(--fj-gold-soft)] hover:bg-white/10 hover:text-white md:h-11 md:px-4 md:text-sm md:text-secondary md:hover:bg-secondary/10" onClick={handleAudio} disabled={isLoading}>
                {isCurrent && isPlaying ? <Pause className="mr-2 h-4 w-4" /> : <Play className="mr-2 h-4 w-4" />}
                {t("home.listen")}
              </Button>
            </div>
          </div>
          <button onClick={handleAudio} disabled={isLoading} aria-busy={isLoading} aria-label={isCurrent && isPlaying ? `Pause ${listeningProgress.surahName}` : `Continue listening to ${listeningProgress.surahName}`} className="absolute -right-[34%] top-1/2 z-20 hidden h-16 w-16 -translate-y-1/2 items-center justify-center rounded-full border border-white/20 bg-[#f1d59d] text-[#17382f] shadow-xl transition hover:scale-105 disabled:cursor-wait disabled:opacity-75 md:flex">
            {isLoading ? <LoaderCircle className="h-7 w-7 animate-spin" /> : isCurrent && isPlaying ? <Pause className="h-8 w-8 fill-current" /> : <Play className="ml-1 h-8 w-8 fill-current" />}
          </button>
        </div>
      </div>
    </section>
  );
}

const featureLinks = [
  { label: "Quran", href: "/quran", icon: BookOpenText },
  { label: "Prayer", href: "/prayer-times", icon: Clock3 },
  { label: "Duas", href: "/duas", icon: Heart },
  { label: "Hadith", href: "/hadith", icon: BookHeart },
  { label: "Qibla", href: "/qibla", icon: Compass },
  { label: "Calendar", href: "/calendar", icon: CalendarDays },
  { label: "Tasbih", href: "/tasbih", icon: Sparkles },
  { label: "99 Names", href: "/names", icon: Star },
];

export default function Home() {
  const { t } = useAppLanguage();
  const [today, setToday] = useState("");
  const [daily, setDaily] = useState<{ verse: ReturnType<typeof verseOfTheDay>; dua: ReturnType<typeof duaOfTheDay> } | null>(null);
  const { current: streak } = getStreak(useJourney());

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setToday(new Intl.DateTimeFormat(undefined, { weekday: "long", day: "numeric", month: "long" }).format(new Date()));
      setDaily({ verse: verseOfTheDay(), dua: duaOfTheDay() });
    }, 0);
    return () => window.clearTimeout(timer);
  }, []);

  return (
    <div className="min-h-screen bg-background font-sans">
      <Header />
      <main className="fj-home-main mx-auto w-full max-w-6xl px-4 pb-16 sm:px-6 md:pt-28">
        <div className="mb-4 flex items-end justify-between gap-4 sm:mb-6">
          <div className="min-w-0">
            <p className="fj-eyebrow">{t("home.greeting")}</p>
            <h1 className="mt-1 hidden font-serif text-3xl font-semibold tracking-[-0.04em] text-foreground sm:block sm:text-4xl">A quieter rhythm for your day.</h1>
          </div>
          <p className="whitespace-nowrap text-xs font-semibold text-muted-foreground sm:text-sm">{today}</p>
        </div>

        <div className="grid items-start gap-8 lg:grid-cols-[minmax(0,1.35fr)_minmax(300px,.65fr)]">
          <div className="space-y-9">
            <PrayerRhythm />
            <section>
              <SectionHeading eyebrow={t("home.dailyPractice")} title="Five minutes for today" action={<Link className="fj-text-link" href="/journey">{streak > 0 ? `${streak}-day streak` : "My Journey"} <ArrowRight className="h-3.5 w-3.5" /></Link>} />
              <div className="fj-surface min-h-[17.5rem] rounded-[1.6rem] px-4 sm:px-6">{daily && <DayPlan />}</div>
            </section>
            <ContinueQuran />
          </div>

          <aside className="space-y-7 lg:sticky lg:top-24">
            <section>
              <SectionHeading eyebrow={t("home.tonight")} title={t("home.rest")} />
              <Link href={getCanonicalSurahPath(67)} className="group block overflow-hidden rounded-[1.6rem] bg-[var(--fj-hero)] p-5 text-[var(--fj-on-dark)] shadow-xl transition hover:-translate-y-0.5">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex h-11 w-11 items-center justify-center rounded-full border border-white/10 bg-white/[0.06] text-[var(--fj-gold)]">
                    <MoonStar className="h-5 w-5" />
                  </div>
                  <ArrowRight className="h-5 w-5 text-white/45 transition-transform group-hover:translate-x-1 group-hover:text-[var(--fj-gold)]" />
                </div>
                <h3 className="mt-8 font-serif text-2xl font-semibold">Surah Al-Mulk</h3>
                <p className="mt-1 text-sm leading-6 text-white/60">A gentle nightly reading · 30 ayahs · around 7 minutes</p>
              </Link>
            </section>

            <section>
              <SectionHeading eyebrow={t("home.explore")} title={t("home.essentials")} />
              <div className="fj-surface grid grid-cols-4 overflow-hidden rounded-[1.6rem] sm:grid-cols-8 lg:grid-cols-4">
                {featureLinks.map(({ label, href, icon: Icon }) => (
                  <Link key={href} href={href} className="flex min-h-24 flex-col items-center justify-center gap-2 border-b border-r border-border/60 px-2 text-center transition hover:bg-secondary/8">
                    <Icon className="h-5 w-5 text-secondary" strokeWidth={1.8} />
                    <span className="text-[10px] font-bold tracking-wide text-foreground/80">{label}</span>
                  </Link>
                ))}
              </div>
            </section>
          </aside>
        </div>

        <section className="mt-10 grid gap-5 md:grid-cols-2">
          <div className="fj-surface rounded-[1.6rem] p-5 sm:p-7">
            <p className="fj-eyebrow">Verse of the day</p>
            {!daily ? <Skeleton className="mt-5 h-32 w-full" /> : (
              <>
                <p lang="ar" dir="rtl" className="mt-5 font-arabic text-2xl leading-[2] text-foreground">{daily.verse.arabic}</p>
                <p className="mt-4 text-sm leading-7 text-muted-foreground">{daily.verse.en}</p>
                <p className="mt-4 text-xs font-bold text-secondary">{daily.verse.surahName} · {daily.verse.key}</p>
              </>
            )}
          </div>
          <div className="fj-surface rounded-[1.6rem] p-5 sm:p-7">
            <div className="flex items-center justify-between">
              <p className="fj-eyebrow">Daily supplication</p>
              <ShieldCheck className="h-5 w-5 text-secondary" />
            </div>
            <p lang="ar" dir="rtl" className="mt-5 font-arabic text-2xl leading-[2] text-foreground">{daily?.dua.arabic_text}</p>
            <p className="mt-4 text-sm leading-7 text-muted-foreground">{daily?.dua.translations.en}</p>
            <Link href="/duas" className="fj-text-link mt-5">All duas <ArrowRight className="h-3.5 w-3.5" /></Link>
          </div>
        </section>

        <section className="mt-10">
          <SectionHeading eyebrow={t("home.grow")} title={t("home.needs")} />
          <div className="grid gap-4 sm:grid-cols-2">
            <Link href="/quran/listen" className="group fj-surface flex min-h-36 items-start gap-4 rounded-[1.5rem] p-5 transition hover:-translate-y-0.5 hover:border-secondary/40">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-secondary/10 text-secondary"><ListMusic className="h-5 w-5" /></span>
              <span className="min-w-0"><span className="fj-eyebrow">{t("home.listeningJourneys")}</span><span className="mt-1 block font-serif text-xl font-semibold">{t("home.replaceNoise")}</span><span className="mt-2 block text-xs leading-5 text-muted-foreground">Continuous recitation for the road, focus, evenings and memorisation.</span><span className="mt-3 inline-flex items-center gap-1.5 text-xs font-bold text-secondary">{t("home.chooseJourney")} <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" /></span></span>
            </Link>
            <Link href="/guides" className="group fj-surface flex min-h-36 items-start gap-4 rounded-[1.5rem] p-5 transition hover:-translate-y-0.5 hover:border-secondary/40">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-secondary/10 text-secondary"><GraduationCap className="h-5 w-5" /></span>
              <span className="min-w-0"><span className="fj-eyebrow">{t("home.guidedLearning")}</span><span className="mt-1 block font-serif text-xl font-semibold">{t("home.learnPractice")}</span><span className="mt-2 block text-xs leading-5 text-muted-foreground">Seventeen guides with sources, from wudu and salah to travel prayer, istikhara and Eid.</span><span className="mt-3 inline-flex items-center gap-1.5 text-xs font-bold text-secondary">{t("home.openGuides")} <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" /></span></span>
            </Link>
            <Link href="/ruqyah" className="group fj-surface flex min-h-36 items-start gap-4 rounded-[1.5rem] p-5 transition hover:-translate-y-0.5 hover:border-secondary/40">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-secondary/10 text-secondary"><ShieldCheck className="h-5 w-5" /></span>
              <span className="min-w-0"><span className="fj-eyebrow">{t("home.ruqyah")}</span><span className="mt-1 block font-serif text-xl font-semibold">{t("home.ruqyah")}</span><span className="mt-2 block text-xs leading-5 text-muted-foreground">{t("home.ruqyahDescription")}</span><span className="mt-3 inline-flex items-center gap-1.5 text-xs font-bold text-secondary">{t("home.openRuqyah")} <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" /></span></span>
            </Link>
            <Link href="/learn" className="group fj-surface flex min-h-36 items-start gap-4 rounded-[1.5rem] p-5 transition hover:-translate-y-0.5 hover:border-secondary/40">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-secondary/10 text-secondary"><Lightbulb className="h-5 w-5" /></span>
              <span className="min-w-0"><span className="fj-eyebrow">Two-minute lessons</span><span className="mt-1 block font-serif text-xl font-semibold">Learn a little every day</span><span className="mt-2 block text-xs leading-5 text-muted-foreground">Three short paths with a quiz after each lesson. Nothing is locked.</span><span className="mt-3 inline-flex items-center gap-1.5 text-xs font-bold text-secondary">Open lessons <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" /></span></span>
            </Link>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}
