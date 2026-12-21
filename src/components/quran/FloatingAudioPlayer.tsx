"use client";

import { useMemo, useState } from "react";
import { usePathname } from "next/navigation";
import * as DialogPrimitive from "@radix-ui/react-dialog";
import {
    BookOpenText,
    Check,
    ChevronDown,
    ChevronUp,
    Gauge,
    Headphones,
    Languages,
    Loader2,
    Pause,
    Play,
    Repeat2,
    Search,
    Settings2,
    SkipBack,
    SkipForward,
    Timer,
    X,
} from "lucide-react";
import {
    reciterList,
    useAudioPlayer,
    type QuranPlaybackRate,
    type QuranRepeatMode,
} from "@/components/providers/AudioPlayerContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

const playbackRates: QuranPlaybackRate[] = [0.75, 1, 1.25];
const repeatOptions: Array<{ value: QuranRepeatMode; label: string }> = [
    { value: "off", label: "Off" },
    { value: "ayah", label: "Repeat ayah" },
    { value: "range", label: "Ayah range" },
    { value: "surah", label: "Repeat surah" },
];
const sleepOptions = [15, 30, 60];

export function FloatingAudioPlayer() {
    const pathname = usePathname();
    const [expandedPath, setExpandedPath] = useState<string | null>(null);
    const [reciterDialogOpen, setReciterDialogOpen] = useState(false);
    const [toolsDialogOpen, setToolsDialogOpen] = useState(false);
    const [reciterQuery, setReciterQuery] = useState("");
    const {
        isPlaying,
        isLoading,
        audioError,
        currentSurahId,
        currentSurahName,
        activeVerseKey,
        currentSurahAyahCount,
        playlistName,
        playlistPosition,
        playlistLength,
        reciterId,
        audioLanguage,
        playbackRate,
        repeatMode,
        repeatRange,
        sleepTimerMinutes,
        setAudioLanguage,
        setReciterId,
        setPlaybackRate,
        setRepeatMode,
        setRepeatRange,
        setSleepTimer,
        skipVerse,
        togglePlay,
        stopAudio,
        playbackProgress,
        seekToPercent,
    } = useAudioPlayer();

    const filteredReciters = useMemo(() => {
        const query = reciterQuery.trim().toLocaleLowerCase();
        if (!query) return reciterList;
        return reciterList.filter((reciter) => `${reciter.name} ${reciter.style}`.toLocaleLowerCase().includes(query));
    }, [reciterQuery]);

    if (!currentSurahId) return null;

    const expanded = expandedPath === pathname;
    const selectedReciter = reciterList.find((reciter) => reciter.id === reciterId) ?? reciterList[0];
    const ayahNumber = activeVerseKey?.split(":")[1];

    const handleProgressBarClick = (event: React.MouseEvent<HTMLDivElement>) => {
        const rect = event.currentTarget.getBoundingClientRect();
        seekToPercent(((event.clientX - rect.left) / rect.width) * 100);
    };

    const handleProgressKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
        if (!["ArrowLeft", "ArrowRight", "ArrowDown", "ArrowUp", "Home", "End"].includes(event.key)) return;
        event.preventDefault();
        if (event.key === "Home") seekToPercent(0);
        else if (event.key === "End") seekToPercent(99.9);
        else {
            const direction = event.key === "ArrowRight" || event.key === "ArrowUp" ? 1 : -1;
            seekToPercent(Math.max(0, Math.min(99.9, playbackProgress + direction * 5)));
        }
    };

    return (
        <div className="pointer-events-none fixed inset-x-0 bottom-[4.65rem] z-[60] px-3 md:bottom-6 md:px-4">
            <div className="group pointer-events-auto relative mx-auto max-w-2xl overflow-hidden rounded-2xl border border-border/70 bg-card/96 p-3 pt-4 shadow-2xl backdrop-blur-2xl sm:p-4">
                <div
                    className="absolute inset-x-0 top-0 flex h-5 cursor-pointer items-start bg-transparent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-primary"
                    onClick={handleProgressBarClick}
                    onKeyDown={handleProgressKeyDown}
                    role="slider"
                    tabIndex={0}
                    aria-label="Recitation progress"
                    aria-valuemin={0}
                    aria-valuemax={100}
                    aria-valuenow={Math.round(playbackProgress)}
                    aria-valuetext={`${Math.round(playbackProgress)} percent`}
                >
                    <div className="h-1 w-full bg-muted transition-all duration-300 group-hover:h-1.5">
                        <div className="h-full rounded-r-full bg-secondary transition-all duration-150" style={{ width: `${playbackProgress}%` }} />
                    </div>
                </div>

                <div className="mt-1 flex items-center gap-2">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-secondary/20 bg-secondary/10 text-secondary">
                        <BookOpenText className="h-5 w-5" />
                    </div>
                    <div className="min-w-0 flex-1" aria-live="polite">
                        <h4 className="truncate font-serif text-sm font-semibold leading-tight text-foreground">
                            {playlistName ? `${playlistName} · ${currentSurahName}` : currentSurahName}
                        </h4>
                        <p className="mt-0.5 truncate text-[9px] font-bold uppercase tracking-[0.1em] text-muted-foreground">
                            {ayahNumber ? `Ayah ${ayahNumber}` : "Preparing"} · {selectedReciter.name}
                            {audioLanguage === "ur" ? " · Arabic + Urdu" : " · Arabic"}
                            {playlistName ? ` · ${playlistPosition}/${playlistLength}` : ""}
                        </p>
                    </div>

                    {!expanded && (
                        <Button size="icon" className="h-11 w-11 shrink-0 rounded-full bg-secondary text-secondary-foreground shadow-md hover:bg-secondary/90" onClick={togglePlay} disabled={isLoading} aria-label={isPlaying ? "Pause recitation" : "Play recitation"}>
                            {isLoading ? <Loader2 className="h-5 w-5 animate-spin" /> : isPlaying ? <Pause className="h-5 w-5 fill-current" /> : <Play className="ml-0.5 h-5 w-5 fill-current" />}
                        </Button>
                    )}
                    <Button type="button" size="icon" variant="ghost" className="h-11 w-11 shrink-0 rounded-full" onClick={() => setExpandedPath((current) => current === pathname ? null : pathname)} aria-label={expanded ? "Collapse recitation player" : "Expand recitation player"} aria-expanded={expanded}>
                        {expanded ? <ChevronDown className="h-5 w-5" /> : <ChevronUp className="h-5 w-5" />}
                    </Button>
                    <Button type="button" size="icon" variant="ghost" className="h-11 w-11 shrink-0 rounded-full hover:bg-destructive/10 hover:text-destructive" onClick={stopAudio} aria-label="Close recitation player"><X className="h-4 w-4" /></Button>
                </div>

                {expanded && (
                    <div className="mt-3 space-y-3 border-t border-border/70 pt-3">
                        <div className="flex items-center justify-center gap-3" role="group" aria-label="Recitation controls">
                            <Button size="icon" variant="ghost" className="h-11 w-11 rounded-full" onClick={() => skipVerse(-1)} aria-label="Previous ayah"><SkipBack className="h-4 w-4" /></Button>
                            <Button size="icon" className="h-12 w-12 rounded-full bg-secondary text-secondary-foreground shadow-lg hover:bg-secondary/90" onClick={togglePlay} disabled={isLoading} aria-label={isPlaying ? "Pause recitation" : "Play recitation"}>
                                {isLoading ? <Loader2 className="h-5 w-5 animate-spin" /> : isPlaying ? <Pause className="h-5 w-5 fill-current" /> : <Play className="ml-0.5 h-5 w-5 fill-current" />}
                            </Button>
                            <Button size="icon" variant="ghost" className="h-11 w-11 rounded-full" onClick={() => skipVerse(1)} aria-label="Next ayah"><SkipForward className="h-4 w-4" /></Button>
                        </div>

                        <div className="grid grid-cols-[1fr_auto] gap-2">
                            <DialogPrimitive.Root open={reciterDialogOpen} onOpenChange={setReciterDialogOpen}>
                                <DialogPrimitive.Trigger asChild>
                                    <Button type="button" variant="outline" aria-label={`Choose Arabic reciter. Current reciter: ${selectedReciter.name}`} className="min-h-12 min-w-0 justify-start gap-2 rounded-xl border-border/70 bg-background/60 px-3 text-left shadow-none">
                                        <Headphones className="h-4 w-4 shrink-0 text-secondary" />
                                        <span className="min-w-0 flex-1"><span className="block truncate text-[11px] font-bold leading-tight">{selectedReciter.name}</span><span className="mt-0.5 block truncate text-[9px] font-normal leading-tight text-muted-foreground">{selectedReciter.style}</span></span>
                                        <ChevronUp className="h-4 w-4 shrink-0 text-muted-foreground" />
                                    </Button>
                                </DialogPrimitive.Trigger>
                                <DialogPrimitive.Portal>
                                    <DialogPrimitive.Overlay className="fixed inset-0 z-[100] bg-black/55 backdrop-blur-sm data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0" />
                                    <DialogPrimitive.Content className="fixed inset-x-3 bottom-[5.4rem] z-[110] flex max-h-[calc(100dvh-7rem)] flex-col overflow-hidden rounded-3xl border border-border bg-card shadow-2xl outline-none data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:slide-out-to-bottom-4 data-[state=open]:slide-in-from-bottom-4 sm:bottom-auto sm:left-1/2 sm:right-auto sm:top-1/2 sm:w-[min(30rem,calc(100vw-2rem))] sm:-translate-x-1/2 sm:-translate-y-1/2">
                                        <div className="border-b border-border px-5 pb-4 pt-4">
                                            <div className="flex items-start justify-between gap-4">
                                                <div><DialogPrimitive.Title className="font-serif text-xl font-semibold text-foreground">Choose a reciter</DialogPrimitive.Title><DialogPrimitive.Description className="mt-1 text-xs leading-5 text-muted-foreground">Playback continues from the current ayah in the selected voice.</DialogPrimitive.Description></div>
                                                <DialogPrimitive.Close asChild><Button type="button" variant="ghost" size="icon" className="h-10 w-10 shrink-0 rounded-full" aria-label="Close reciter selection"><X className="h-4 w-4" /></Button></DialogPrimitive.Close>
                                            </div>
                                            <div className="relative mt-3"><Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" /><Input value={reciterQuery} onChange={(event) => setReciterQuery(event.target.value)} className="h-11 rounded-xl pl-9" placeholder="Search reciters" aria-label="Search reciters" /></div>
                                        </div>
                                        <div className="overscroll-contain overflow-y-auto p-2">
                                            {filteredReciters.map((reciter) => {
                                                const isSelected = reciter.id === reciterId;
                                                return (
                                                    <button key={reciter.id} type="button" aria-pressed={isSelected} onClick={() => { setReciterId(reciter.id); setReciterDialogOpen(false); }} className="flex min-h-14 w-full items-center gap-3 rounded-2xl px-3 py-2.5 text-left transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary">
                                                        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-secondary/20 bg-secondary/10 text-secondary"><Headphones className="h-4 w-4" /></span>
                                                        <span className="min-w-0 flex-1"><span className="block text-sm font-bold leading-5 text-foreground">{reciter.name}</span><span className="block text-xs leading-5 text-muted-foreground">{reciter.style}</span></span>
                                                        {isSelected && <Check className="h-5 w-5 shrink-0 text-secondary" aria-hidden="true" />}
                                                    </button>
                                                );
                                            })}
                                            {!filteredReciters.length && <p className="px-4 py-10 text-center text-sm text-muted-foreground">No reciter matches that search.</p>}
                                        </div>
                                    </DialogPrimitive.Content>
                                </DialogPrimitive.Portal>
                            </DialogPrimitive.Root>

                            <DialogPrimitive.Root open={toolsDialogOpen} onOpenChange={setToolsDialogOpen}>
                                <DialogPrimitive.Trigger asChild><Button type="button" variant="outline" size="icon" className="h-12 w-12 rounded-xl" aria-label="Open playback tools"><Settings2 className="h-5 w-5" /></Button></DialogPrimitive.Trigger>
                                <DialogPrimitive.Portal>
                                    <DialogPrimitive.Overlay className="fixed inset-0 z-[100] bg-black/55 backdrop-blur-sm data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0" />
                                    <DialogPrimitive.Content className="fixed inset-x-3 bottom-[5.4rem] z-[110] max-h-[calc(100dvh-7rem)] overflow-y-auto rounded-3xl border border-border bg-card p-5 shadow-2xl outline-none data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:slide-out-to-bottom-4 data-[state=open]:slide-in-from-bottom-4 sm:bottom-auto sm:left-1/2 sm:right-auto sm:top-1/2 sm:w-[min(30rem,calc(100vw-2rem))] sm:-translate-x-1/2 sm:-translate-y-1/2">
                                        <div className="flex items-start justify-between gap-4">
                                            <div><DialogPrimitive.Title className="font-serif text-xl font-semibold text-foreground">Playback tools</DialogPrimitive.Title><DialogPrimitive.Description className="mt-1 text-xs leading-5 text-muted-foreground">Adjust listening without leaving the Quran.</DialogPrimitive.Description></div>
                                            <DialogPrimitive.Close asChild><Button type="button" variant="ghost" size="icon" className="h-10 w-10 shrink-0 rounded-full" aria-label="Close playback tools"><X className="h-4 w-4" /></Button></DialogPrimitive.Close>
                                        </div>

                                        <PlayerSetting icon={Gauge} title="Playback speed" description="Slower for study, faster for review."><div className="grid grid-cols-3 gap-2">{playbackRates.map((rate) => <OptionButton key={rate} selected={playbackRate === rate} onClick={() => setPlaybackRate(rate)}>{rate}×</OptionButton>)}</div></PlayerSetting>
                                        <PlayerSetting icon={Repeat2} title="Repeat" description="Repeat one ayah, a memorisation range or the complete surah.">
                                            <div className="grid grid-cols-2 gap-2">{repeatOptions.map((option) => <OptionButton key={option.value} selected={repeatMode === option.value} onClick={() => setRepeatMode(option.value)}>{option.label}</OptionButton>)}</div>
                                            {repeatMode === "range" && (
                                                <div className="mt-3 grid grid-cols-2 gap-3 rounded-2xl border border-border bg-background/45 p-3">
                                                    <label className="text-xs font-bold text-foreground">Start ayah
                                                        <Input type="number" inputMode="numeric" min={1} max={currentSurahAyahCount || undefined} value={repeatRange.start} onChange={(event) => setRepeatRange(Number(event.target.value), repeatRange.end)} className="mt-1.5 h-11 rounded-xl" />
                                                    </label>
                                                    <label className="text-xs font-bold text-foreground">End ayah
                                                        <Input type="number" inputMode="numeric" min={repeatRange.start} max={currentSurahAyahCount || undefined} value={repeatRange.end} onChange={(event) => setRepeatRange(repeatRange.start, Number(event.target.value))} className="mt-1.5 h-11 rounded-xl" />
                                                    </label>
                                                    <p className="col-span-2 text-[10px] leading-4 text-muted-foreground">The range loops continuously. Current surah: {currentSurahAyahCount || "loading"} ayahs.</p>
                                                </div>
                                            )}
                                        </PlayerSetting>
                                        <PlayerSetting icon={Timer} title="Sleep timer" description="Pause recitation automatically.">
                                            <div className="grid grid-cols-4 gap-2"><OptionButton selected={sleepTimerMinutes === null} onClick={() => setSleepTimer(null)}>Off</OptionButton>{sleepOptions.map((minutes) => <OptionButton key={minutes} selected={sleepTimerMinutes === minutes} onClick={() => setSleepTimer(minutes)}>{minutes}m</OptionButton>)}</div>
                                        </PlayerSetting>
                                    </DialogPrimitive.Content>
                                </DialogPrimitive.Portal>
                            </DialogPrimitive.Root>
                        </div>

                        <div className="grid grid-cols-2 gap-1 rounded-xl bg-muted/70 p-1" role="group" aria-label="Recitation language">
                            <button type="button" onClick={() => setAudioLanguage("ar")} aria-pressed={audioLanguage === "ar"} className={cn("flex min-h-10 items-center justify-center gap-2 rounded-lg px-3 text-xs font-bold transition", audioLanguage === "ar" ? "bg-card text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground")}><Headphones className="h-3.5 w-3.5" /> Arabic only</button>
                            <button type="button" onClick={() => setAudioLanguage("ur")} aria-pressed={audioLanguage === "ur"} className={cn("flex min-h-10 items-center justify-center gap-2 rounded-lg px-3 text-xs font-bold transition", audioLanguage === "ur" ? "bg-card text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground")}><Languages className="h-3.5 w-3.5" /> Arabic + Urdu</button>
                        </div>
                    </div>
                )}

                {audioError && <p role="alert" className="mt-2 px-1 text-xs font-medium text-destructive">{audioError}</p>}
            </div>
        </div>
    );
}

function PlayerSetting({ icon: Icon, title, description, children }: { icon: typeof Gauge; title: string; description: string; children: React.ReactNode }) {
    return (
        <section className="mt-5 border-t border-border pt-5">
            <div className="flex items-start gap-3"><span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-secondary/10 text-secondary"><Icon className="h-4 w-4" /></span><div><h3 className="text-sm font-bold text-foreground">{title}</h3><p className="mt-0.5 text-xs leading-5 text-muted-foreground">{description}</p></div></div>
            <div className="mt-3">{children}</div>
        </section>
    );
}

function OptionButton({ selected, onClick, children }: { selected: boolean; onClick: () => void; children: React.ReactNode }) {
    return <button type="button" aria-pressed={selected} onClick={onClick} className={cn("min-h-11 rounded-xl border px-2 text-xs font-bold transition-colors", selected ? "border-secondary bg-secondary text-secondary-foreground" : "border-border bg-background/50 text-foreground hover:border-secondary/50")}>{children}</button>;
}
