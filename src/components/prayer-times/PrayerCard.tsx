"use client";

import { useCallback, useEffect, useState, useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { getPrayerTimes, CALCULATION_METHODS } from "@/lib/api/prayer-times";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { MapPin, Sunrise, Sun, Sunset, Moon, Bell, BellOff, Volume2, Settings2, Info, Clock, Sparkles, PlayCircle, StopCircle, Navigation, Search, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { adhanOptions } from "@/lib/data/adhan";
import {
    PRAYER_ALERTS_EVENT,
    readEnabledPrayerAlerts,
    readSelectedAdhan,
    syncPrayerNotifications,
    updatePrayerAlerts,
    type AdhanSoundId,
} from "@/lib/prayer-notifications";
import { PRAYER_LOCATION_PRESETS } from "@/lib/data/prayer-locations";
import { cn } from "@/lib/utils";
import {
    PRAYER_LOCATION_EVENT,
    readPrayerLocation,
    requestAndSavePrayerLocation,
    savePresetPrayerLocation,
    type SavedPrayerLocation,
} from "@/lib/prayer-location";

export function PrayerCard() {
    const { toast } = useToast();
    const [coords, setCoords] = useState<{ lat: number; lng: number } | null>(null);
    const [activeCityName, setActiveCityName] = useState<string>("Karachi");
    const [error, setError] = useState<string | null>(null);
    const [selectedAdhan, setSelectedAdhan] = useState<AdhanSoundId>("makkah");
    const [scheduledPrayers, setScheduledPrayers] = useState<string[]>([]);
    const [preferencesReady, setPreferencesReady] = useState(false);
    const [method, setMethod] = useState(1);
    const [school, setSchool] = useState(1);
    const [showSettings, setShowSettings] = useState(false);
    const [showLocationPicker, setShowLocationPicker] = useState(false);
    const [locationQuery, setLocationQuery] = useState("");
    const [isLocating, setIsLocating] = useState(false);
    const [currentTime, setCurrentTime] = useState(new Date());
    const [previewAudio, setPreviewAudio] = useState<HTMLAudioElement | null>(null);
    const [isPlayingPreview, setIsPlayingPreview] = useState(false);
    const [playingAdhanId, setPlayingAdhanId] = useState<string | null>(null);

    // Update current time every second for countdown
    useEffect(() => {
        const timer = setInterval(() => setCurrentTime(new Date()), 1000);
        return () => clearInterval(timer);
    }, []);

    const applyLocation = useCallback((location: SavedPrayerLocation) => {
        setCoords({ lat: location.lat, lng: location.lng });
        setActiveCityName(location.label);
        setError(null);
    }, []);

    const triggerLocationSearch = async () => {
        setIsLocating(true);
        try {
            const location = await requestAndSavePrayerLocation();
            applyLocation(location);
            setShowLocationPicker(false);
            toast({ title: "Location updated", description: `Prayer times now use ${location.label}.` });
        } catch (e) {
            console.error("Geolocation trigger failed:", e);
            toast({
                title: "Location was not available",
                description: "Your saved prayer times are unchanged. Choose a city below, or allow approximate location in Android settings.",
                variant: "destructive",
            });
            setShowLocationPicker(true);
        } finally {
            setIsLocating(false);
        }
    };

    const filteredCities = useMemo(() => {
        const query = locationQuery.trim().toLowerCase();
        if (!query) return PRAYER_LOCATION_PRESETS;
        return PRAYER_LOCATION_PRESETS.filter((city) => `${city.name} ${city.country}`.toLowerCase().includes(query));
    }, [locationQuery]);

    const chooseCity = (cityName: string) => {
        const city = PRAYER_LOCATION_PRESETS.find((item) => item.name === cityName);
        if (!city) return;
        applyLocation(savePresetPrayerLocation(city));
        setShowLocationPicker(false);
        setLocationQuery("");
        toast({ title: "City updated", description: `Prayer times now use ${cityName}.` });
    };

    useEffect(() => {
        if (typeof window !== 'undefined') {
            const savedMethod = localStorage.getItem("fj_method");
            const savedSchool = localStorage.getItem("fj_school");
            if (savedMethod) setMethod(parseInt(savedMethod));
            if (savedSchool) setSchool(parseInt(savedSchool));
            setSelectedAdhan(readSelectedAdhan());
            setScheduledPrayers(readEnabledPrayerAlerts());
            applyLocation(readPrayerLocation());
        }
        setPreferencesReady(true);
        const handleStoredLocation = (event: Event) => {
            const next = (event as CustomEvent<SavedPrayerLocation>).detail;
            if (next) applyLocation(next);
        };
        const handlePrayerPreferenceChange = () => setScheduledPrayers(readEnabledPrayerAlerts());
        window.addEventListener(PRAYER_LOCATION_EVENT, handleStoredLocation);
        window.addEventListener(PRAYER_ALERTS_EVENT, handlePrayerPreferenceChange);
        return () => {
            window.removeEventListener(PRAYER_LOCATION_EVENT, handleStoredLocation);
            window.removeEventListener(PRAYER_ALERTS_EVENT, handlePrayerPreferenceChange);
        };
    }, [applyLocation]);

    const togglePreview = (adhanId: string) => {
        // If currently playing
        if (isPlayingPreview && previewAudio) {
            // Stop current playback
            previewAudio.pause();
            previewAudio.currentTime = 0;
            setIsPlayingPreview(false);
            setPreviewAudio(null);

            const wasPlayingId = playingAdhanId;
            setPlayingAdhanId(null);

            // IF we clicked the same button (same ID), we are done (STOP action).
            // IF we clicked a different button, we proceed to play the new one.
            if (wasPlayingId === adhanId) {
                return;
            }
        }

        // Play new audio
        const url = adhanOptions.find(a => a.id === adhanId)?.url;
        if (url) {
            const audio = new Audio(url);
            audio.play().catch(e => console.error(e));

            // When audio ends
            audio.onended = () => {
                setIsPlayingPreview(false);
                setPreviewAudio(null);
                setPlayingAdhanId(null);
            };

            setPreviewAudio(audio);
            setIsPlayingPreview(true);
            setPlayingAdhanId(adhanId);
        }
    };

    // Stop audio on unmount
    useEffect(() => {
        return () => {
            if (previewAudio) {
                previewAudio.pause();
            }
        };
    }, [previewAudio]);

    useEffect(() => {
        if (!preferencesReady) return;
        void syncPrayerNotifications({
            prayerNames: scheduledPrayers,
            sound: selectedAdhan,
            method,
            school,
        }).catch((notificationError: unknown) => {
            console.error("Could not refresh prayer alerts", notificationError);
        });
        // Initial preferences are read above; explicit prayer changes schedule
        // within updatePrayerAlerts before the UI reports success.
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [preferencesReady, selectedAdhan, method, school, coords]);

    const { data, isLoading, isError, refetch } = useQuery({
        queryKey: ["prayerTimes", coords?.lat, coords?.lng, method, school],
        queryFn: () => getPrayerTimes(coords!.lat, coords!.lng, method, school),
        enabled: !!coords,
    });

    const timings = data?.data.timings;
    const date = data?.data.date.readable;
    const hijri = data?.data.date.hijri;

    const prayers = useMemo(() => [
        { name: "Fajr", time: timings?.Fajr, icon: Moon, color: "from-blue-900 via-indigo-900 to-indigo-800" },
        { name: "Sunrise", time: timings?.Sunrise, icon: Sunrise, color: "from-orange-400 via-amber-300 to-amber-200" },
        { name: "Dhuhr", time: timings?.Dhuhr, icon: Sun, color: "from-blue-400 via-cyan-300 to-cyan-100" },
        { name: "Asr", time: timings?.Asr, icon: Sun, color: "from-amber-500 via-orange-400 to-orange-200" },
        { name: "Maghrib", time: timings?.Maghrib, icon: Sunset, color: "from-orange-600 via-pink-500 to-rose-400" },
        { name: "Isha", time: timings?.Isha, icon: Moon, color: "from-indigo-950 via-purple-900 to-indigo-900" },
    ], [timings]);

    const getNextPrayer = useMemo(() => {
        if (!timings) return null;

        const now = currentTime.getTime();
        const prayerList = prayers
            .map(p => {
                if (!p.time) return null;
                const [hours, minutes] = p.time.split(":").map(Number);
                const d = new Date(currentTime);
                d.setHours(hours, minutes, 0, 0);
                return { ...p, timestamp: d.getTime() };
            })
            .filter(Boolean) as (typeof prayers[0] & { timestamp: number })[];

        if (prayerList.length === 0) return null;

        const next = prayerList.find(p => p.timestamp > now);

        if (!next) {
            const first = prayerList[0];
            const tomorrow = new Date(currentTime);
            tomorrow.setDate(tomorrow.getDate() + 1);
            const [h, m] = first.time!.split(":").map(Number);
            tomorrow.setHours(h, m, 0, 0);
            return { ...first, timestamp: tomorrow.getTime(), isTomorrow: true };
        }

        return next;
    }, [timings, currentTime, prayers]);

    const formatCountdown = (ms: number) => {
        const totalSec = Math.max(0, Math.floor(ms / 1000));
        const h = Math.floor(totalSec / 3600);
        const m = Math.floor((totalSec % 3600) / 60);
        const s = totalSec % 60;
        return `${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
    };

    const toggleNotification = async (prayerName: string) => {
        if (prayerName === "Sunrise") return;
        const isScheduled = scheduledPrayers.includes(prayerName);
        const next = isScheduled
            ? scheduledPrayers.filter((name) => name !== prayerName)
            : [...scheduledPrayers, prayerName];
        try {
            const result = await updatePrayerAlerts(next);
            setScheduledPrayers(next);
            toast({
                title: isScheduled ? "Prayer alert disabled" : "Prayer alert enabled",
                description: isScheduled
                    ? `${prayerName} alerts are turned off.`
                    : `${prayerName} is scheduled with the full ${selectedAdhan === "makkah" ? "Makkah" : "Madinah"} adhan for ${result.scheduled} upcoming prayer times.`,
            });
        } catch (notificationError: unknown) {
            console.error("Could not update prayer alert", notificationError);
            toast({
                title: "Prayer alert was not changed",
                description: notificationError instanceof Error
                    ? notificationError.message
                    : "Check notification and alarm permissions, then try again.",
                variant: "destructive",
            });
        }
    };

    if (error) return <Card className="max-w-md mx-auto mt-8 bg-destructive/5 border-destructive/20 p-8 text-center text-destructive">
        <p className="font-serif text-xl font-bold mb-4">Location Error</p>
        <p className="mb-6">{error}</p>
        <Button onClick={() => window.location.reload()}>Retry</Button>
    </Card>;

    if (isLoading || !coords) return <div className="max-w-md mx-auto mt-8 space-y-4" role="status" aria-live="polite">
        <div className="rounded-3xl border border-primary/10 bg-primary/5 px-6 py-5 text-center">
            <p className="font-serif text-lg font-bold text-primary">Preparing today&apos;s prayer times</p>
            <p className="mt-1 text-sm text-muted-foreground">Using your saved city while accurate timings load.</p>
        </div>
        <Skeleton className="h-56 rounded-3xl" />
        <div className="space-y-3">
            {[1, 2, 3, 4, 5, 6].map(i => <Skeleton key={i} className="h-20 rounded-2xl" />)}
        </div>
    </div>;

    if (isError || !timings) return (
        <Card className="max-w-md mx-auto mt-8 bg-destructive/5 border-destructive/20 p-8 text-center">
            <p className="font-serif text-xl font-bold mb-3 text-destructive">Prayer times are temporarily unavailable</p>
            <p className="mb-6 text-sm text-muted-foreground">Check your connection, or choose a saved city and try again.</p>
            <Button onClick={() => void refetch()}>Try Again</Button>
        </Card>
    );

    const formatTime = (timeStr?: string) => {
        if (!timeStr) return "--:--";
        const [hours, minutes] = timeStr.split(" ")[0].split(":");
        const h = parseInt(hours, 10);
        return `${h % 12 || 12}:${minutes} ${h >= 12 ? 'PM' : 'AM'}`;
    };

    return (
        <div className="mx-auto max-w-xl space-y-5 pb-20">
            {/* NEXT PRAYER HERO */}
            <div className="relative overflow-hidden rounded-[1.75rem] bg-[var(--fj-hero)] shadow-[0_28px_70px_rgba(3,31,26,0.24)] transition-all duration-500">
                {/* Visual Decorative Circles */}
                <div className="absolute -right-24 -top-24 h-64 w-64 rounded-full border border-white/10" />
                <div className="absolute -bottom-20 -left-20 h-52 w-52 rounded-full bg-secondary/10 blur-3xl" />

                <div className="relative z-10 px-6 pb-10 pt-8 text-center text-white sm:px-8 sm:pb-14 sm:pt-12">
                    <div className="mb-6 flex flex-col items-center justify-center gap-2 sm:mb-8">
                        <Button
                            type="button"
                            variant="ghost"
                            onClick={() => setShowLocationPicker((current) => !current)}
                            className="h-11 rounded-full border border-white/20 bg-white/10 px-5 text-white shadow-xl backdrop-blur-md hover:bg-white/18 hover:text-white"
                            aria-expanded={showLocationPicker}
                            aria-controls="prayer-location-picker"
                        >
                            <MapPin className="mr-2 h-4 w-4 text-[var(--fj-gold)]" />
                            <span className="text-xs font-bold">{activeCityName}</span>
                            <span className="ml-2 text-[10px] font-semibold text-white/60">Change</span>
                        </Button>
                    </div>

                    <div className="mb-6 sm:mb-8">
                        <div className="flex items-center justify-center gap-3 text-white/70 mb-2">
                            {getNextPrayer?.icon && <getNextPrayer.icon className="h-5 w-5" />}
                            <span className="font-serif text-xl tracking-tight uppercase opacity-80">Next Prayer</span>
                        </div>
                        <h2 className="mb-3 font-serif text-6xl font-black tracking-tighter shadow-sm sm:mb-4 sm:text-7xl">
                            {getNextPrayer?.name || "--"}
                        </h2>
                    </div>

                    <div className="group rounded-2xl border border-white/12 bg-white/[0.06] px-6 py-6 backdrop-blur-xl transition hover:bg-white/10 sm:px-8 sm:py-8">
                        <div className="flex flex-col gap-2">
                            <div className="flex items-center justify-center gap-2 text-white/50 mb-1">
                                <Clock className="h-4 w-4" />
                                <span className="text-xs uppercase font-black tracking-widest">Starts In</span>
                            </div>
                            <div className="font-serif text-4xl font-semibold tracking-tight text-[var(--fj-gold-soft)] sm:text-5xl">
                                {getNextPrayer ? formatCountdown(getNextPrayer.timestamp - currentTime.getTime()) : "00:00:00"}
                            </div>
                        </div>
                    </div>

                    <div className="mt-8 flex items-center justify-center gap-6 text-sm text-white/90 sm:mt-10 sm:gap-8">
                        <div className="flex flex-col items-center">
                            <span className="text-[9px] uppercase font-black opacity-40 mb-1 tracking-widest">Gregorian</span>
                            <span className="font-serif font-bold text-base">{date}</span>
                        </div>
                        <div className="w-px h-10 bg-white/20" />
                        <div className="flex flex-col items-center">
                            <span className="text-[9px] uppercase font-black opacity-40 mb-1 tracking-widest">Hijri</span>
                            <span className="font-serif font-bold text-base">{hijri?.day} {hijri?.month.en} {hijri?.year}</span>
                        </div>
                    </div>
                </div>
            </div>

            {data?.source === "local" && (
                <div role="status" className="rounded-2xl border border-primary/15 bg-primary/[0.04] px-4 py-3 text-sm text-muted-foreground">
                    Prayer times are being calculated on this device with your selected method and Asr school.
                </div>
            )}

            {showLocationPicker && (
                <section id="prayer-location-picker" className="fj-surface rounded-[1.5rem] p-4 sm:p-5" aria-label="Choose prayer location">
                    <div className="flex items-start justify-between gap-4">
                        <div>
                            <p className="fj-eyebrow">Prayer location</p>
                            <h3 className="mt-1 font-serif text-xl font-semibold">Use your area or choose a city</h3>
                            <p className="mt-1 text-xs leading-5 text-muted-foreground">Approximate location is enough. Faith Journey does not track you in the background.</p>
                        </div>
                        <Button type="button" size="icon" variant="ghost" className="h-10 w-10 shrink-0 rounded-full" onClick={() => setShowLocationPicker(false)} aria-label="Close location picker"><X className="h-4 w-4" /></Button>
                    </div>

                    <Button type="button" className="mt-4 min-h-12 w-full rounded-xl" onClick={() => void triggerLocationSearch()} disabled={isLocating}>
                        <Navigation className={cn("mr-2 h-4 w-4", isLocating && "animate-pulse")} />
                        {isLocating ? "Finding your area…" : "Use my current location"}
                    </Button>

                    <div className="relative mt-4">
                        <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                        <input
                            value={locationQuery}
                            onChange={(event) => setLocationQuery(event.target.value)}
                            placeholder="Search city or country"
                            aria-label="Search prayer cities"
                            className="h-12 w-full rounded-xl border border-border bg-background pl-10 pr-4 text-sm outline-none transition focus:border-secondary focus:ring-2 focus:ring-secondary/20"
                        />
                    </div>

                    <div className="mt-3 grid max-h-72 grid-cols-1 gap-2 overflow-y-auto pr-1 sm:grid-cols-2">
                        {filteredCities.map((city) => (
                            <button
                                type="button"
                                key={city.name}
                                onClick={() => chooseCity(city.name)}
                                className={cn(
                                    "min-h-12 rounded-xl border px-4 py-2.5 text-left transition hover:border-secondary/60 hover:bg-secondary/[0.06]",
                                    activeCityName === city.name ? "border-secondary bg-secondary/[0.08]" : "border-border",
                                )}
                            >
                                <span className="block text-sm font-bold text-foreground">{city.name}</span>
                                <span className="block text-[10px] text-muted-foreground">{city.country}</span>
                            </button>
                        ))}
                    </div>
                    {!filteredCities.length && <p className="py-8 text-center text-sm text-muted-foreground">No saved city matches that search. Use current location for anywhere else.</p>}
                </section>
            )}

            {/* ADHAN & SETTINGS PANEL */}
            <div className="grid grid-cols-4 gap-4">
                <div className="fj-surface col-span-3 rounded-2xl p-5">
                    <div className="flex items-center justify-between mb-4 px-1">
                        <div className="flex items-center gap-2">
                            <Volume2 className="h-4 w-4 text-primary" />
                            <span className="text-[10px] font-black uppercase text-secondary tracking-widest leading-none mt-0.5">Notification Tones</span>
                        </div>
                        {/* Mini Preview Button in Header */}
                        <Button
                            variant="ghost"
                            size="sm"
                            className="h-6 w-6 p-0 rounded-full hover:bg-primary/10"
                            onClick={(e) => {
                                e.stopPropagation();
                                togglePreview(selectedAdhan);
                            }}
                            aria-label={isPlayingPreview ? "Stop notification tone preview" : "Preview selected notification tone"}
                        >
                            {isPlayingPreview ? (
                                <BellOff className="h-3 w-3 text-red-500 animate-pulse" />
                            ) : (
                                <Clock className="h-3 w-3 text-primary/40" />
                            )}
                        </Button>
                    </div>

                    <div className="flex items-center gap-3">
                        <Select value={selectedAdhan} onValueChange={(val) => {
                            if (val !== "makkah" && val !== "madina") return;
                            setSelectedAdhan(val);
                            localStorage.setItem("fj_adhan", val);
                        }}>
                            <SelectTrigger aria-label="Notification tone" className="flex-1 border-none bg-primary/5 h-12 rounded-xl font-bold text-sm ring-0 focus:ring-0 shadow-none px-4">
                                <SelectValue />
                            </SelectTrigger>
                            <SelectContent className="rounded-2xl border-primary/10 shadow-2xl p-2 max-h-[300px]">
                                {adhanOptions.map(a => <SelectItem key={a.id} value={a.id} className="text-sm font-bold py-3 px-4 rounded-xl focus:bg-primary/5">{a.name}</SelectItem>)}
                            </SelectContent>
                        </Select>

                        <Button
                            className={cn(
                                "h-12 px-6 rounded-xl font-bold transition-all shadow-sm",
                                isPlayingPreview
                                    ? "bg-destructive text-destructive-foreground hover:bg-destructive/90"
                                    : "bg-primary text-primary-foreground hover:bg-primary/90"
                            )}
                            onClick={() => togglePreview(selectedAdhan)}
                        >
                            {isPlayingPreview ? (
                                <>
                                    <StopCircle className="h-4 w-4 mr-2 animate-pulse" />
                                    Stop
                                </>
                            ) : (
                                <>
                                    <PlayCircle className="h-4 w-4 mr-2" />
                                    Test
                                </>
                            )}
                        </Button>
                    </div>
                </div>
                <Button
                    variant="ghost"
                    className={cn(
                        "h-full w-full rounded-2xl p-0 flex flex-col justify-center gap-1 transition-all duration-300",
                        showSettings ? "bg-primary text-white shadow-2xl rotate-90" : "bg-primary/5 text-primary hover:bg-primary/10"
                    )}
                    onClick={() => setShowSettings(!showSettings)}
                    aria-label={showSettings ? "Close prayer calculation settings" : "Open prayer calculation settings"}
                    aria-expanded={showSettings}
                >
                    <Settings2 className="h-8 w-8" />
                </Button>
            </div>

            {/* SMOOTH SETTINGS PANEL */}
            {showSettings && (
                <Card className="bg-card/90 backdrop-blur-2xl border-none rounded-[2.5rem] overflow-hidden animate-in fade-in slide-in-from-top-4 duration-700 shadow-2xl ring-1 ring-primary/5">
                    <CardHeader className="bg-primary pt-8 pb-8 text-white flex flex-row items-center justify-between px-8">
                        <div>
                            <CardTitle className="font-serif text-2xl font-black italic">Precision Settings</CardTitle>
                            <p className="text-white/60 text-[10px] uppercase font-bold tracking-[0.2em] mt-1">Calculated Astronomical Data</p>
                        </div>
                        <Sparkles className="h-7 w-7 text-secondary animate-pulse" />
                    </CardHeader>
                    <CardContent className="p-8 space-y-6">
                        <div className="space-y-3">
                            <label className="text-[11px] font-black uppercase text-secondary tracking-widest ml-1">Calculation Method</label>
                            <Select value={method.toString()} onValueChange={v => {
                                setMethod(parseInt(v));
                                localStorage.setItem("fj_method", v);
                            }}>
                                <SelectTrigger aria-label="Prayer time calculation method" className="rounded-2xl border-primary/10 py-7 px-5 font-bold shadow-none bg-primary/5">
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent className="max-h-[400px] rounded-2xl p-2">
                                    {CALCULATION_METHODS.map(m => <SelectItem key={m.id} value={m.id.toString()} className="text-sm font-medium py-3 rounded-xl">{m.name}</SelectItem>)}
                                </SelectContent>
                            </Select>
                        </div>
                        <div className="space-y-3">
                            <label className="text-[11px] font-black uppercase text-secondary tracking-widest ml-1">Asr School</label>
                            <Select value={school.toString()} onValueChange={v => {
                                setSchool(parseInt(v));
                                localStorage.setItem("fj_school", v);
                            }}>
                                <SelectTrigger aria-label="Asr calculation school" className="rounded-2xl border-primary/10 py-7 px-5 font-bold shadow-none bg-primary/5">
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent className="rounded-2xl p-2">
                                    <SelectItem value="1" className="text-sm font-medium py-3 rounded-xl">Hanafi (Later Asr)</SelectItem>
                                    <SelectItem value="0" className="text-sm font-medium py-3 rounded-xl">Shafi / Maliki / Hanbali</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                        <div className="bg-primary/5 p-5 rounded-2xl flex gap-4 border border-primary/5 border-dashed">
                            <div className="p-2.5 bg-white rounded-xl shadow-sm h-fit">
                                <Info className="h-5 w-5 text-primary" />
                            </div>
                            <p className="text-[12px] text-foreground/70 leading-relaxed font-medium">
                                Pakistan & India standard: <span className="text-primary font-bold">University of Islamic Sciences, Karachi (Method 1)</span> with <span className="text-primary font-bold">Hanafi</span> Madhab.
                            </p>
                        </div>
                    </CardContent>
                </Card>
            )}

            {/* PREMIUM PRAYER LIST */}
            <div className="space-y-5">
                {prayers.map((prayer) => {
                    const isScheduled = scheduledPrayers.includes(prayer.name);
                    const isNext = getNextPrayer?.name === prayer.name;

                    return (
                        <div
                            key={prayer.name}
                            className={cn(
                                "group relative flex flex-col sm:flex-row items-center justify-between p-4 sm:p-5 rounded-2xl transition-all duration-300 border overflow-hidden gap-4 sm:gap-0",
                                isNext
                                    ? "bg-secondary/10 border-secondary/35 shadow-lg"
                                    : "bg-card/65 backdrop-blur-md border-border/70 hover:border-secondary/25 shadow-sm"
                            )}
                        >
                            {isNext && <div className="absolute inset-y-0 left-0 w-1 bg-secondary" />}

                            <div className="flex items-center space-x-4 sm:space-x-6 relative z-10 w-full sm:w-auto">
                                <div className={cn(
                                    "p-3 sm:p-4 rounded-2xl transition-all duration-700 shrink-0",
                                    isNext ? "bg-primary text-white scale-110 shadow-xl" : "bg-primary/10 text-primary group-hover:bg-primary group-hover:text-white"
                                )}>
                                    <prayer.icon className="h-6 w-6 sm:h-7 sm:w-7" />
                                </div>
                                <div className="flex flex-col">
                                    <span className={cn(
                                        "font-serif text-xl sm:text-2xl font-black tracking-tight transition-colors",
                                        isNext ? "text-primary" : "text-foreground group-hover:text-primary"
                                    )}>{prayer.name}</span>
                                    {isNext && (
                                        <div className="flex items-center gap-1.5 mt-0.5">
                                            <div className="w-2 h-2 rounded-full bg-primary animate-ping" />
                                            <span className="text-[10px] sm:text-[11px] uppercase font-black tracking-[0.2em] text-primary/70">Current Focus</span>
                                        </div>
                                    )}
                                </div>
                            </div>

                            <div className="flex items-center justify-between w-full sm:w-auto sm:justify-end gap-4 sm:gap-6 relative z-10">
                                <span className={cn(
                                    "font-mono text-2xl sm:text-3xl font-black lowercase tracking-tighter",
                                    isNext ? "text-primary scale-110" : "text-foreground/80 group-hover:text-primary"
                                )}>
                                    {formatTime(prayer.time)}
                                </span>

                                <Button
                                    variant="ghost"
                                    size="icon"
                                    className={cn(
                                        "rounded-[1.5rem] w-14 h-14 sm:w-16 sm:h-16 transition-all duration-700 border-2 flex items-center justify-center shrink-0",
                                        isScheduled
                                            ? "bg-secondary text-white border-secondary shadow-xl hover:rotate-[15deg] active:scale-95"
                                            : "bg-primary/5 text-primary border-transparent hover:bg-primary hover:text-white hover:shadow-2xl hover:border-primary"
                                    )}
                                    onClick={() => prayer.time && toggleNotification(prayer.name)}
                                    disabled={!prayer.time || prayer.name === "Sunrise"}
                                    aria-label={`${isScheduled ? "Disable" : "Enable"} ${prayer.name} alert`}
                                    aria-pressed={isScheduled}
                                >
                                    {isScheduled ? <Bell className="h-6 w-6 sm:h-7 sm:w-7 fill-current" /> : <BellOff className="h-6 w-6 sm:h-7 sm:w-7" />}
                                </Button>
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>
    );
}
