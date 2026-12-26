"use client";

import { useEffect, useMemo, useState } from "react";
import { Search } from "lucide-react";
import { loadCities, searchCities, type CityRow } from "@/lib/cities";
import { PRAYER_LOCATION_PRESETS, type PrayerLocation } from "@/lib/data/prayer-locations";
import { cn } from "@/lib/utils";

/** Search over about 23,000 towns. The short list is shown until something is typed, or if the full list cannot load. */
export function CitySearch({ selected, onChoose }: { selected?: string; onChoose: (city: PrayerLocation) => void }) {
    const [query, setQuery] = useState("");
    const [cities, setCities] = useState<CityRow[] | null>(null);

    useEffect(() => {
        let active = true;
        loadCities().then((rows) => { if (active) setCities(rows); }).catch(() => undefined);
        return () => { active = false; };
    }, []);

    const results = useMemo(() => {
        const needle = query.trim().toLowerCase();
        if (!needle) return PRAYER_LOCATION_PRESETS;
        const presets = PRAYER_LOCATION_PRESETS.filter((city) => `${city.name} ${city.country}`.toLowerCase().includes(needle));
        const found = cities ? searchCities(cities, query) : [];
        return [...presets, ...found.filter((city) => !presets.some((preset) => preset.name === city.name && preset.country === city.country))];
    }, [cities, query]);

    return (
        <div>
            <div className="relative">
                <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <input
                    value={query}
                    onChange={(event) => setQuery(event.target.value)}
                    placeholder="Search your city or town"
                    aria-label="Search your city or town"
                    className="h-12 w-full rounded-xl border border-border bg-background pl-10 pr-4 text-base outline-none transition focus:border-secondary focus:ring-2 focus:ring-secondary/20 sm:text-sm"
                />
            </div>
            <div className="mt-3 grid max-h-72 grid-cols-1 gap-2 overflow-y-auto pr-1 sm:grid-cols-2">
                {results.map((city) => (
                    <button
                        type="button"
                        key={`${city.name}-${city.lat}-${city.lng}`}
                        onClick={() => onChoose(city)}
                        className={cn(
                            "min-h-12 rounded-xl border px-4 py-2.5 text-left transition hover:border-secondary/60 hover:bg-secondary/[0.06]",
                            selected === city.name ? "border-secondary bg-secondary/[0.08]" : "border-border",
                        )}
                    >
                        <span className="block text-sm font-bold text-foreground">{city.name}</span>
                        <span className="block text-xs text-muted-foreground">{city.country}</span>
                    </button>
                ))}
            </div>
            {!results.length && <p className="py-6 text-center text-sm text-muted-foreground">No town matches that search. Try a nearby larger town.</p>}
            <p className="mt-3 text-xs text-muted-foreground">City names: <a className="underline" href="https://www.geonames.org/" target="_blank" rel="noreferrer">GeoNames</a>, CC BY 4.0.</p>
        </div>
    );
}
