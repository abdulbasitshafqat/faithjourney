import type { PrayerLocation } from "@/lib/data/prayer-locations";

/** [name, country code, latitude, longitude, population in thousands], largest first. Source: GeoNames, CC BY 4.0. */
export type CityRow = [string, string, number, number, number];

let cache: Promise<CityRow[]> | null = null;

export function loadCities(): Promise<CityRow[]> {
    cache ??= fetch("/data/cities.json")
        .then((response) => {
            if (!response.ok) throw new Error(`City list failed: ${response.status}`);
            return response.json() as Promise<CityRow[]>;
        })
        .catch((error) => {
            cache = null;
            throw error;
        });
    return cache;
}

export function distanceKm(aLat: number, aLng: number, bLat: number, bLng: number) {
    const rad = Math.PI / 180;
    const h = Math.sin((bLat - aLat) * rad / 2) ** 2
        + Math.cos(aLat * rad) * Math.cos(bLat * rad) * Math.sin((bLng - aLng) * rad / 2) ** 2;
    return 6371 * 2 * Math.asin(Math.min(1, Math.sqrt(h)));
}

/** Rough size of a town, so the suburbs of a big city are not named after a village next door. */
const radiusKm = (thousands: number) => Math.min(25, Math.max(3, Math.sqrt(thousands * 1000) / 60));

export function describePlace(cities: CityRow[], lat: number, lng: number): string | null {
    let best: CityRow | null = null;
    let bestScore = Number.POSITIVE_INFINITY;
    for (const city of cities) {
        if (Math.abs(city[2] - lat) > 1.2) continue;
        const score = distanceKm(lat, lng, city[2], city[3]) / radiusKm(city[4]);
        if (score < bestScore) {
            best = city;
            bestScore = score;
        }
    }
    if (!best) return null;
    const distance = distanceKm(lat, lng, best[2], best[3]);
    if (distance > 120) return null;
    return bestScore <= 1.3 ? best[0] : `Near ${best[0]}`;
}

export function countryName(code: string) {
    try {
        return new Intl.DisplayNames(["en"], { type: "region" }).of(code) ?? code;
    } catch {
        return code;
    }
}

const fold = (value: string) => value.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();

export function searchCities(cities: CityRow[], query: string, limit = 24): PrayerLocation[] {
    const needle = fold(query.trim());
    if (needle.length < 2) return [];
    const starts: CityRow[] = [];
    const contains: CityRow[] = [];
    for (const city of cities) {
        const name = fold(city[0]);
        if (name.startsWith(needle)) starts.push(city);
        else if (name.includes(needle)) contains.push(city);
        if (starts.length >= limit) break;
    }
    return [...starts, ...contains].slice(0, limit)
        .map(([name, code, lat, lng]) => ({ name, lat, lng, country: countryName(code) }));
}
