"use client";

import React, { createContext, useContext, useEffect, useRef, useState } from "react";
import { getSurahRecitation, VerseAudioFile } from "@/lib/api/quran";
import {
    readQuranListeningProgress,
    saveQuranListeningProgress,
    type QuranListeningProgress,
} from "@/lib/quran-progress";

export interface QuranPlaylistChapter {
    surahId: number;
    name: string;
}

export type QuranPlaybackRate = 0.75 | 1 | 1.25;
export type QuranRepeatMode = "off" | "ayah" | "range" | "surah";
export interface QuranRepeatRange { start: number; end: number }

interface AudioPlayerContextType {
    isPlaying: boolean;
    isLoading: boolean;
    audioError: string | null;
    currentSurahId: number | null;
    currentSurahName: string;
    activeVerseKey: string | null;
    activeWordPosition: number | null;
    currentSurahAyahCount: number;
    playlistName: string | null;
    playlistPosition: number;
    playlistLength: number;
    reciterId: number;
    audioLanguage: "ar" | "ur";
    playbackRate: QuranPlaybackRate;
    repeatMode: QuranRepeatMode;
    repeatRange: QuranRepeatRange;
    sleepTimerMinutes: number | null;
    setAudioLanguage: (lang: "ar" | "ur") => void;
    setReciterId: (id: number) => void;
    setPlaybackRate: (rate: QuranPlaybackRate) => void;
    setRepeatMode: (mode: QuranRepeatMode) => void;
    setRepeatRange: (start: number, end: number) => void;
    setSleepTimer: (minutes: number | null) => void;
    playSurah: (surahId: number, surahName: string) => void;
    playAyah: (surahId: number, surahName: string, verseIndex: number) => void;
    playPlaylist: (name: string, chapters: QuranPlaylistChapter[]) => void;
    resumeListening: (progress: QuranListeningProgress) => void;
    skipVerse: (direction: -1 | 1) => void;
    pauseAudio: () => void;
    resumeAudio: () => void;
    stopAudio: () => void;
    togglePlay: () => void;
    playbackProgress: number;
    seekToPercent: (percent: number) => void;
}

const AudioPlayerContext = createContext<AudioPlayerContextType | undefined>(undefined);
const AUDIO_SETTINGS_KEY = "fj_quran_audio_settings_v1";

// Stable app IDs; the verified audio editions are mapped in quran.ts.
export const reciterList = [
    { id: 7, name: "Mishary Rashid Alafasy", style: "Clear · Murattal" },
    { id: 3, name: "Abdul Rahman Al-Sudais", style: "Haram · Murattal" },
    { id: 1, name: "Abdul Basit Abdul Samad", style: "Measured · Murattal" },
    { id: 8, name: "Mahmoud Khalil Al-Husary", style: "Precise · Teaching friendly" },
    { id: 9, name: "Mohamed Siddiq Al-Minshawi", style: "Reflective · Murattal" },
    { id: 10, name: "Al-Minshawi (Mujawwad)", style: "Melodic · Mujawwad" },
    { id: 11, name: "Saud Al-Shuraim", style: "Haram · Murattal" },
    { id: 12, name: "Ahmed Al-Ajamy", style: "Warm · Murattal" },
    { id: 13, name: "Muhammad Ayyoub", style: "Madinah · Murattal" },
    { id: 14, name: "Ali Al-Hudhaify", style: "Madinah · Precise" },
    { id: 15, name: "Muhammad Jibreel", style: "Measured · Murattal" },
    { id: 16, name: "Ayman Suwaid", style: "Tajweed · Teaching friendly" },
    { id: 17, name: "Maher Al-Muaiqly", style: "Haram · Murattal" },
    { id: 18, name: "Abu Bakr Al-Shatri", style: "Warm · Murattal" },
];

export function AudioPlayerProvider({ children }: { children: React.ReactNode }) {
    const [isPlaying, setIsPlaying] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const [audioError, setAudioError] = useState<string | null>(null);
    const [currentSurahId, setCurrentSurahId] = useState<number | null>(null);
    const [currentSurahName, setCurrentSurahName] = useState("");
    const [activeVerseKey, setActiveVerseKey] = useState<string | null>(null);
    const [activeWordPosition, setActiveWordPosition] = useState<number | null>(null);
    const [currentSurahAyahCount, setCurrentSurahAyahCount] = useState(0);
    const [reciterId, setReciterIdState] = useState(7);
    const [audioLanguage, setAudioLanguageState] = useState<"ar" | "ur">("ar");
    const [playbackRate, setPlaybackRateState] = useState<QuranPlaybackRate>(1);
    const [repeatMode, setRepeatModeState] = useState<QuranRepeatMode>("off");
    const [repeatRange, setRepeatRangeState] = useState<QuranRepeatRange>({ start: 1, end: 3 });
    const [sleepTimerMinutes, setSleepTimerMinutes] = useState<number | null>(null);
    const [playbackProgress, setPlaybackProgress] = useState(0);
    const [playlistName, setPlaylistName] = useState<string | null>(null);
    const [playlistPosition, setPlaylistPosition] = useState(0);
    const [playlistLength, setPlaylistLength] = useState(0);

    const arabicAudioRef = useRef<HTMLAudioElement | null>(null);
    const urduAudioRef = useRef<HTMLAudioElement | null>(null);
    const verseAudiosRef = useRef<VerseAudioFile[]>([]);
    const verseIndexRef = useRef(0);
    const isPlayingRef = useRef(false);
    const isPlayingUrduRef = useRef(false);
    const audioLanguageRef = useRef<"ar" | "ur">("ar");
    const currentSurahIdRef = useRef<number | null>(null);
    const currentSurahNameRef = useRef("");
    const reciterIdRef = useRef(7);
    const playbackRateRef = useRef<QuranPlaybackRate>(1);
    const repeatModeRef = useRef<QuranRepeatMode>("off");
    const repeatRangeRef = useRef<QuranRepeatRange>({ start: 1, end: 3 });
    const sleepTimerRef = useRef<number | null>(null);
    const requestIdRef = useRef(0);
    const seekFractionRef = useRef<number | null>(null);
    const mountedRef = useRef(true);
    const playlistRef = useRef<QuranPlaylistChapter[]>([]);
    const playlistIndexRef = useRef(0);
    const advancePlaylistRef = useRef<() => boolean>(() => false);
    const lastProgressSaveRef = useRef(0);

    const updatePlaying = (value: boolean) => {
        isPlayingRef.current = value;
        if (mountedRef.current) setIsPlaying(value);
    };

    const updateActiveVerse = (index: number) => {
        const verse = verseAudiosRef.current[index];
        verseIndexRef.current = index;
        if (mountedRef.current) {
            setActiveVerseKey(verse?.verseKey ?? null);
            setActiveWordPosition(null);
        }
    };

    const saveListeningProgress = (fraction = 0) => {
        const surahId = currentSurahIdRef.current;
        const verse = verseAudiosRef.current[verseIndexRef.current];
        if (!surahId || !verse) return;
        const ayahId = Number(verse.verseKey.split(":")[1]);
        if (!Number.isInteger(ayahId) || ayahId < 1) return;
        saveQuranListeningProgress({
            surahId,
            surahName: currentSurahNameRef.current,
            ayahId,
            verseFraction: Math.max(0, Math.min(0.999, fraction)),
            reciterId: reciterIdRef.current,
            audioLanguage: audioLanguageRef.current,
            updatedAt: new Date().toISOString(),
        });
    };

    const playArabicVerse = (index: number, shouldPlay = true, fraction = 0) => {
        const audio = arabicAudioRef.current;
        const verse = verseAudiosRef.current[index];
        if (!audio || !verse) {
            if (advancePlaylistRef.current()) return;
            updatePlaying(false);
            if (mountedRef.current) setPlaybackProgress(100);
            return;
        }

        isPlayingUrduRef.current = false;
        if (urduAudioRef.current) {
            urduAudioRef.current.pause();
            urduAudioRef.current.removeAttribute("src");
        }
        updateActiveVerse(index);
        seekFractionRef.current = Math.max(0, Math.min(1, fraction));
        audio.src = verse.audioUrl;
        audio.load();

        if (shouldPlay) {
            setIsLoading(true);
            audio.play().catch((error) => {
                console.error("Arabic recitation playback failed:", error);
                setAudioError("The recitation could not start. Check your connection and try again.");
                setIsLoading(false);
                updatePlaying(false);
            });
        }
    };

    const playUrduTranslation = () => {
        const verse = verseAudiosRef.current[verseIndexRef.current];
        const urduAudio = urduAudioRef.current;
        if (!verse || !urduAudio) {
            playArabicVerse(verseIndexRef.current + 1, true);
            return;
        }

        isPlayingUrduRef.current = true;
        setActiveWordPosition(null);
        urduAudio.src = `https://cdn.islamic.network/quran/audio/64/ur.khan/${verse.globalAyahId}.mp3`;
        urduAudio.load();
        setIsLoading(true);
        urduAudio.play().catch((error) => {
            console.error("Urdu translation playback failed:", error);
            isPlayingUrduRef.current = false;
            // One missing translation file should not stop the full recitation.
            playArabicVerse(verseIndexRef.current + 1, true);
        });
    };

    const playAfterCompletedAyah = () => {
        if (repeatModeRef.current === "ayah") {
            playArabicVerse(verseIndexRef.current, true);
            return;
        }

        if (repeatModeRef.current === "range") {
            const total = verseAudiosRef.current.length;
            const start = Math.max(1, Math.min(total, repeatRangeRef.current.start));
            const end = Math.max(start, Math.min(total, repeatRangeRef.current.end));
            const currentAyah = verseIndexRef.current + 1;
            playArabicVerse(currentAyah < start || currentAyah >= end ? start - 1 : verseIndexRef.current + 1, true);
            return;
        }

        const nextIndex = verseIndexRef.current + 1;
        if (nextIndex < verseAudiosRef.current.length) {
            playArabicVerse(nextIndex, true);
            return;
        }

        if (repeatModeRef.current === "surah" && verseAudiosRef.current.length) {
            playArabicVerse(0, true);
            return;
        }

        if (advancePlaylistRef.current()) return;
        updatePlaying(false);
        if (mountedRef.current) setPlaybackProgress(100);
    };

    useEffect(() => {
        mountedRef.current = true;
        const arabicAudio = new Audio();
        const urduAudio = new Audio();
        arabicAudio.preload = "auto";
        urduAudio.preload = "auto";
        arabicAudioRef.current = arabicAudio;
        urduAudioRef.current = urduAudio;

        try {
            const stored = JSON.parse(localStorage.getItem(AUDIO_SETTINGS_KEY) || "null") as {
                playbackRate?: unknown;
                repeatMode?: unknown;
                repeatRange?: Partial<QuranRepeatRange>;
            } | null;
            const storedRate = stored?.playbackRate;
            const storedRepeat = stored?.repeatMode;
            if (storedRate === 0.75 || storedRate === 1 || storedRate === 1.25) {
                playbackRateRef.current = storedRate;
                setPlaybackRateState(storedRate);
                arabicAudio.playbackRate = storedRate;
                urduAudio.playbackRate = storedRate;
            }
            if (storedRepeat === "ayah" || storedRepeat === "range" || storedRepeat === "surah" || storedRepeat === "off") {
                repeatModeRef.current = storedRepeat;
                setRepeatModeState(storedRepeat);
            }
            const storedStart = stored?.repeatRange?.start;
            const storedEnd = stored?.repeatRange?.end;
            if (Number.isInteger(storedStart) && Number.isInteger(storedEnd) && storedStart! >= 1 && storedEnd! >= storedStart!) {
                const nextRange = { start: storedStart!, end: storedEnd! };
                repeatRangeRef.current = nextRange;
                setRepeatRangeState(nextRange);
            }
        } catch {
            localStorage.removeItem(AUDIO_SETTINGS_KEY);
        }

        const savedListening = readQuranListeningProgress();
        if (savedListening) {
            reciterIdRef.current = savedListening.reciterId;
            audioLanguageRef.current = savedListening.audioLanguage;
            setReciterIdState(savedListening.reciterId);
            setAudioLanguageState(savedListening.audioLanguage);
        }

        const onArabicPlaying = () => {
            setIsLoading(false);
            setAudioError(null);
            updatePlaying(true);
        };
        const onArabicPause = () => {
            if (!isPlayingUrduRef.current && !arabicAudio.ended) updatePlaying(false);
        };
        const onArabicCanPlay = () => {
            const fraction = seekFractionRef.current;
            if (fraction !== null && Number.isFinite(arabicAudio.duration)) {
                arabicAudio.currentTime = fraction * arabicAudio.duration;
                seekFractionRef.current = null;
            }
            setIsLoading(false);
        };
        const onArabicTimeUpdate = () => {
            const total = verseAudiosRef.current.length;
            if (!total) return;
            const verseFraction = Number.isFinite(arabicAudio.duration) && arabicAudio.duration > 0
                ? arabicAudio.currentTime / arabicAudio.duration
                : 0;
            setPlaybackProgress(((verseIndexRef.current + verseFraction) / total) * 100);

            const now = Date.now();
            if (now - lastProgressSaveRef.current >= 4_000) {
                lastProgressSaveRef.current = now;
                saveListeningProgress(verseFraction);
            }

            const weights = verseAudiosRef.current[verseIndexRef.current]?.wordWeights ?? [];
            if (weights.length && Number.isFinite(verseFraction)) {
                const totalWeight = weights.reduce((sum, weight) => sum + weight, 0);
                const elapsedWeight = Math.max(0, Math.min(0.999999, verseFraction)) * totalWeight;
                let runningWeight = 0;
                let position = weights.length;
                for (let index = 0; index < weights.length; index += 1) {
                    runningWeight += weights[index];
                    if (elapsedWeight < runningWeight) {
                        position = index + 1;
                        break;
                    }
                }
                setActiveWordPosition((current) => current === position ? current : position);
            }
        };
        const onArabicEnded = () => {
            if (audioLanguageRef.current === "ur") playUrduTranslation();
            else playAfterCompletedAyah();
        };
        const onArabicError = () => {
            if (!verseAudiosRef.current.length || currentSurahIdRef.current === null) return;
            setIsLoading(false);
            setAudioError("This recitation file is temporarily unavailable.");
            updatePlaying(false);
        };
        const onUrduPlaying = () => {
            setIsLoading(false);
            updatePlaying(true);
        };
        const onUrduEnded = () => {
            isPlayingUrduRef.current = false;
            playAfterCompletedAyah();
        };
        const onUrduError = () => {
            isPlayingUrduRef.current = false;
            playAfterCompletedAyah();
        };
        const onWaiting = () => setIsLoading(true);

        arabicAudio.addEventListener("playing", onArabicPlaying);
        arabicAudio.addEventListener("pause", onArabicPause);
        arabicAudio.addEventListener("canplay", onArabicCanPlay);
        arabicAudio.addEventListener("timeupdate", onArabicTimeUpdate);
        arabicAudio.addEventListener("ended", onArabicEnded);
        arabicAudio.addEventListener("error", onArabicError);
        arabicAudio.addEventListener("waiting", onWaiting);
        urduAudio.addEventListener("playing", onUrduPlaying);
        urduAudio.addEventListener("ended", onUrduEnded);
        urduAudio.addEventListener("error", onUrduError);
        urduAudio.addEventListener("waiting", onWaiting);

        return () => {
            mountedRef.current = false;
            requestIdRef.current += 1;
            arabicAudio.pause();
            urduAudio.pause();
            if (sleepTimerRef.current) window.clearTimeout(sleepTimerRef.current);
            arabicAudio.removeEventListener("playing", onArabicPlaying);
            arabicAudio.removeEventListener("pause", onArabicPause);
            arabicAudio.removeEventListener("canplay", onArabicCanPlay);
            arabicAudio.removeEventListener("timeupdate", onArabicTimeUpdate);
            arabicAudio.removeEventListener("ended", onArabicEnded);
            arabicAudio.removeEventListener("error", onArabicError);
            arabicAudio.removeEventListener("waiting", onWaiting);
            urduAudio.removeEventListener("playing", onUrduPlaying);
            urduAudio.removeEventListener("ended", onUrduEnded);
            urduAudio.removeEventListener("error", onUrduError);
            urduAudio.removeEventListener("waiting", onWaiting);
        };
        // Audio element listeners are installed once and use refs for current state.
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    const loadRecitation = async (
        surahId: number,
        surahName: string,
        selectedReciterId: number,
        options: { shouldPlay: boolean; verseIndex?: number; verseFraction?: number } = { shouldPlay: true },
    ) => {
        const requestId = ++requestIdRef.current;
        setIsLoading(true);
        setAudioError(null);

        try {
            const data = await getSurahRecitation(surahId, selectedReciterId);
            if (requestId !== requestIdRef.current || !mountedRef.current) return;
            if (!data.verseAudios.length) throw new Error("No recitation files returned");

            verseAudiosRef.current = data.verseAudios;
            setCurrentSurahAyahCount(data.verseAudios.length);
            currentSurahIdRef.current = surahId;
            currentSurahNameRef.current = surahName;
            setCurrentSurahId(surahId);
            setCurrentSurahName(surahName);
            const nextIndex = Math.min(options.verseIndex ?? 0, data.verseAudios.length - 1);
            playArabicVerse(nextIndex, options.shouldPlay, options.verseFraction ?? 0);
            if (!options.shouldPlay) setIsLoading(false);
        } catch (error) {
            if (requestId !== requestIdRef.current || !mountedRef.current) return;
            console.error("Failed to load Surah recitation:", error);
            setAudioError("Recitation is temporarily unavailable. Please check your connection and retry.");
            setIsLoading(false);
            updatePlaying(false);
        }
    };

    advancePlaylistRef.current = () => {
        const nextIndex = playlistIndexRef.current + 1;
        const nextChapter = playlistRef.current[nextIndex];
        if (!nextChapter) {
            playlistRef.current = [];
            playlistIndexRef.current = 0;
            setPlaylistName(null);
            setPlaylistPosition(0);
            setPlaylistLength(0);
            return false;
        }
        playlistIndexRef.current = nextIndex;
        setPlaylistPosition(nextIndex + 1);
        void loadRecitation(nextChapter.surahId, nextChapter.name, reciterIdRef.current, { shouldPlay: true });
        return true;
    };

    const clearPlaylist = () => {
        playlistRef.current = [];
        playlistIndexRef.current = 0;
        setPlaylistName(null);
        setPlaylistPosition(0);
        setPlaylistLength(0);
    };

    const pauseAudio = () => {
        updatePlaying(false);
        arabicAudioRef.current?.pause();
        urduAudioRef.current?.pause();
    };

    const resumeAudio = () => {
        const activeAudio = isPlayingUrduRef.current ? urduAudioRef.current : arabicAudioRef.current;
        if (!activeAudio?.src) return;
        setIsLoading(true);
        activeAudio.play().catch((error) => {
            console.error("Playback resume failed:", error);
            setAudioError("The recitation could not resume. Please try again.");
            setIsLoading(false);
            updatePlaying(false);
        });
    };

    const playSurah = (surahId: number, surahName: string) => {
        if (!arabicAudioRef.current) return;
        clearPlaylist();
        if (currentSurahIdRef.current === surahId && verseAudiosRef.current.length) {
            resumeAudio();
            return;
        }
        void loadRecitation(surahId, surahName, reciterIdRef.current, { shouldPlay: true });
    };

    const playAyah = (surahId: number, surahName: string, verseIndex: number) => {
        clearPlaylist();
        const safeIndex = Math.max(0, verseIndex);
        if (currentSurahIdRef.current === surahId && verseAudiosRef.current.length) {
            playArabicVerse(Math.min(safeIndex, verseAudiosRef.current.length - 1), true);
            return;
        }
        void loadRecitation(surahId, surahName, reciterIdRef.current, {
            shouldPlay: true,
            verseIndex: safeIndex,
        });
    };

    const playPlaylist = (name: string, chapters: QuranPlaylistChapter[]) => {
        if (!arabicAudioRef.current || !chapters.length) return;
        playlistRef.current = chapters;
        playlistIndexRef.current = 0;
        setPlaylistName(name);
        setPlaylistPosition(1);
        setPlaylistLength(chapters.length);
        const first = chapters[0];
        void loadRecitation(first.surahId, first.name, reciterIdRef.current, { shouldPlay: true });
    };

    const resumeListening = (progress: QuranListeningProgress) => {
        clearPlaylist();
        reciterIdRef.current = progress.reciterId;
        audioLanguageRef.current = progress.audioLanguage;
        setReciterIdState(progress.reciterId);
        setAudioLanguageState(progress.audioLanguage);
        void loadRecitation(progress.surahId, progress.surahName, progress.reciterId, {
            shouldPlay: true,
            verseIndex: Math.max(0, progress.ayahId - 1),
            verseFraction: progress.verseFraction,
        });
    };

    const skipVerse = (direction: -1 | 1) => {
        const total = verseAudiosRef.current.length;
        if (!total) return;
        const nextIndex = Math.max(0, Math.min(total - 1, verseIndexRef.current + direction));
        playArabicVerse(nextIndex, true);
    };

    const stopAudio = () => {
        requestIdRef.current += 1;
        for (const audio of [arabicAudioRef.current, urduAudioRef.current]) {
            if (!audio) continue;
            audio.pause();
            audio.removeAttribute("src");
            audio.load();
        }
        verseAudiosRef.current = [];
        verseIndexRef.current = 0;
        currentSurahIdRef.current = null;
        currentSurahNameRef.current = "";
        isPlayingUrduRef.current = false;
        clearPlaylist();
        setCurrentSurahId(null);
        setCurrentSurahName("");
        setActiveVerseKey(null);
        setActiveWordPosition(null);
        setCurrentSurahAyahCount(0);
        setPlaybackProgress(0);
        setAudioError(null);
        setIsLoading(false);
        if (sleepTimerRef.current) window.clearTimeout(sleepTimerRef.current);
        sleepTimerRef.current = null;
        setSleepTimerMinutes(null);
        updatePlaying(false);
    };

    const togglePlay = () => {
        if (isPlayingRef.current) pauseAudio();
        else resumeAudio();
    };

    const seekToPercent = (percent: number) => {
        const total = verseAudiosRef.current.length;
        if (!total) return;
        const normalized = Math.max(0, Math.min(99.999, percent)) / 100;
        const exactIndex = normalized * total;
        const index = Math.min(total - 1, Math.floor(exactIndex));
        playArabicVerse(index, isPlayingRef.current, exactIndex - index);
    };

    const changeReciter = (nextReciterId: number) => {
        if (nextReciterId === reciterIdRef.current) return;
        reciterIdRef.current = nextReciterId;
        setReciterIdState(nextReciterId);
        saveListeningProgress(0);

        if (currentSurahIdRef.current !== null) {
            const audio = arabicAudioRef.current;
            const fraction = audio && Number.isFinite(audio.duration) && audio.duration > 0
                ? audio.currentTime / audio.duration
                : 0;
            const wasPlaying = isPlayingRef.current;
            arabicAudioRef.current?.pause();
            urduAudioRef.current?.pause();
            isPlayingUrduRef.current = false;
            void loadRecitation(
                currentSurahIdRef.current,
                currentSurahNameRef.current,
                nextReciterId,
                { shouldPlay: wasPlaying, verseIndex: verseIndexRef.current, verseFraction: fraction },
            );
        }
    };

    const changeAudioLanguage = (nextLanguage: "ar" | "ur") => {
        if (nextLanguage === audioLanguageRef.current) return;
        audioLanguageRef.current = nextLanguage;
        setAudioLanguageState(nextLanguage);
        const audio = arabicAudioRef.current;
        const fraction = audio && Number.isFinite(audio.duration) && audio.duration > 0 ? audio.currentTime / audio.duration : 0;
        saveListeningProgress(fraction);

        if (nextLanguage === "ar" && isPlayingUrduRef.current) {
            const shouldPlay = isPlayingRef.current;
            urduAudioRef.current?.pause();
            isPlayingUrduRef.current = false;
            playArabicVerse(verseIndexRef.current + 1, shouldPlay);
        }
    };

    const persistAudioSettings = (nextRate: QuranPlaybackRate, nextRepeat: QuranRepeatMode, nextRange = repeatRangeRef.current) => {
        try {
            localStorage.setItem(AUDIO_SETTINGS_KEY, JSON.stringify({ playbackRate: nextRate, repeatMode: nextRepeat, repeatRange: nextRange }));
        } catch {
            // Playback remains available when device storage is unavailable.
        }
    };

    const changePlaybackRate = (nextRate: QuranPlaybackRate) => {
        playbackRateRef.current = nextRate;
        setPlaybackRateState(nextRate);
        if (arabicAudioRef.current) arabicAudioRef.current.playbackRate = nextRate;
        if (urduAudioRef.current) urduAudioRef.current.playbackRate = nextRate;
        persistAudioSettings(nextRate, repeatModeRef.current);
    };

    const changeRepeatMode = (nextMode: QuranRepeatMode) => {
        repeatModeRef.current = nextMode;
        setRepeatModeState(nextMode);
        persistAudioSettings(playbackRateRef.current, nextMode);
    };

    const changeRepeatRange = (start: number, end: number) => {
        const total = verseAudiosRef.current.length || Number.MAX_SAFE_INTEGER;
        const safeStart = Math.max(1, Math.min(total, Math.round(start) || 1));
        const safeEnd = Math.max(safeStart, Math.min(total, Math.round(end) || safeStart));
        const nextRange = { start: safeStart, end: safeEnd };
        repeatRangeRef.current = nextRange;
        setRepeatRangeState(nextRange);
        persistAudioSettings(playbackRateRef.current, repeatModeRef.current, nextRange);
    };

    const changeSleepTimer = (minutes: number | null) => {
        if (sleepTimerRef.current) window.clearTimeout(sleepTimerRef.current);
        sleepTimerRef.current = null;
        setSleepTimerMinutes(minutes);
        if (!minutes) return;

        sleepTimerRef.current = window.setTimeout(() => {
            arabicAudioRef.current?.pause();
            urduAudioRef.current?.pause();
            updatePlaying(false);
            sleepTimerRef.current = null;
            if (mountedRef.current) setSleepTimerMinutes(null);
        }, minutes * 60_000);
    };

    return (
        <AudioPlayerContext.Provider
            value={{
                isPlaying,
                isLoading,
                audioError,
                currentSurahId,
                currentSurahName,
                activeVerseKey,
                activeWordPosition,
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
                setAudioLanguage: changeAudioLanguage,
                setReciterId: changeReciter,
                setPlaybackRate: changePlaybackRate,
                setRepeatMode: changeRepeatMode,
                setRepeatRange: changeRepeatRange,
                setSleepTimer: changeSleepTimer,
                playSurah,
                playAyah,
                playPlaylist,
                resumeListening,
                skipVerse,
                pauseAudio,
                resumeAudio,
                stopAudio,
                togglePlay,
                playbackProgress,
                seekToPercent,
            }}
        >
            {children}
        </AudioPlayerContext.Provider>
    );
}

export function useAudioPlayer() {
    const context = useContext(AudioPlayerContext);
    if (context === undefined) {
        throw new Error("useAudioPlayer must be used within an AudioPlayerProvider");
    }
    return context;
}
