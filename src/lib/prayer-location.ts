import { Capacitor } from "@capacitor/core";
import { Geolocation } from "@capacitor/geolocation";
import { describePlace, distanceKm, loadCities } from "@/lib/cities";
import { PRAYER_LOCATION_BY_NAME, PRAYER_LOCATION_PRESETS, type PrayerLocation } from "@/lib/data/prayer-locations";

export const PRAYER_LOCATION_KEY = "fj_prayer_location_v2";
export const PRAYER_LOCATION_EVENT = "fj:prayer-location-changed";

export interface SavedPrayerLocation {
    source: "device" | "city";
    label: string;
    lat: number;
    lng: number;
    updatedAt: string;
}

function isFiniteCoordinate(value: unknown): value is number {
    return typeof value === "number" && Number.isFinite(value);
}

function emitLocationChange(location: SavedPrayerLocation) {
    if (typeof window !== "undefined") {
        window.dispatchEvent(new CustomEvent(PRAYER_LOCATION_EVENT, { detail: location }));
    }
}

/** Used when the full city list cannot be loaded. */
function nearestPresetLabel(lat: number, lng: number) {
    let nearest: PrayerLocation | null = null;
    let nearestDistance = Number.POSITIVE_INFINITY;
    for (const city of PRAYER_LOCATION_PRESETS) {
        const distance = distanceKm(lat, lng, city.lat, city.lng);
        if (distance < nearestDistance) {
            nearest = city;
            nearestDistance = distance;
        }
    }
    return nearest && nearestDistance <= 120 ? `Near ${nearest.name}` : "Current location";
}

async function placeLabel(lat: number, lng: number) {
    try {
        return describePlace(await loadCities(), lat, lng) ?? "Current location";
    } catch {
        return nearestPresetLabel(lat, lng);
    }
}

export function savePrayerLocation(location: SavedPrayerLocation) {
    if (typeof window === "undefined") return;
    localStorage.setItem(PRAYER_LOCATION_KEY, JSON.stringify(location));
    localStorage.setItem("fj_selected_city", location.source === "device" ? "device" : location.label);
    if (location.source === "device") {
        localStorage.setItem("fj_location_coords", JSON.stringify({ lat: location.lat, lng: location.lng }));
    } else {
        localStorage.removeItem("fj_location_coords");
    }
    emitLocationChange(location);
}

export function savePresetPrayerLocation(city: PrayerLocation): SavedPrayerLocation {
    const location: SavedPrayerLocation = {
        source: "city",
        label: city.name,
        lat: city.lat,
        lng: city.lng,
        updatedAt: new Date().toISOString(),
    };
    savePrayerLocation(location);
    return location;
}

/** False while the app is only showing its Karachi starting point. */
export function hasChosenPrayerLocation() {
    return Date.parse(readPrayerLocation().updatedAt) > 0;
}

export function readPrayerLocation(): SavedPrayerLocation {
    const fallback = PRAYER_LOCATION_BY_NAME.Karachi;
    const fallbackLocation: SavedPrayerLocation = {
        source: "city",
        label: fallback.name,
        lat: fallback.lat,
        lng: fallback.lng,
        updatedAt: new Date(0).toISOString(),
    };
    if (typeof window === "undefined") return fallbackLocation;

    try {
        const parsed = JSON.parse(localStorage.getItem(PRAYER_LOCATION_KEY) || "null") as Partial<SavedPrayerLocation> | null;
        if (parsed && isFiniteCoordinate(parsed.lat) && isFiniteCoordinate(parsed.lng)) {
            return {
                source: parsed.source === "device" ? "device" : "city",
                label: typeof parsed.label === "string" && parsed.label.trim() ? parsed.label : parsed.source === "device" ? "Current location" : "Saved city",
                lat: parsed.lat,
                lng: parsed.lng,
                updatedAt: typeof parsed.updatedAt === "string" ? parsed.updatedAt : new Date().toISOString(),
            };
        }
    } catch {
        localStorage.removeItem(PRAYER_LOCATION_KEY);
    }

    const legacyCityName = localStorage.getItem("fj_selected_city");
    if (legacyCityName === "device") {
        try {
            const legacyCoordinates = JSON.parse(localStorage.getItem("fj_location_coords") || "null") as { lat?: unknown; lng?: unknown } | null;
            if (legacyCoordinates && isFiniteCoordinate(legacyCoordinates.lat) && isFiniteCoordinate(legacyCoordinates.lng)) {
                const migrated: SavedPrayerLocation = {
                    source: "device",
                    label: "Current location",
                    lat: legacyCoordinates.lat,
                    lng: legacyCoordinates.lng,
                    updatedAt: new Date().toISOString(),
                };
                localStorage.setItem(PRAYER_LOCATION_KEY, JSON.stringify(migrated));
                return migrated;
            }
        } catch {
            localStorage.removeItem("fj_location_coords");
        }
    }

    const legacyCity = legacyCityName ? PRAYER_LOCATION_BY_NAME[legacyCityName] : null;
    if (legacyCity) {
        const migrated: SavedPrayerLocation = {
            source: "city",
            label: legacyCity.name,
            lat: legacyCity.lat,
            lng: legacyCity.lng,
            updatedAt: new Date().toISOString(),
        };
        localStorage.setItem(PRAYER_LOCATION_KEY, JSON.stringify(migrated));
        return migrated;
    }

    return fallbackLocation;
}

export type LocationProblem = "denied" | "off" | "timeout" | "unavailable";

const PROBLEM_MESSAGES: Record<LocationProblem, { native: string; web: string }> = {
    denied: {
        native: "Location is blocked for Faith Journey. Open your phone's Settings, Apps, Faith Journey, Permissions, then allow Location.",
        web: "Location is blocked for this website. Allow it from the icon beside the web address, then try again.",
    },
    off: {
        native: "Location is switched off on your phone. Turn it on, then try again.",
        web: "Location is switched off on this device. Turn it on, then try again.",
    },
    timeout: {
        native: "Your phone took too long to find your location. Try again near a window or with Wi-Fi on.",
        web: "Your device took too long to find your location. Try again.",
    },
    unavailable: {
        native: "Your phone could not find your location. Try again, or choose your city.",
        web: "Your device could not find your location. Try again, or choose your city.",
    },
};

export class LocationError extends Error {
    constructor(public readonly problem: LocationProblem, native: boolean) {
        super(PROBLEM_MESSAGES[problem][native ? "native" : "web"]);
        this.name = "LocationError";
    }
}

/** Reads the error codes of browsers (1 to 3) and of the Capacitor plugin (OS-PLUG-GLOC-xxxx). */
export function locationProblem(error: unknown): LocationProblem {
    const code = String((error as { code?: unknown } | null)?.code ?? "");
    if (code === "1" || code === "OS-PLUG-GLOC-0003") return "denied";
    if (code === "OS-PLUG-GLOC-0007" || code === "OS-PLUG-GLOC-0009" || code === "OS-PLUG-GLOC-0017") return "off";
    if (code === "3" || code === "OS-PLUG-GLOC-0010") return "timeout";
    return "unavailable";
}

interface LocationRequestOptions {
    maximumAge?: number;
}

const usesNativeLocation = () => Capacitor.isNativePlatform() && Capacitor.isPluginAvailable("Geolocation");

function browserPosition(options: PositionOptions): Promise<GeolocationPosition> {
    return new Promise((resolve, reject) => {
        if (!navigator.geolocation) reject(new Error("Location is not supported on this device."));
        else navigator.geolocation.getCurrentPosition(resolve, reject, options);
    });
}

async function currentPosition(maximumAge: number): Promise<{ lat: number; lng: number }> {
    const native = usesNativeLocation();
    try {
        let coords: { latitude: number; longitude: number };
        if (native) {
            // Ask for the position directly. The plugin then requests approximate permission itself and offers to
            // switch Location on. Its checkPermissions call only fails while Location is off, which looked like a refusal.
            ({ coords } = await Geolocation.getCurrentPosition({ enableHighAccuracy: false, timeout: 20_000, maximumAge }));
        } else {
            try {
                ({ coords } = await browserPosition({ enableHighAccuracy: true, timeout: 12_000, maximumAge }));
            } catch (error) {
                if (locationProblem(error) === "denied") throw error;
                // Indoors and on computers there may be no GPS fix, so accept the Wi-Fi or network position.
                ({ coords } = await browserPosition({ enableHighAccuracy: false, timeout: 15_000, maximumAge: 10 * 60_000 }));
            }
        }
        if (!Number.isFinite(coords.latitude) || !Number.isFinite(coords.longitude)) throw new Error("Invalid position");
        return { lat: coords.latitude, lng: coords.longitude };
    } catch (error) {
        throw new LocationError(locationProblem(error), native);
    }
}

export async function requestAndSavePrayerLocation(options: LocationRequestOptions = {}): Promise<SavedPrayerLocation> {
    const { lat, lng } = await currentPosition(options.maximumAge ?? 60_000);
    const location: SavedPrayerLocation = {
        source: "device",
        label: await placeLabel(lat, lng),
        lat,
        lng,
        updatedAt: new Date().toISOString(),
    };
    savePrayerLocation(location);
    return location;
}

async function locationAlreadyAllowed() {
    try {
        if (usesNativeLocation()) return (await Geolocation.checkPermissions()).coarseLocation === "granted";
        return (await navigator.permissions.query({ name: "geolocation" })).state === "granted";
    } catch {
        return false;
    }
}

export const LOCATION_REFRESH_MS = 15 * 60_000;
export const LOCATION_MOVE_KM = 2;

/** A city picked by hand always stays. Otherwise the place is checked again at most every 15 minutes. */
export function shouldRefreshLocation(saved: SavedPrayerLocation, now = Date.now()) {
    const updated = Date.parse(saved.updatedAt);
    if (!(updated > 0)) return true;
    return saved.source === "device" && now - updated >= LOCATION_REFRESH_MS;
}

let refreshing: Promise<void> | null = null;
let lastAttempt = 0;

/** Follows the user when they travel. Never shows a permission prompt or an error. */
export function refreshPrayerLocation(): Promise<void> {
    refreshing ??= (async () => {
        const saved = readPrayerLocation();
        if (!shouldRefreshLocation(saved) || Date.now() - lastAttempt < 60_000 || !(await locationAlreadyAllowed())) return;
        lastAttempt = Date.now();
        const { lat, lng } = await currentPosition(5 * 60_000);
        // The user may have picked a city while the position was loading.
        if (readPrayerLocation().updatedAt !== saved.updatedAt) return;
        const label = await placeLabel(lat, lng);
        const moved = saved.source !== "device" || !(Date.parse(saved.updatedAt) > 0) || distanceKm(saved.lat, saved.lng, lat, lng) >= LOCATION_MOVE_KM;
        if (moved || label !== saved.label) {
            savePrayerLocation({ source: "device", label, ...(moved ? { lat, lng } : { lat: saved.lat, lng: saved.lng }), updatedAt: new Date().toISOString() });
        } else {
            // Same place: note the check quietly, so an active Qibla compass is not restarted.
            localStorage.setItem(PRAYER_LOCATION_KEY, JSON.stringify({ ...saved, updatedAt: new Date().toISOString() }));
        }
    })().catch(() => undefined).finally(() => { refreshing = null; });
    return refreshing;
}
