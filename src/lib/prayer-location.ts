import { Capacitor } from "@capacitor/core";
import { Geolocation } from "@capacitor/geolocation";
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

function nearestPresetLabel(lat: number, lng: number) {
    const toRadians = (value: number) => value * Math.PI / 180;
    let nearest: PrayerLocation | null = null;
    let nearestDistance = Number.POSITIVE_INFINITY;
    for (const city of PRAYER_LOCATION_PRESETS) {
        const latDelta = toRadians(city.lat - lat);
        const lngDelta = toRadians(city.lng - lng);
        const a = Math.sin(latDelta / 2) ** 2
            + Math.cos(toRadians(lat)) * Math.cos(toRadians(city.lat)) * Math.sin(lngDelta / 2) ** 2;
        const distance = 6371 * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
        if (distance < nearestDistance) {
            nearest = city;
            nearestDistance = distance;
        }
    }
    return nearest && nearestDistance <= 120 ? `Near ${nearest.name}` : "Current location";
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

interface LocationRequestOptions {
    enableHighAccuracy?: boolean;
    maximumAge?: number;
}

function requestBrowserPosition(options: LocationRequestOptions = {}): Promise<GeolocationPosition> {
    return new Promise((resolve, reject) => {
        if (!navigator.geolocation) {
            reject(new Error("Location is not supported on this device."));
            return;
        }
        navigator.geolocation.getCurrentPosition(resolve, reject, {
            enableHighAccuracy: options.enableHighAccuracy ?? false,
            timeout: 20_000,
            maximumAge: options.maximumAge ?? 5 * 60 * 1000,
        });
    });
}

export async function requestAndSavePrayerLocation(options: LocationRequestOptions = {}): Promise<SavedPrayerLocation> {
    let latitude: number;
    let longitude: number;

    if (Capacitor.isNativePlatform() && Capacitor.isPluginAvailable("Geolocation")) {
        const current = await Geolocation.checkPermissions();
        const hasPermission = current.location === "granted" || current.coarseLocation === "granted";
        const permission = hasPermission
            ? current
            : await Geolocation.requestPermissions({ permissions: ["location", "coarseLocation"] });
        if (permission.location !== "granted" && permission.coarseLocation !== "granted") {
            throw new Error("Location permission was not allowed.");
        }
        const position = await Geolocation.getCurrentPosition({
            enableHighAccuracy: options.enableHighAccuracy ?? false,
            timeout: 20_000,
            maximumAge: options.maximumAge ?? 5 * 60 * 1000,
        });
        latitude = position.coords.latitude;
        longitude = position.coords.longitude;
    } else {
        const position = await requestBrowserPosition(options);
        latitude = position.coords.latitude;
        longitude = position.coords.longitude;
    }

    if (!Number.isFinite(latitude) || !Number.isFinite(longitude)) {
        throw new Error("Your device returned an invalid location.");
    }

    const location: SavedPrayerLocation = {
        source: "device",
        label: nearestPresetLabel(latitude, longitude),
        lat: latitude,
        lng: longitude,
        updatedAt: new Date().toISOString(),
    };
    savePrayerLocation(location);
    return location;
}
