import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test, { beforeEach } from "node:test";
import { PLUGIN_FILE, patchGeolocationSource } from "../scripts/patch-geolocation.mjs";
import { describePlace, searchCities, type CityRow } from "@/lib/cities";
import {
    hasChosenPrayerLocation, locationProblem, readPrayerLocation, requestAndSavePrayerLocation,
    savePresetPrayerLocation, shouldRefreshLocation, LocationError,
} from "@/lib/prayer-location";

const cities = JSON.parse(readFileSync("public/data/cities.json", "utf8")) as CityRow[];

const store = new Map<string, string>();
type Options = { enableHighAccuracy: boolean };
let answer: (options: Options) => { lat: number; lng: number } | { code: number };
let calls: Options[] = [];
Object.assign(globalThis, {
    localStorage: {
        getItem: (key: string) => store.get(key) ?? null,
        setItem: (key: string, value: string) => void store.set(key, value),
        removeItem: (key: string) => void store.delete(key),
    },
    window: { dispatchEvent: () => true },
    fetch: async () => ({ ok: true, json: async () => cities }),
});
Object.defineProperty(globalThis, "navigator", {
    configurable: true,
    value: {
        geolocation: {
            getCurrentPosition: (ok: (p: unknown) => void, fail: (e: unknown) => void, options: Options) => {
                calls.push(options);
                const result = answer(options);
                if ("code" in result) fail(result);
                else ok({ coords: { latitude: result.lat, longitude: result.lng } });
            },
        },
    },
});
beforeEach(() => { store.clear(); calls = []; });

test("a real position replaces the Karachi starting point", async () => {
    assert.equal(hasChosenPrayerLocation(), false);
    answer = () => ({ lat: 31.4697, lng: 74.2728 });
    const saved = await requestAndSavePrayerLocation();
    assert.equal(saved.label, "Lahore");
    assert.equal(calls[0].enableHighAccuracy, true);
    assert.equal(hasChosenPrayerLocation(), true);
    assert.deepEqual([readPrayerLocation().lat, readPrayerLocation().lng], [31.4697, 74.2728]);
});

test("without a GPS fix the network position is used", async () => {
    answer = (options) => options.enableHighAccuracy ? { code: 3 } : { lat: 31.42, lng: 73.08 };
    assert.equal((await requestAndSavePrayerLocation()).label, "Faisalabad");
    assert.equal(calls.length, 2);
});

test("a refusal is reported once and leaves the saved place alone", async () => {
    answer = () => ({ code: 1 });
    await assert.rejects(requestAndSavePrayerLocation(), (error: unknown) => error instanceof LocationError && error.problem === "denied");
    assert.equal(calls.length, 1);
    assert.equal(hasChosenPrayerLocation(), false);
});

test("Location switched off is not reported as a refusal", () => {
    assert.equal(locationProblem({ code: "OS-PLUG-GLOC-0007" }), "off");
    assert.equal(locationProblem({ code: "OS-PLUG-GLOC-0009" }), "off");
    assert.equal(locationProblem({ code: "OS-PLUG-GLOC-0003" }), "denied");
    assert.equal(locationProblem({ code: "OS-PLUG-GLOC-0010" }), "timeout");
});

test("a chosen city stays, a device location is checked again", () => {
    const later = Date.now() + 60 * 60_000;
    const city = savePresetPrayerLocation({ name: "Multan", lat: 30.2, lng: 71.47, country: "Pakistan" });
    assert.equal(shouldRefreshLocation(city, later), false);
    assert.equal(shouldRefreshLocation({ ...city, source: "device" }, later), true);
    assert.equal(shouldRefreshLocation({ ...city, source: "device" }), false);
});

test("places are named after the right town", () => {
    const expected: [number, number, string][] = [
        [24.8607, 67.0011, "Karachi"], [33.6844, 73.0479, "Islamabad"], [33.5651, 73.0169, "Rawalpindi"],
        [31.418, 73.079, "Faisalabad"], [34.0151, 71.5249, "Peshawar"], [30.1575, 71.5249, "Multan"],
        [51.5074, -0.1278, "London"], [21.4225, 39.8262, "Mecca"], [25.2048, 55.2708, "Dubai"],
    ];
    for (const [lat, lng, name] of expected) assert.equal(describePlace(cities, lat, lng), name);
    assert.equal(describePlace(cities, 0, -30), null);
});

test("small towns and accented names can be found", () => {
    assert.ok(searchCities(cities, "jaranwala").some((city) => city.country === "Pakistan"));
    assert.ok(searchCities(cities, "muzaffarabad").length > 0);
});

test("the plugin asks for approximate location on every Android version", () => {
    const patched = patchGeolocationSource(readFileSync(PLUGIN_FILE, "utf8"));
    assert.match(patched, /private fun getAlias\(call: PluginCall\): String \{\s*return COARSE_LOCATION_ALIAS\s*\}/);
    assert.match(patched, /enableLocationFallback = Build\.VERSION\.SDK_INT >= Build\.VERSION_CODES\.S &&/);
    assert.equal(patchGeolocationSource(patched), patched);
});

test("the Android app does not ask for precise location", () => {
    const manifest = readFileSync("android/app/src/main/AndroidManifest.xml", "utf8");
    assert.match(manifest, /ACCESS_COARSE_LOCATION" \/>/);
    assert.match(manifest, /ACCESS_FINE_LOCATION" tools:node="remove"/);
    const source = readFileSync("src/lib/prayer-location.ts", "utf8");
    assert.match(source, /Geolocation\.getCurrentPosition\(\{ enableHighAccuracy: false/);
    assert.doesNotMatch(source, /requestPermissions/);
});

test("the prayer-time provider only receives a rounded position", async () => {
    const urls: string[] = [];
    const previous = globalThis.fetch;
    globalThis.fetch = (async (url: string) => { urls.push(String(url)); throw new Error("offline"); }) as typeof fetch;
    const { getPrayerTimes } = await import("@/lib/api/prayer-times");
    await getPrayerTimes(31.469731, 74.272846).catch(() => undefined);
    globalThis.fetch = previous;
    assert.match(urls[0], /latitude=31\.47&longitude=74\.27&/);
});
