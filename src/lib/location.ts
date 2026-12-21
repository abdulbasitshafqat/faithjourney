"use client";

/** The saved prayer location, shared by the home page, prayer times, Qibla and alerts. */
export const CITY_PRESETS = [
    { name: "Lahore", lat: 31.5204, lng: 74.3587, country: "Pakistan" },
    { name: "Karachi", lat: 24.8607, lng: 67.0011, country: "Pakistan" },
    { name: "Islamabad", lat: 33.6844, lng: 73.0479, country: "Pakistan" },
    { name: "Faisalabad", lat: 31.4504, lng: 73.135, country: "Pakistan" },
    { name: "Peshawar", lat: 34.0151, lng: 71.5249, country: "Pakistan" },
    { name: "Makkah", lat: 21.3891, lng: 39.8579, country: "Saudi Arabia" },
    { name: "Medina", lat: 24.5247, lng: 39.5692, country: "Saudi Arabia" },
    { name: "Riyadh", lat: 24.7136, lng: 46.6753, country: "Saudi Arabia" },
    { name: "Dubai", lat: 25.2048, lng: 55.2708, country: "UAE" },
    { name: "Doha", lat: 25.2854, lng: 51.531, country: "Qatar" },
    { name: "Istanbul", lat: 41.0082, lng: 28.9784, country: "Turkey" },
    { name: "Cairo", lat: 30.0444, lng: 31.2357, country: "Egypt" },
    { name: "Delhi", lat: 28.6139, lng: 77.209, country: "India" },
    { name: "Dhaka", lat: 23.8103, lng: 90.4125, country: "Bangladesh" },
    { name: "Kuala Lumpur", lat: 3.139, lng: 101.6869, country: "Malaysia" },
    { name: "Jakarta", lat: -6.2088, lng: 106.8456, country: "Indonesia" },
    { name: "London", lat: 51.5074, lng: -0.1278, country: "United Kingdom" },
    { name: "Birmingham", lat: 52.4862, lng: -1.8904, country: "United Kingdom" },
    { name: "New York", lat: 40.7128, lng: -74.006, country: "United States" },
    { name: "Chicago", lat: 41.8781, lng: -87.6298, country: "United States" },
    { name: "Houston", lat: 29.7604, lng: -95.3698, country: "United States" },
    { name: "Toronto", lat: 43.6532, lng: -79.3832, country: "Canada" },
    { name: "Sydney", lat: -33.8688, lng: 151.2093, country: "Australia" },
];

export interface PrayerLocation { name: string; lat: number; lng: number; source: "device" | "city" | "default" }

const COORDS_KEY = "fj_device_coords";
const CITY_KEY = "fj_selected_city";

export function getSavedLocation(): PrayerLocation {
    const saved = localStorage.getItem(CITY_KEY);
    if (saved === "device") {
        try {
            const c = JSON.parse(localStorage.getItem(COORDS_KEY) ?? "null");
            if (Number.isFinite(c?.lat) && Number.isFinite(c?.lng)) return { name: "My location", lat: c.lat, lng: c.lng, source: "device" };
        } catch { /* fall through to a city */ }
    }
    const city = CITY_PRESETS.find((c) => c.name === saved);
    if (city) return { name: city.name, lat: city.lat, lng: city.lng, source: "city" };
    // Best first guess without asking for GPS: the city that matches the phone's time zone.
    const zoneCity = Intl.DateTimeFormat().resolvedOptions().timeZone?.split("/").pop()?.replace(/_/g, " ");
    const guess = CITY_PRESETS.find((c) => c.name === zoneCity) ?? CITY_PRESETS.find((c) => c.name === "Makkah")!;
    return { name: guess.name, lat: guess.lat, lng: guess.lng, source: "default" };
}

export function saveCity(name: string) {
    localStorage.setItem(CITY_KEY, name);
    window.dispatchEvent(new Event("fj_location_updated"));
}

export function saveDeviceLocation(lat: number, lng: number) {
    localStorage.setItem(COORDS_KEY, JSON.stringify({ lat, lng }));
    saveCity("device");
}

export function getCalculationSettings(): { method: number; school: number } {
    const method = Number(localStorage.getItem("fj_method") ?? "0");
    const school = Number(localStorage.getItem("fj_school") ?? "1");
    return { method: Number.isFinite(method) ? method : 0, school: school === 0 ? 0 : 1 };
}

/** Returns "05:31" or "5:31 AM", following the setting. */
export function formatClock(time?: string): string {
    if (!time) return "--:--";
    const [h, m] = time.split(":");
    if (typeof window !== "undefined" && localStorage.getItem("fj_timeFormat") === "24h") return `${h}:${m}`;
    const hour = parseInt(h, 10);
    return `${hour % 12 || 12}:${m} ${hour >= 12 ? "PM" : "AM"}`;
}
