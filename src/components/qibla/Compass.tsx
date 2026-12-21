"use client";

import Image from "next/image";
import { Capacitor, type PluginListenerHandle } from "@capacitor/core";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
    AlertTriangle,
    Check,
    Compass as CompassIcon,
    Info,
    LocateFixed,
    MapPin,
    Navigation2,
    RefreshCw,
    Signal,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { PRAYER_LOCATION_PRESETS } from "@/lib/data/prayer-locations";
import { calculateQibla } from "@/lib/qibla";
import { NativeCompass, type NativeCompassHeading } from "@/lib/native-compass";
import {
    PRAYER_LOCATION_EVENT,
    readPrayerLocation,
    requestAndSavePrayerLocation,
    savePresetPrayerLocation,
    type SavedPrayerLocation,
} from "@/lib/prayer-location";
import { cn } from "@/lib/utils";

type CompassState = "idle" | "requesting" | "active" | "denied" | "unavailable" | "manual";

interface CompassWindow extends Window {
    DeviceOrientationEvent?: typeof DeviceOrientationEvent & {
        requestPermission?: () => Promise<PermissionState>;
    };
}

interface CompassOrientationEvent extends DeviceOrientationEvent {
    webkitCompassHeading?: number;
    webkitCompassAccuracy?: number;
}

const normalizeDegrees = (value: number) => (value % 360 + 360) % 360;

function cardinalDirection(degrees: number) {
    return ["N", "NE", "E", "SE", "S", "SW", "W", "NW"][Math.round(normalizeDegrees(degrees) / 45) % 8];
}

function isUsableSavedLocation(location: SavedPrayerLocation) {
    return Number.isFinite(Date.parse(location.updatedAt))
        && Date.parse(location.updatedAt) > 0
        && Number.isFinite(location.lat)
        && Number.isFinite(location.lng)
        && Math.abs(location.lat) <= 90
        && Math.abs(location.lng) <= 180;
}

export function Compass() {
    const { toast } = useToast();
    const [location, setLocation] = useState<SavedPrayerLocation | null>(null);
    const [bearing, setBearing] = useState<number | null>(null);
    const [locationError, setLocationError] = useState<string | null>(null);
    const [isLocating, setIsLocating] = useState(false);
    const [showLocationPicker, setShowLocationPicker] = useState(false);
    const [sensorState, setSensorState] = useState<CompassState>("idle");
    const [heading, setHeading] = useState(0);
    const [sensorAccuracy, setSensorAccuracy] = useState<number | null>(null);
    const [magneticHeading, setMagneticHeading] = useState<number | null>(null);
    const [declination, setDeclination] = useState<number | null>(null);
    const [manualMode, setManualMode] = useState(false);
    const lastHeadingRef = useRef<number | null>(null);
    const lastSensorEventAtRef = useRef(0);
    const sensorTimeoutRef = useRef<number | null>(null);
    const nativeHeadingListenerRef = useRef<PluginListenerHandle | null>(null);
    const nativeCompassStartedRef = useRef(false);
    const sensorSessionRef = useRef(0);

    const applyLocation = useCallback((next: SavedPrayerLocation) => {
        setLocation(next);
        setBearing(calculateQibla(next.lat, next.lng));
        setLocationError(null);
    }, []);

    useEffect(() => {
        const saved = readPrayerLocation();
        if (isUsableSavedLocation(saved)) applyLocation(saved);
    }, [applyLocation]);

    const applyHeading = useCallback((value: number) => {
        if (!Number.isFinite(value)) return;
        const compassHeading = normalizeDegrees(value);
        const previous = lastHeadingRef.current;
        const difference = previous === null
            ? 0
            : ((compassHeading - previous + 540) % 360) - 180;
        const smoothed = previous === null
            ? compassHeading
            : normalizeDegrees(previous + difference * 0.22);

        lastHeadingRef.current = smoothed;
        lastSensorEventAtRef.current = Date.now();
        setHeading(smoothed);
        setSensorState("active");
        setManualMode(false);
    }, []);

    const handleNativeHeading = useCallback((reading: NativeCompassHeading) => {
        setSensorAccuracy(reading.accuracy);
        setMagneticHeading(normalizeDegrees(reading.magneticHeading));
        setDeclination(reading.declination);
        applyHeading(reading.trueHeading);
    }, [applyHeading]);

    const handleOrientation = useCallback((rawEvent: DeviceOrientationEvent) => {
        const event = rawEvent as CompassOrientationEvent;
        let compassHeading: number | null = null;

        // Safari exposes a calibrated magnetic heading directly. Other browsers
        // only get the compass path when their reading is absolute (Earth based).
        if (typeof event.webkitCompassHeading === "number" && Number.isFinite(event.webkitCompassHeading)) {
            compassHeading = event.webkitCompassHeading;
        } else if (event.absolute && typeof event.alpha === "number" && Number.isFinite(event.alpha)) {
            compassHeading = 360 - event.alpha;
        }

        if (compassHeading === null) return;
        applyHeading(compassHeading);
    }, [applyHeading]);

    const stopCompassSensors = useCallback(() => {
        sensorSessionRef.current += 1;
        window.removeEventListener("deviceorientation", handleOrientation);
        window.removeEventListener("deviceorientationabsolute", handleOrientation);
        if (sensorTimeoutRef.current !== null) {
            window.clearTimeout(sensorTimeoutRef.current);
            sensorTimeoutRef.current = null;
        }
        if (nativeHeadingListenerRef.current) {
            void nativeHeadingListenerRef.current.remove();
            nativeHeadingListenerRef.current = null;
        }
        if (nativeCompassStartedRef.current) {
            nativeCompassStartedRef.current = false;
            void NativeCompass.stop().catch(() => undefined);
        }
    }, [handleOrientation]);

    useEffect(() => {
        const handleLocationChange = (event: Event) => {
            const next = (event as CustomEvent<SavedPrayerLocation>).detail;
            if (!next || !isUsableSavedLocation(next)) return;
            stopCompassSensors();
            applyLocation(next);
            setSensorState("idle");
            setSensorAccuracy(null);
            setMagneticHeading(null);
            setDeclination(null);
            setManualMode(false);
        };

        window.addEventListener(PRAYER_LOCATION_EVENT, handleLocationChange);
        return () => window.removeEventListener(PRAYER_LOCATION_EVENT, handleLocationChange);
    }, [applyLocation, stopCompassSensors]);

    useEffect(() => () => {
        stopCompassSensors();
    }, [stopCompassSensors]);

    const locateCurrentLocation = async () => {
        stopCompassSensors();
        setIsLocating(true);
        setLocationError(null);
        try {
            const current = await requestAndSavePrayerLocation({ enableHighAccuracy: true, maximumAge: 0 });
            applyLocation(current);
            setShowLocationPicker(false);
            toast({ title: "Location updated", description: "Qibla bearing now uses your current location." });
        } catch (error: unknown) {
            const message = error instanceof Error ? error.message : "Location access was not available.";
            setLocationError(message);
            toast({
                title: "Location not available",
                description: "Choose a city instead, or allow location access in your device settings.",
                variant: "destructive",
            });
        } finally {
            setIsLocating(false);
        }
    };

    const chooseCity = (cityName: string) => {
        const city = PRAYER_LOCATION_PRESETS.find((item) => item.name === cityName);
        if (!city) return;
        stopCompassSensors();
        applyLocation(savePresetPrayerLocation(city));
        setShowLocationPicker(false);
        setSensorState("idle");
        setSensorAccuracy(null);
        setMagneticHeading(null);
        setDeclination(null);
        setManualMode(false);
        toast({ title: "Location updated", description: `Qibla bearing now uses ${city.name}.` });
    };

    const activateCompass = async () => {
        if (!location) {
            setShowLocationPicker(true);
            setLocationError("Choose a location before activating the compass.");
            return;
        }

        stopCompassSensors();
        lastHeadingRef.current = null;
        lastSensorEventAtRef.current = 0;
        setSensorAccuracy(null);
        setMagneticHeading(null);
        setDeclination(null);
        setSensorState("requesting");
        setManualMode(false);

        if (Capacitor.getPlatform() === "android" && Capacitor.isPluginAvailable("NativeCompass")) {
            const session = sensorSessionRef.current;
            try {
                const listener = await NativeCompass.addListener("heading", handleNativeHeading);
                if (session !== sensorSessionRef.current) {
                    await listener.remove();
                    return;
                }
                nativeHeadingListenerRef.current = listener;
                await NativeCompass.start({ latitude: location.lat, longitude: location.lng });
                if (session !== sensorSessionRef.current) {
                    await NativeCompass.stop();
                    return;
                }
                nativeCompassStartedRef.current = true;
                sensorTimeoutRef.current = window.setTimeout(() => {
                    if (Date.now() - lastSensorEventAtRef.current >= 3500) {
                        stopCompassSensors();
                        setSensorState("unavailable");
                        setManualMode(true);
                        toast({
                            title: "No compass signal found",
                            description: "Your Qibla bearing is shown from true north. Move away from magnets or use a physical compass.",
                        });
                    }
                }, 4000);
            } catch (error: unknown) {
                if (session !== sensorSessionRef.current) return;
                stopCompassSensors();
                setSensorState("unavailable");
                setManualMode(true);
                toast({
                    title: "Compass sensor unavailable",
                    description: error instanceof Error ? error.message : "Use the manual true-north bearing or check your device compass.",
                    variant: "destructive",
                });
            }
            return;
        }

        const DeviceEvent = (window as CompassWindow).DeviceOrientationEvent;
        if (!DeviceEvent) {
            setSensorState("unavailable");
            setManualMode(true);
            toast({
                title: "Compass sensor unavailable",
                description: "Your Qibla bearing is still shown in degrees from north; use a physical compass to orient yourself.",
            });
            return;
        }

        try {
            if (typeof DeviceEvent.requestPermission === "function") {
                const permission = await DeviceEvent.requestPermission();
                if (permission !== "granted") {
                    setSensorState("denied");
                    setManualMode(true);
                    toast({ title: "Compass access not allowed", description: "You can still use the displayed bearing with a physical compass." });
                    return;
                }
            }

            window.addEventListener("deviceorientation", handleOrientation);
            window.addEventListener("deviceorientationabsolute", handleOrientation);

            sensorTimeoutRef.current = window.setTimeout(() => {
                if (Date.now() - lastSensorEventAtRef.current >= 3500) {
                    setSensorState("unavailable");
                    setManualMode(true);
                    window.removeEventListener("deviceorientation", handleOrientation);
                    window.removeEventListener("deviceorientationabsolute", handleOrientation);
                    toast({
                        title: "No compass signal found",
                        description: "Your Qibla bearing is shown from north. Move away from magnets or use a physical compass.",
                    });
                }
            }, 4000);
        } catch (error: unknown) {
            console.error("Compass permission request failed", error);
            setSensorState("denied");
            setManualMode(true);
            toast({
                title: "Compass permission needed",
                description: error instanceof Error ? error.message : "Allow motion access in your device settings, or use the manual bearing.",
                variant: "destructive",
            });
        }
    };

    const absoluteTurn = bearing === null ? 0 : ((bearing - heading + 540) % 360) - 180;
    const isAndroid = Capacitor.getPlatform() === "android";
    const headingIsReliable = sensorState === "active"
        && !manualMode
        && (!isAndroid || (sensorAccuracy !== null && sensorAccuracy >= 2));
    const isAligned = headingIsReliable && Math.abs(absoluteTurn) <= 7;
    const signalText = manualMode
        ? "Manual bearing"
        : sensorState === "active"
            ? isAndroid && !headingIsReliable
                ? "Compass signal weak · calibrate"
                : isAndroid ? "Compass active · true north" : "Compass active"
            : sensorState === "requesting"
                ? "Finding compass signal…"
                : "Compass not active";
    const headingForDial = sensorState === "active" && !manualMode ? heading : 0;
    const turnText = isAligned
        ? "Facing the Qibla"
        : absoluteTurn > 0
            ? "Turn right toward the gold marker"
            : "Turn left toward the gold marker";

    const cityItems = useMemo(() => PRAYER_LOCATION_PRESETS, []);

    return (
        <div className="mx-auto max-w-4xl space-y-5">
            <header className="space-y-2 text-center">
                <div className="fj-eyebrow inline-flex items-center justify-center gap-2">
                    <CompassIcon className="h-4 w-4" aria-hidden="true" />
                    Qibla direction
                </div>
                <h1 className="font-serif text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">Find your bearing</h1>
                <p className="mx-auto max-w-md text-sm leading-6 text-muted-foreground">Face the Kaaba with confidence, wherever you are.</p>
            </header>

            <div className="grid gap-4 md:grid-cols-[minmax(0,1.15fr)_minmax(17rem,.85fr)] md:items-start">
                <section className="rounded-[2rem] border border-border bg-card/85 p-4 shadow-[var(--fj-shadow)] backdrop-blur sm:p-5" aria-label="Qibla compass">
                    <div className="mb-2 flex items-center justify-between gap-3 px-1">
                        <div>
                            <p className="fj-eyebrow">Direction to Makkah</p>
                            <p className="mt-1 text-xs text-muted-foreground">{location ? `${location.label} · ${location.source === "device" ? "Current location" : "Saved city"}` : "Location needed to calculate bearing"}</p>
                        </div>
                        <span className={cn(
                            "inline-flex shrink-0 items-center gap-1.5 rounded-full border px-2.5 py-1 text-[10px] font-semibold",
                            isAligned
                                ? "border-emerald-700/20 bg-emerald-600/10 text-emerald-800 dark:text-emerald-300"
                                : "border-border bg-background/70 text-muted-foreground",
                        )} aria-live="polite">
                            {isAligned ? <Check className="h-3 w-3" /> : <Signal className="h-3 w-3" />}
                            {isAligned ? "Aligned" : signalText}
                        </span>
                    </div>

                    <div className="relative mx-auto aspect-square w-full max-w-[21.5rem]" role="img" aria-label={bearing === null ? "Compass dial awaiting location" : `Compass showing Qibla bearing ${Math.round(bearing)} degrees ${cardinalDirection(bearing)}`}>
                        <div
                            className="absolute inset-0 transition-transform duration-300 ease-out will-change-transform"
                            style={{ transform: `rotate(${-headingForDial}deg)` }}
                        >
                            <Image
                                src="/images/qibla-compass-face.webp"
                                alt=""
                                fill
                                priority
                                sizes="(max-width: 768px) 84vw, 340px"
                                className="object-contain"
                            />
                            {bearing !== null && (
                                <div className="absolute inset-0" style={{ transform: `rotate(${bearing}deg)` }}>
                                    <div className="absolute left-1/2 top-[5%] -translate-x-1/2">
                                        <Image
                                            src="/images/qibla-kaaba-marker.webp"
                                            alt=""
                                            width={52}
                                            height={52}
                                            sizes="52px"
                                            className="h-11 w-11 drop-shadow-[0_3px_7px_rgba(30,40,30,.3)] sm:h-[3.25rem] sm:w-[3.25rem]"
                                        />
                                    </div>
                                </div>
                            )}
                        </div>
                        <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
                            <div className="flex h-14 w-14 flex-col items-center justify-center rounded-full border border-secondary/50 bg-card text-primary shadow-md">
                                <LocateFixed className="h-4 w-4 text-secondary" aria-hidden="true" />
                                <span className="mt-0.5 font-mono text-[9px] font-bold">{Math.round(headingForDial)}°</span>
                            </div>
                        </div>
                        {isAligned && <div className="pointer-events-none absolute inset-2 rounded-full ring-2 ring-secondary/50 ring-offset-4 ring-offset-transparent" aria-hidden="true" />}
                    </div>

                    <div className="mt-1 rounded-2xl bg-primary px-4 py-3 text-center text-primary-foreground">
                        {bearing === null ? (
                            <>
                                <p className="font-serif text-lg font-semibold">Your bearing will appear here</p>
                                <p className="mt-0.5 text-xs opacity-75">Choose your location to calculate it accurately.</p>
                            </>
                        ) : (
                            <div className="flex items-center justify-center gap-3">
                                <Navigation2 className="h-6 w-6 rotate-45 text-secondary" aria-hidden="true" />
                                <div className="text-left">
                                    <p className="text-[10px] font-semibold uppercase tracking-[0.16em] opacity-70">Qibla bearing · {cardinalDirection(bearing)}</p>
                                    <p className="font-serif text-3xl font-semibold leading-none">{Math.round(bearing)}°</p>
                                </div>
                            </div>
                        )}
                    </div>
                    {sensorState === "active" && !manualMode && (
                        <div className="mt-2 space-y-1 text-center" aria-live="polite">
                            <p className="text-xs font-medium text-foreground/75">
                                {headingIsReliable ? turnText : "Compass signal is not reliable yet. Calibrate before relying on alignment."}
                            </p>
                            {isAndroid && magneticHeading !== null && declination !== null && (
                                <p className="text-[11px] text-muted-foreground">
                                    True heading {Math.round(heading)}° · magnetic {Math.round(magneticHeading)}° · north correction {declination >= 0 ? "+" : ""}{declination.toFixed(1)}°
                                </p>
                            )}
                            {sensorAccuracy !== null && sensorAccuracy < 2 && (
                                <p className="text-[11px] text-amber-700 dark:text-amber-300">Compass accuracy is low. Move the phone in a figure-eight, remove magnetic cases, and step away from metal.</p>
                            )}
                        </div>
                    )}
                </section>

                <aside className="space-y-4">
                    <section className="rounded-[1.5rem] border border-border bg-card/80 p-4 shadow-sm" aria-label="Location for Qibla calculation">
                        <div className="flex items-center gap-3">
                            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-secondary/15 text-primary">
                                <MapPin className="h-5 w-5" aria-hidden="true" />
                            </div>
                            <div className="min-w-0 flex-1">
                                <p className="truncate font-serif text-lg font-semibold text-foreground">{location?.label || "Location not set"}</p>
                                <p className="text-xs text-muted-foreground">
                                    {location ? (location.source === "device" ? "Current location" : "Approximate city location") : "Needed for an accurate Qibla bearing"}
                                </p>
                            </div>
                            <Button type="button" variant="ghost" className="min-h-11 shrink-0 px-3 text-primary" onClick={() => setShowLocationPicker((current) => !current)} aria-expanded={showLocationPicker} aria-controls="qibla-location-picker">
                                {location ? "Change" : "Choose"}
                            </Button>
                        </div>
                        {showLocationPicker && (
                            <div id="qibla-location-picker" className="mt-4 space-y-3 border-t border-border pt-4">
                                <Button type="button" className="min-h-12 w-full rounded-xl" onClick={() => void locateCurrentLocation()} disabled={isLocating}>
                                    {isLocating ? <RefreshCw className="mr-2 h-4 w-4 animate-spin" /> : <LocateFixed className="mr-2 h-4 w-4" />}
                                    {isLocating ? "Finding your area…" : "Use current location"}
                                </Button>
                                <Select onValueChange={chooseCity}>
                                    <SelectTrigger className="min-h-12 rounded-xl bg-background" aria-label="Choose a city for Qibla calculation">
                                        <SelectValue placeholder="Or choose a city" />
                                    </SelectTrigger>
                                    <SelectContent className="max-h-72">
                                        {cityItems.map((city) => (
                                            <SelectItem key={`${city.name}-${city.country}`} value={city.name}>
                                                {city.name} · {city.country}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                                <p className="text-xs leading-5 text-muted-foreground">Location is used on this device to calculate direction. Faith Journey does not keep a location history.</p>
                            </div>
                        )}
                        {locationError && (
                            <p className="mt-3 flex items-start gap-2 rounded-xl border border-secondary/30 bg-secondary/10 p-3 text-xs leading-5 text-foreground" role="status">
                                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-secondary" />
                                <span>{locationError}</span>
                            </p>
                        )}
                    </section>

                    <div className="grid grid-cols-2 gap-3">
                        <Button type="button" className="min-h-12 rounded-xl" onClick={() => void activateCompass()} disabled={!location || sensorState === "requesting"}>
                            <CompassIcon className="mr-2 h-4 w-4" />
                            {sensorState === "active" ? "Recalibrate" : sensorState === "requesting" ? "Calibrating…" : "Calibrate"}
                        </Button>
                        <Button
                            type="button"
                            variant={manualMode ? "secondary" : "outline"}
                            className="min-h-12 rounded-xl"
                            onClick={() => {
                                stopCompassSensors();
                                setManualMode(true);
                                setSensorState("manual");
                            }}
                            disabled={!location}
                        >
                            <Navigation2 className="mr-2 h-4 w-4" />
                            Manual bearing
                        </Button>
                    </div>

                    {sensorState === "denied" || sensorState === "unavailable" || manualMode ? (
                        <div className="rounded-2xl border border-secondary/25 bg-secondary/10 p-4" role="status">
                            <p className="font-serif text-sm font-semibold text-foreground">Use the bearing without the sensor</p>
                            <p className="mt-1 text-xs leading-5 text-muted-foreground">
                                {bearing === null
                                    ? "Choose a location first."
                                    : `Turn your physical compass to ${Math.round(bearing)}° (${cardinalDirection(bearing)}) from true north, then face that direction.`}
                            </p>
                        </div>
                    ) : (
                        <div className="rounded-2xl border border-border bg-card/65 p-4">
                            <div className="flex items-start gap-3">
                                <Info className="mt-0.5 h-4 w-4 shrink-0 text-secondary" aria-hidden="true" />
                                <p className="text-xs leading-5 text-muted-foreground">Hold the phone flat with the screen facing up. If the needle drifts or reports low accuracy, move it in a figure-eight and step away from magnets or metal.</p>
                            </div>
                        </div>
                    )}

                    {sensorState === "idle" && location && (
                        <p className="px-1 text-center text-[11px] leading-5 text-muted-foreground">Compass access starts only when you tap Calibrate. You can use the bearing without granting motion access.</p>
                    )}
                </aside>
            </div>
        </div>
    );
}
