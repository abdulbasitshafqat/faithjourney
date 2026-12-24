"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import {
    Bookmark,
    BookOpenText,
    Check,
    ChevronLeft,
    ChevronRight,
    Copy,
    Languages,
    ListMusic,
    Loader2,
    Pause,
    Play,
    RotateCcw,
    Settings2,
    Share2,
    SlidersHorizontal,
    StickyNote,
    Trash2,
    Palette,
} from "lucide-react";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { getAyahs, getSurahDetails, getTajweedAyahs, type Ayah } from "@/lib/api/quran";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { Switch } from "@/components/ui/switch";
import { cn } from "@/lib/utils";
import { getCanonicalSurahPath } from "@/lib/data/surah-names";
import { getTransliteration } from "@/lib/quran-transliteration";
import { scrollToSettled } from "@/lib/scroll";
import { useProgress } from "@/hooks/useProgress";
import { useQuranPreferences, quranTranslationOptions } from "@/hooks/useQuranPreferences";
import { TafseerDrawer } from "./TafseerDrawer";
import { useAudioPlayer } from "@/components/providers/AudioPlayerContext";
import { QuranWordText, TajweedLegend, TajweedText } from "./TajweedText";
import Link from "next/link";
import { useToast } from "@/hooks/use-toast";
import { readQuranNotes, saveQuranNotes } from "@/lib/quran-notes";

interface SurahViewProps {
    id: number;
}

const INITIAL_AYAH_COUNT = 30;
const AYAH_BATCH_SIZE = 30;
const BOOKMARKS_KEY = "fj_quran_bookmarks";

function stripMarkup(value?: string) {
    if (!value) return "";
    return value.replace(/<sup.*?<\/sup>/g, "").replace(/<[^>]+>/g, "").trim();
}

function readBookmarks(): string[] {
    try {
        const parsed = JSON.parse(localStorage.getItem(BOOKMARKS_KEY) || "[]");
        return Array.isArray(parsed) ? parsed.filter((item): item is string => typeof item === "string") : [];
    } catch {
        return [];
    }
}

export default function SurahView({ id }: SurahViewProps) {
    const router = useRouter();
    const { toast } = useToast();
    const { updateProgress } = useProgress();
    const { preferences, setPreferences, isReady } = useQuranPreferences();
    const [jumpAyah, setJumpAyah] = useState("");
    const [visibleCount, setVisibleCount] = useState(INITIAL_AYAH_COUNT);
    const [focusIndex, setFocusIndex] = useState(0);
    const [bookmarks, setBookmarks] = useState<string[]>([]);
    const [copiedVerse, setCopiedVerse] = useState<string | null>(null);
    const [selectedAyahForTafseer, setSelectedAyahForTafseer] = useState<Ayah | null>(null);
    const [isTafseerOpen, setIsTafseerOpen] = useState(false);
    const [notes, setNotes] = useState<Record<string, string>>({});
    const [selectedAyahForNote, setSelectedAyahForNote] = useState<Ayah | null>(null);
    const [noteDraft, setNoteDraft] = useState("");

    useEffect(() => {
        if (!preferences.keepScreenAwake || typeof navigator === "undefined") return;
        const wakeLockNavigator = navigator as Navigator & {
            wakeLock?: { request: (type: "screen") => Promise<{ release: () => Promise<void> }> };
        };
        if (!wakeLockNavigator.wakeLock) return;

        let released = false;
        let sentinel: { release: () => Promise<void> } | null = null;
        const requestWakeLock = async () => {
            if (released || document.visibilityState !== "visible") return;
            try {
                sentinel = await wakeLockNavigator.wakeLock!.request("screen");
            } catch {
                // Reading stays available when the browser or battery policy denies wake lock.
            }
        };
        const handleVisibility = () => {
            if (document.visibilityState === "visible") void requestWakeLock();
        };
        void requestWakeLock();
        document.addEventListener("visibilitychange", handleVisibility);
        return () => {
            released = true;
            document.removeEventListener("visibilitychange", handleVisibility);
            void sentinel?.release();
        };
    }, [preferences.keepScreenAwake]);

    useEffect(() => {
        const timer = window.setTimeout(() => {
            setBookmarks(readBookmarks());
            setNotes(readQuranNotes());
            if (new URLSearchParams(window.location.search).get("mode") === "focus") {
                setPreferences((current) => ({ ...current, readerMode: "focus" }));
            }
        }, 0);
        return () => window.clearTimeout(timer);
    }, [setPreferences]);

    const translationIds = useMemo(() => {
        const ids = [preferences.translationId];
        if (preferences.secondaryTranslationId && preferences.secondaryTranslationId !== preferences.translationId) ids.push(preferences.secondaryTranslationId);
        return [...new Set(ids)].join(",");
    }, [preferences]);

    const { data: surah, isLoading: isSurahLoading, isError: isSurahError, refetch: refetchSurah } = useQuery({
        queryKey: ["surah", id],
        queryFn: () => getSurahDetails(id),
        retry: 2,
    });

    // A long surah opens with its first page while the rest loads. A link to an ayah
    // beyond that page waits for the whole surah, so the reader never lands short of it.
    const [firstPage, setFirstPage] = useState<{ key: string; ayahs: Ayah[] } | null>(null);
    const ayahsKey = `${id}|${translationIds}`;
    const { data: allAyahs, isFetching: isAyahsFetching, isError: isAyahsError, refetch: refetchAyahs } = useQuery({
        queryKey: ["ayahs", id, translationIds],
        queryFn: () => getAyahs(id, translationIds, (loaded) => {
            const target = window.location.hash.match(/^#ayah-(\d+)-(\d+)$/);
            if (target && Number(target[1]) === id && Number(target[2]) > loaded.length) return;
            setFirstPage({ key: ayahsKey, ayahs: loaded });
        }),
        enabled: isReady,
        retry: 2,
    });
    const ayahs = allAyahs ?? (firstPage?.key === ayahsKey ? firstPage.ayahs : undefined);
    const isPartial = Boolean(ayahs) && !allAyahs;

    const tajweedQuery = useQuery({
        queryKey: ["tajweed-ayahs", id],
        queryFn: () => getTajweedAyahs(id),
        enabled: isReady && preferences.showTajweed,
        staleTime: Infinity,
        retry: 2,
    });

    const tajweedByNumber = useMemo(
        () => new Map((tajweedQuery.data || []).map((ayah) => [ayah.numberInSurah, ayah.text])),
        [tajweedQuery.data],
    );

    const {
        isPlaying,
        isLoading: isAudioLoading,
        currentSurahId,
        activeVerseKey,
        activeWordPosition,
        playSurah,
        playAyah,
        togglePlay,
        audioLanguage,
        setAudioLanguage,
    } = useAudioPlayer();

    useEffect(() => {
        if (!activeVerseKey || currentSurahId !== id || !ayahs) return;
        const verseIndex = Math.max(0, Number(activeVerseKey.split(":")[1]) - 1);
        const timer = window.setTimeout(() => {
            if (preferences.readerMode === "focus") setFocusIndex(verseIndex);
            else setVisibleCount((current) => Math.max(current, verseIndex + 1));
            document.getElementById(`ayah-${activeVerseKey.replace(":", "-")}`)?.scrollIntoView({ behavior: "smooth", block: "start" });
        }, 30);
        return () => window.clearTimeout(timer);
    }, [activeVerseKey, ayahs, currentSurahId, id, preferences.readerMode]);

    // Resume and shared links end in #ayah-<surah>-<ayah>. Show enough rows, then go there,
    // and wait for that before recording a reading place, or opening the page would reset it to ayah 1.
    const [arrived, setArrived] = useState(false);
    const placedSurah = useRef<number | null>(null);
    useEffect(() => {
        if (!ayahs) return;
        let stopScroll: (() => void) | undefined;
        let timer = 0;
        const go = () => {
            const [, surahPart, ayahPart] = window.location.hash.match(/^#ayah-(\d+)-(\d+)$/) ?? [];
            const target = Number(ayahPart);
            if (Number(surahPart) === id && target > ayahs.length && isPartial) { placedSurah.current = null; return; }
            placedSurah.current = id;
            if (Number(surahPart) !== id || target < 1 || target > ayahs.length) return setArrived(true);
            if (preferences.readerMode === "focus") { setFocusIndex(target - 1); return setArrived(true); }
            setVisibleCount((current) => Math.max(current, Math.min(ayahs.length, target + 10)));
            timer = window.setTimeout(() => { stopScroll = scrollToSettled(`ayah-${id}-${target}`); setArrived(true); }, 60);
        };
        // Once placed, the rest of the surah arriving must not move the reader again.
        const first = placedSurah.current === id ? 0 : window.setTimeout(go, 0);
        window.addEventListener("hashchange", go);
        return () => { window.clearTimeout(first); window.clearTimeout(timer); stopScroll?.(); window.removeEventListener("hashchange", go); };
    }, [ayahs, id, isPartial, preferences.readerMode]);

    useEffect(() => {
        if (!ayahs || !arrived || preferences.readerMode !== "flow") return;
        const nodes = Array.from(document.querySelectorAll<HTMLElement>("[data-quran-ayah]"));
        if (!nodes.length) return;
        let settleTimer: ReturnType<typeof setTimeout> | null = null;
        const observer = new IntersectionObserver((entries) => {
            const visible = entries.filter((entry) => entry.isIntersecting).sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
            if (!visible) return;
            const ayahNumber = Number((visible.target as HTMLElement).dataset.ayahNumber);
            if (!Number.isFinite(ayahNumber)) return;
            if (settleTimer) clearTimeout(settleTimer);
            settleTimer = setTimeout(() => updateProgress(id, ayahNumber), 700);
        }, { rootMargin: "-25% 0px -55%", threshold: [0, 0.1, 0.5] });
        nodes.forEach((node) => observer.observe(node));
        return () => {
            observer.disconnect();
            if (settleTimer) clearTimeout(settleTimer);
        };
    }, [arrived, ayahs, id, preferences.readerMode, updateProgress, visibleCount]);

    useEffect(() => {
        if (arrived && preferences.readerMode === "focus") updateProgress(id, focusIndex + 1);
    }, [arrived, focusIndex, id, preferences.readerMode, updateProgress]);

    const goToAyah = useCallback((target: number) => {
        if (preferences.readerMode === "focus") setFocusIndex(target - 1);
        else {
            setVisibleCount((current) => Math.max(current, target));
            window.setTimeout(() => document.getElementById(`ayah-${id}-${target}`)?.scrollIntoView({ behavior: "smooth", block: "start" }), 50);
        }
    }, [id, preferences.readerMode]);

    const [pendingJump, setPendingJump] = useState<number | null>(null);
    useEffect(() => {
        if (!pendingJump || !allAyahs) return;
        const timer = window.setTimeout(() => { goToAyah(Math.min(allAyahs.length, pendingJump)); setPendingJump(null); }, 0);
        return () => window.clearTimeout(timer);
    }, [allAyahs, goToAyah, pendingJump]);

    const handleJump = (event: React.FormEvent) => {
        event.preventDefault();
        if (!ayahs || !surah) return;
        const target = Math.min(surah.verses_count, Math.max(1, Number(jumpAyah)));
        if (!Number.isFinite(target)) return;
        if (target > ayahs.length) setPendingJump(target);
        else goToAyah(target);
        setJumpAyah("");
    };

    const toggleVerseBookmark = useCallback((verseKey: string) => {
        setBookmarks((current) => {
            const next = current.includes(verseKey) ? current.filter((item) => item !== verseKey) : [...current, verseKey];
            try { localStorage.setItem(BOOKMARKS_KEY, JSON.stringify(next)); } catch { /* Reader remains usable. */ }
            return next;
        });
    }, []);

    const buildVerseText = useCallback((ayah: Ayah) => {
        const selected = ayah.translations?.filter((item) => item.resource_id === preferences.translationId || item.resource_id === preferences.secondaryTranslationId);
        return [ayah.text_uthmani, ...(selected || []).map((item) => stripMarkup(item.text)), `Quran ${ayah.verse_key} · Faith Journey Pro`].filter(Boolean).join("\n\n");
    }, [preferences.secondaryTranslationId, preferences.translationId]);

    const copyVerse = async (ayah: Ayah) => {
        try {
            await navigator.clipboard.writeText(buildVerseText(ayah));
            setCopiedVerse(ayah.verse_key);
            window.setTimeout(() => setCopiedVerse(null), 1800);
        } catch {
            setCopiedVerse(null);
        }
    };

    const shareVerse = async (ayah: Ayah) => {
        const text = buildVerseText(ayah);
        try {
            if (navigator.share) await navigator.share({ title: `Quran ${ayah.verse_key}`, text });
            else await navigator.clipboard.writeText(text);
        } catch {
            // A cancelled native share is not an error for the reader.
        }
    };

    if (isSurahLoading || !isReady || (!ayahs && !isAyahsError)) {
        return (
            <div className="min-h-screen bg-background font-sans">
                <Header />
                <main className="container mx-auto max-w-4xl px-4 pb-24 pt-28">
                    <Skeleton className="mx-auto mb-8 h-12 w-1/2" />
                    <div className="space-y-4">{Array.from({ length: 5 }).map((_, index) => <Skeleton key={index} className="h-44 rounded-3xl" />)}</div>
                </main>
            </div>
        );
    }

    if (isSurahError || isAyahsError || !surah || !ayahs?.length) {
        return (
            <div className="min-h-screen bg-background font-sans">
                <Header />
                <main className="container mx-auto flex max-w-xl flex-col items-center px-5 pb-24 pt-36 text-center">
                    <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-secondary/10 text-secondary"><BookOpenText /></div>
                    <h1 className="mt-6 font-serif text-3xl font-semibold">This surah could not open</h1>
                    <p className="mt-3 text-sm leading-7 text-muted-foreground">Please check your connection and try again. The app has protected itself from a partial or corrupted reading view.</p>
                    <div className="mt-6 flex gap-3">
                        <Button variant="outline" onClick={() => router.push("/quran")}>Back to Quran</Button>
                        <Button onClick={() => { void refetchSurah(); void refetchAyahs(); }}><RotateCcw className="h-4 w-4" /> Try again</Button>
                    </div>
                </main>
            </div>
        );
    }

    const ayahCount = isPartial ? surah.verses_count : ayahs.length;
    const focusAyah = ayahs[Math.min(focusIndex, ayahs.length - 1)];
    const renderedAyahs = preferences.readerMode === "focus" ? [focusAyah] : ayahs.slice(0, visibleCount);
    const selectedPrimary = quranTranslationOptions.find((option) => option.id === preferences.translationId)!;
    const selectedSecondary = quranTranslationOptions.find((option) => option.id === preferences.secondaryTranslationId);

    const renderAyah = (ayah: Ayah) => {
        const verseIndex = Math.max(0, Number(ayah.verse_key.split(":")[1]) - 1);
        const primaryTranslation = ayah.translations?.find((translation) => translation.resource_id === preferences.translationId);
        const secondaryTranslation = ayah.translations?.find((translation) => translation.resource_id === preferences.secondaryTranslationId);
        const transliteration = preferences.showTransliteration ? getTransliteration(ayah) : "";
        const isActive = activeVerseKey === ayah.verse_key;
        const isBookmarked = bookmarks.includes(ayah.verse_key);
        const tajweedText = tajweedByNumber.get(verseIndex + 1);
        const hasNote = Boolean(notes[ayah.verse_key]?.trim());

        return (
            <article
                key={ayah.id}
                id={`ayah-${ayah.verse_key.replace(":", "-")}`}
                data-quran-ayah
                data-ayah-number={verseIndex + 1}
                className={cn(
                    "fj-list-row relative scroll-mt-44 px-5 py-7 transition-colors sm:px-8 sm:py-9",
                    preferences.spacing === "compact" && "py-5 sm:py-6",
                    isActive && "bg-secondary/[0.08]",
                )}
            >
                <div className="mb-6 flex items-center justify-between gap-3">
                    <span className="flex h-9 min-w-9 items-center justify-center rounded-full border border-secondary/25 bg-secondary/8 px-2 text-[11px] font-bold text-secondary">{ayah.verse_key}</span>
                    <div className="flex items-center gap-1">
                        <Button variant="ghost" size="icon" className="h-11 w-11 rounded-full" aria-label={isActive && isPlaying ? `Pause ayah ${verseIndex + 1}` : `Listen from ayah ${verseIndex + 1}`} onClick={() => isActive && currentSurahId === id ? togglePlay() : playAyah(id, surah.name_simple, verseIndex)}>
                            {isActive && isPlaying ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
                        </Button>
                        <Button variant="ghost" size="icon" className="h-11 w-11 rounded-full" aria-label={`${isBookmarked ? "Remove" : "Save"} ayah ${verseIndex + 1}`} aria-pressed={isBookmarked} onClick={() => toggleVerseBookmark(ayah.verse_key)}>
                            <Bookmark className={cn("h-4 w-4", isBookmarked && "fill-secondary text-secondary")} />
                        </Button>
                        <Button variant="ghost" size="icon" className="h-11 w-11 rounded-full" aria-label={`Copy ayah ${verseIndex + 1}`} onClick={() => void copyVerse(ayah)}>
                            {copiedVerse === ayah.verse_key ? <Check className="h-4 w-4 text-emerald-600" /> : <Copy className="h-4 w-4" />}
                        </Button>
                        <Button variant="ghost" size="icon" className="h-11 w-11 rounded-full" aria-label={`Share ayah ${verseIndex + 1}`} onClick={() => void shareVerse(ayah)}><Share2 className="h-4 w-4" /></Button>
                    </div>
                </div>

                <p
                    lang="ar"
                    dir="rtl"
                    className="font-arabic text-right text-foreground"
                    style={{ fontSize: `${preferences.arabicSize}px`, lineHeight: preferences.spacing === "compact" ? 1.85 : 2.2 }}
                >
                    {preferences.showTajweed && tajweedText ? (
                        <TajweedText value={tajweedText} activeWordPosition={isActive ? activeWordPosition : null} />
                    ) : (
                        <QuranWordText value={ayah.text_uthmani} activeWordPosition={isActive ? activeWordPosition : null} />
                    )}
                </p>

                <div className={cn("mt-7 space-y-5 border-t border-border/65 pt-6", preferences.spacing === "compact" && "mt-5 space-y-3 pt-4")}>
                    {transliteration && (
                        <div className="rounded-2xl bg-muted/35 p-4">
                            <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-secondary">Transliteration</p>
                            <p lang="ar-Latn" className="mt-1 font-arabic italic leading-8 text-foreground/75" style={{ fontSize: `${preferences.transliterationSize + 2}px` }}>{transliteration}</p>
                        </div>
                    )}
                    {primaryTranslation && (
                        <div dir={selectedPrimary.direction} className={selectedPrimary.direction === "rtl" ? "text-right" : "text-left"}>
                            <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-secondary">{selectedPrimary.language} · {primaryTranslation.resource_name || selectedPrimary.label}</p>
                            <p className={cn("mt-2 leading-8 text-foreground/85", selectedPrimary.direction === "rtl" ? "font-urdu leading-loose" : "font-serif")} style={{ fontSize: `${preferences.translationSize}px` }}>{stripMarkup(primaryTranslation.text)}</p>
                        </div>
                    )}
                    {secondaryTranslation && selectedSecondary && (
                        <div dir={selectedSecondary.direction} className={selectedSecondary.direction === "rtl" ? "text-right" : "text-left"}>
                            <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-secondary">{selectedSecondary.language} · {secondaryTranslation.resource_name || selectedSecondary.label}</p>
                            <p className={cn("mt-2 leading-8 text-muted-foreground", selectedSecondary.direction === "rtl" ? "font-urdu leading-loose" : "font-serif")} style={{ fontSize: `${preferences.translationSize}px` }}>{stripMarkup(secondaryTranslation.text)}</p>
                        </div>
                    )}
                </div>

                <div className="mt-6 flex flex-wrap gap-2">
                    <button
                        onClick={() => { setSelectedAyahForTafseer(ayah); setIsTafseerOpen(true); }}
                        className="inline-flex min-h-11 items-center gap-2 rounded-full border border-border px-4 text-xs font-bold text-secondary transition hover:border-secondary/50 hover:bg-secondary/[0.06]"
                    >
                        <Languages className="h-4 w-4" /> Read tafsir
                    </button>
                    <button
                        onClick={() => { setSelectedAyahForNote(ayah); setNoteDraft(notes[ayah.verse_key] || ""); }}
                        className={cn("inline-flex min-h-11 items-center gap-2 rounded-full border px-4 text-xs font-bold transition", hasNote ? "border-secondary/45 bg-secondary/10 text-secondary" : "border-border text-muted-foreground hover:border-secondary/50 hover:text-secondary")}
                    >
                        <StickyNote className={cn("h-4 w-4", hasNote && "fill-secondary/20")} /> {hasNote ? "Edit private note" : "Add private note"}
                    </button>
                </div>
            </article>
        );
    };

    return (
        <div className="min-h-screen bg-background font-sans pt-[4.5rem]">
            <Header />

            <div className="sticky top-[4.5rem] z-40 border-b border-border/70 bg-background/94 py-2 backdrop-blur-xl">
                <div className="container mx-auto flex max-w-5xl items-center justify-between gap-2 px-3 sm:px-4">
                    <Button variant="ghost" size="icon" className="shrink-0 rounded-full" aria-label="Previous surah" onClick={() => router.push(id > 1 ? getCanonicalSurahPath(id - 1) : "/quran")} disabled={id <= 1}><ChevronLeft className="h-5 w-5" /></Button>
                    <div className="min-w-0 text-center">
                        <h1 className="truncate font-serif text-base font-semibold sm:text-lg">{surah.name_simple}</h1>
                        <p className="truncate text-[9px] font-bold uppercase tracking-[0.12em] text-muted-foreground">{surah.translated_name.name} · {surah.verses_count} ayahs</p>
                    </div>
                    <div className="flex items-center gap-1">
                        <Button
                            size="icon"
                            className="rounded-full bg-secondary text-secondary-foreground hover:bg-secondary/90"
                            aria-label={currentSurahId === id && isPlaying ? "Pause recitation" : "Play surah"}
                            onClick={() => currentSurahId === id ? togglePlay() : playSurah(id, surah.name_simple)}
                            disabled={isAudioLoading}
                        >
                            {isAudioLoading && currentSurahId === id ? <Loader2 className="h-4 w-4 animate-spin" /> : currentSurahId === id && isPlaying ? <Pause className="h-4 w-4" /> : <Play className="ml-0.5 h-4 w-4" />}
                        </Button>
                        <ReaderSettings preferences={preferences} setPreferences={setPreferences} audioLanguage={audioLanguage} setAudioLanguage={setAudioLanguage} />
                        <Button variant="ghost" size="icon" className="rounded-full" aria-label="Next surah" onClick={() => router.push(id < 114 ? getCanonicalSurahPath(id + 1) : "/quran")} disabled={id >= 114}><ChevronRight className="h-5 w-5" /></Button>
                    </div>
                </div>
            </div>

            <main className="container mx-auto max-w-5xl px-3 pb-32 pt-6 sm:px-4 sm:pt-8">
                <section className="mb-5 flex flex-col gap-3 rounded-2xl border border-border/75 bg-card/70 p-3 sm:flex-row sm:items-center sm:justify-between sm:p-4">
                    <div className="flex items-center gap-3">
                        <ListMusic className="h-5 w-5 text-secondary" />
                        <div>
                            <p className="text-xs font-bold">{preferences.readerMode === "focus" ? `Focus · Ayah ${focusIndex + 1} of ${ayahCount}` : visibleCount >= ayahCount ? `All ${ayahCount} ayahs` : `Showing ${Math.min(visibleCount, ayahs.length)} of ${ayahCount} ayahs`}</p>
                            <p className="text-[10px] text-muted-foreground">{selectedPrimary.language}{selectedSecondary ? ` + ${selectedSecondary.language}` : ""}{preferences.showTransliteration ? " + transliteration" : ""}{preferences.showTajweed ? tajweedQuery.isError ? " · Tajweed unavailable" : tajweedQuery.isLoading ? " · loading Tajweed…" : " · colour Tajweed" : ""}</p>
                        </div>
                    </div>
                    <form onSubmit={handleJump} className="flex gap-2">
                        <Input type="number" inputMode="numeric" aria-label="Ayah number" placeholder="Go to ayah" className="h-10 min-w-0 rounded-xl sm:w-44" value={jumpAyah} onChange={(event) => setJumpAyah(event.target.value)} min={1} max={ayahCount} />
                        <Button type="submit" variant="outline" className="h-10 rounded-xl" disabled={pendingJump !== null}>{pendingJump !== null ? "Loading…" : "Go"}</Button>
                    </form>
                </section>

                {preferences.showTajweed && !tajweedQuery.isError && (
                    <section className="mb-5 rounded-2xl border border-border/75 bg-card/65 px-4 py-3">
                        <div className="mb-2 flex items-center gap-2"><Palette className="h-4 w-4 text-secondary" /><p className="text-xs font-bold">Tajweed colour key</p></div>
                        <TajweedLegend />
                    </section>
                )}

                {id !== 1 && id !== 9 && (
                    <div className="mb-7 whitespace-nowrap py-4 text-center font-arabic text-[clamp(1.25rem,7vw,3rem)] leading-normal text-secondary" lang="ar" dir="rtl">﷽</div>
                )}

                <section className={cn("fj-surface mx-auto max-w-4xl overflow-hidden rounded-[1.75rem]", isAyahsFetching && !isPartial && "opacity-70")} aria-busy={isAyahsFetching}>
                    {renderedAyahs.map(renderAyah)}
                </section>

                {preferences.readerMode === "flow" && visibleCount < ayahCount && (
                    <div className="mt-6 text-center">
                        <Button variant="outline" className="min-h-11 rounded-full px-6" disabled={visibleCount >= ayahs.length} onClick={() => setVisibleCount((current) => Math.min(ayahs.length, current + AYAH_BATCH_SIZE))}>
                            {visibleCount >= ayahs.length ? "Loading more ayahs…" : `Load next ${Math.min(AYAH_BATCH_SIZE, ayahCount - visibleCount)} ayahs`}
                        </Button>
                        <p className="mt-2 text-[10px] text-muted-foreground">Loaded in smaller groups to keep older phones stable.</p>
                    </div>
                )}

                {preferences.readerMode === "focus" && (
                    <div className="sticky bottom-[5.4rem] z-30 mx-auto mt-6 flex max-w-sm items-center justify-between rounded-full border border-border/80 bg-card/95 p-2 shadow-2xl backdrop-blur-xl md:bottom-6">
                        <Button variant="ghost" className="rounded-full" disabled={focusIndex === 0} onClick={() => setFocusIndex((current) => Math.max(0, current - 1))}><ChevronLeft className="h-4 w-4" /> Previous</Button>
                        <span className="text-xs font-bold text-secondary">{focusIndex + 1} / {ayahCount}</span>
                        <Button variant="ghost" className="rounded-full" disabled={focusIndex >= ayahs.length - 1} onClick={() => setFocusIndex((current) => Math.min(ayahs.length - 1, current + 1))}>Next <ChevronRight className="h-4 w-4" /></Button>
                    </div>
                )}
            </main>

            <Footer />
            <TafseerDrawer ayah={selectedAyahForTafseer} isOpen={isTafseerOpen} onClose={() => setIsTafseerOpen(false)} />
            <Sheet open={Boolean(selectedAyahForNote)} onOpenChange={(open) => { if (!open) setSelectedAyahForNote(null); }}>
                <SheetContent className="w-[92vw] overflow-y-auto sm:max-w-md">
                    <SheetHeader className="border-b border-border px-5 pb-5 pt-6">
                        <SheetTitle className="flex items-center gap-2 font-serif text-2xl"><StickyNote className="h-5 w-5 text-secondary" /> Private reflection</SheetTitle>
                        <SheetDescription>{selectedAyahForNote ? `Ayah ${selectedAyahForNote.verse_key}. Stored only on this device.` : "Stored only on this device."}</SheetDescription>
                    </SheetHeader>
                    <div className="space-y-4 px-5 pb-8">
                        {selectedAyahForNote && <p lang="ar" dir="rtl" className="rounded-2xl bg-muted/55 p-4 font-arabic text-right text-2xl leading-[2]">{selectedAyahForNote.text_uthmani}</p>}
                        <label className="block text-sm font-bold" htmlFor="quran-private-note">Your note</label>
                        <textarea id="quran-private-note" value={noteDraft} onChange={(event) => setNoteDraft(event.target.value)} maxLength={1200} rows={8} placeholder="Write a thought, question or reminder…" className="w-full resize-y rounded-2xl border border-input bg-background px-4 py-3 text-sm leading-6 outline-none focus-visible:ring-2 focus-visible:ring-ring" />
                        <p className="text-right text-[10px] text-muted-foreground">{noteDraft.length}/1200</p>
                        <Button className="min-h-12 w-full rounded-xl" onClick={() => {
                            if (!selectedAyahForNote) return;
                            const key = selectedAyahForNote.verse_key;
                            const value = noteDraft.trim();
                            const next = { ...notes };
                            if (value) next[key] = value;
                            else delete next[key];
                            saveQuranNotes(next);
                            setNotes(next);
                            setSelectedAyahForNote(null);
                            toast({ title: value ? "Reflection saved" : "Empty note removed", description: "This note stays private on this device." });
                        }}>Save reflection</Button>
                        {selectedAyahForNote && notes[selectedAyahForNote.verse_key] && (
                            <Button variant="outline" className="min-h-11 w-full rounded-xl text-destructive" onClick={() => {
                                const next = { ...notes };
                                delete next[selectedAyahForNote.verse_key];
                                saveQuranNotes(next);
                                setNotes(next);
                                setSelectedAyahForNote(null);
                                toast({ title: "Reflection deleted" });
                            }}><Trash2 className="mr-2 h-4 w-4" /> Delete reflection</Button>
                        )}
                    </div>
                </SheetContent>
            </Sheet>
        </div>
    );
}

function ReaderSettings({
    preferences,
    setPreferences,
    audioLanguage,
    setAudioLanguage,
}: {
    preferences: ReturnType<typeof useQuranPreferences>["preferences"];
    setPreferences: ReturnType<typeof useQuranPreferences>["setPreferences"];
    audioLanguage: "ar" | "ur";
    setAudioLanguage: (language: "ar" | "ur") => void;
}) {
    return (
        <Sheet>
            <SheetTrigger asChild>
                <Button variant="ghost" size="icon" className="rounded-full" aria-label="Open Quran reading settings"><Settings2 className="h-5 w-5" /></Button>
            </SheetTrigger>
            <SheetContent className="w-[92vw] overflow-y-auto sm:max-w-md">
                <SheetHeader className="border-b border-border px-5 pb-5 pt-6">
                    <SheetTitle className="flex items-center gap-2 font-serif text-2xl"><SlidersHorizontal className="h-5 w-5 text-secondary" /> Reading space</SheetTitle>
                    <SheetDescription>Choose how the Quran appears and sounds. These preferences stay on your device.</SheetDescription>
                </SheetHeader>
                <div className="space-y-7 px-5 pb-8">
                    <SettingGroup title="Reading style" description="Flow is ideal for reading; Focus shows one ayah at a time.">
                        <div className="grid grid-cols-2 gap-2">
                            {(["flow", "focus"] as const).map((mode) => <button key={mode} onClick={() => setPreferences((current) => ({ ...current, readerMode: mode }))} className={cn("min-h-11 rounded-xl border text-sm font-bold capitalize", preferences.readerMode === mode ? "border-secondary bg-secondary text-secondary-foreground" : "border-border")}>{mode}</button>)}
                        </div>
                    </SettingGroup>

                    <SettingGroup title="Primary translation" description="Translations are supplied by the Quran Foundation API.">
                        <Select value={String(preferences.translationId)} onValueChange={(value) => setPreferences((current) => ({ ...current, translationId: Number(value), secondaryTranslationId: current.secondaryTranslationId === Number(value) ? null : current.secondaryTranslationId }))}>
                            <SelectTrigger className="h-11 w-full rounded-xl"><SelectValue /></SelectTrigger>
                            <SelectContent>{quranTranslationOptions.map((option) => <SelectItem key={option.id} value={String(option.id)}>{option.language} · {option.label}</SelectItem>)}</SelectContent>
                        </Select>
                    </SettingGroup>

                    <SettingGroup title="Second translation" description="Compare another trusted translation, or keep the page quieter.">
                        <Select value={preferences.secondaryTranslationId ? String(preferences.secondaryTranslationId) : "none"} onValueChange={(value) => setPreferences((current) => ({ ...current, secondaryTranslationId: value === "none" ? null : Number(value) }))}>
                            <SelectTrigger className="h-11 w-full rounded-xl"><SelectValue /></SelectTrigger>
                            <SelectContent>
                                <SelectItem value="none">None</SelectItem>
                                {quranTranslationOptions.filter((option) => option.id !== preferences.translationId).map((option) => <SelectItem key={option.id} value={String(option.id)}>{option.language} · {option.label}</SelectItem>)}
                            </SelectContent>
                        </Select>
                    </SettingGroup>

                    <div className="flex items-center justify-between gap-4 rounded-2xl border border-border p-4">
                        <div><p className="text-sm font-bold">Transliteration</p><p className="mt-1 text-xs leading-5 text-muted-foreground">Roman reading aid; it is not a translation.</p></div>
                        <Switch checked={preferences.showTransliteration} onCheckedChange={(checked) => setPreferences((current) => ({ ...current, showTransliteration: checked }))} aria-label="Show transliteration" />
                    </div>

                    <div className="rounded-2xl border border-border p-4">
                        <div className="flex items-center justify-between gap-4">
                            <div><p className="text-sm font-bold">Colour Tajweed</p><p className="mt-1 text-xs leading-5 text-muted-foreground">Highlights pronunciation rules on the Arabic text using Al Quran Cloud&apos;s Tajweed edition.</p></div>
                            <Switch checked={preferences.showTajweed} onCheckedChange={(checked) => setPreferences((current) => ({ ...current, showTajweed: checked }))} aria-label="Show colour Tajweed" />
                        </div>
                        {preferences.showTajweed && <div className="mt-4 border-t border-border pt-4"><TajweedLegend /><Link href="/guides/tajweed" className="mt-3 inline-flex text-xs font-bold text-secondary">Learn what the colours mean →</Link></div>}
                    </div>

                    <SettingGroup title={`Arabic size · ${preferences.arabicSize}px`} description="Adjust the Uthmani script without changing the Quran text.">
                        <input type="range" min="26" max="52" step="2" value={preferences.arabicSize} onChange={(event) => setPreferences((current) => ({ ...current, arabicSize: Number(event.target.value) }))} className="w-full accent-[var(--secondary)]" aria-label="Arabic text size" />
                    </SettingGroup>

                    <SettingGroup title={`Translation size · ${preferences.translationSize}px`} description="Change the meaning text independently from the Arabic.">
                        <input type="range" min="14" max="24" step="1" value={preferences.translationSize} onChange={(event) => setPreferences((current) => ({ ...current, translationSize: Number(event.target.value) }))} className="w-full accent-[var(--secondary)]" aria-label="Translation text size" />
                    </SettingGroup>

                    <SettingGroup title={`Transliteration size · ${preferences.transliterationSize}px`} description="Keep the Roman reading aid comfortable without enlarging everything else.">
                        <input type="range" min="12" max="22" step="1" value={preferences.transliterationSize} onChange={(event) => setPreferences((current) => ({ ...current, transliterationSize: Number(event.target.value) }))} className="w-full accent-[var(--secondary)]" aria-label="Transliteration text size" />
                    </SettingGroup>

                    <div className="flex items-center justify-between gap-4 rounded-2xl border border-border p-4">
                        <div><p className="text-sm font-bold">Keep screen awake</p><p className="mt-1 text-xs leading-5 text-muted-foreground">Prevent the display from sleeping during a reading session when your device supports it.</p></div>
                        <Switch checked={preferences.keepScreenAwake} onCheckedChange={(checked) => setPreferences((current) => ({ ...current, keepScreenAwake: checked }))} aria-label="Keep screen awake while reading" />
                    </div>

                    <SettingGroup title="Spacing" description="Comfortable adds breathing room; compact shows more at once.">
                        <div className="grid grid-cols-2 gap-2">
                            {(["comfortable", "compact"] as const).map((spacing) => <button key={spacing} onClick={() => setPreferences((current) => ({ ...current, spacing }))} className={cn("min-h-11 rounded-xl border text-sm font-bold capitalize", preferences.spacing === spacing ? "border-secondary bg-secondary text-secondary-foreground" : "border-border")}>{spacing}</button>)}
                        </div>
                    </SettingGroup>

                    <SettingGroup title="Audio sequence" description="Urdu mode plays Arabic first, then the Urdu meaning for each ayah.">
                        <div className="grid grid-cols-2 gap-2">
                            <button onClick={() => setAudioLanguage("ar")} className={cn("min-h-11 rounded-xl border text-sm font-bold", audioLanguage === "ar" ? "border-secondary bg-secondary text-secondary-foreground" : "border-border")}>Arabic</button>
                            <button onClick={() => setAudioLanguage("ur")} className={cn("min-h-11 rounded-xl border text-sm font-bold", audioLanguage === "ur" ? "border-secondary bg-secondary text-secondary-foreground" : "border-border")}>Arabic + Urdu</button>
                        </div>
                    </SettingGroup>
                </div>
            </SheetContent>
        </Sheet>
    );
}

function SettingGroup({ title, description, children }: { title: string; description: string; children: React.ReactNode }) {
    return <div><h3 className="text-sm font-bold">{title}</h3><p className="mb-3 mt-1 text-xs leading-5 text-muted-foreground">{description}</p>{children}</div>;
}
