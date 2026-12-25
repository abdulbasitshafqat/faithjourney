import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { PLUGIN_FILE, patchGeolocationSource } from "../scripts/patch-geolocation.mjs";

test("the plugin asks for approximate location on every Android version", () => {
    const patched = patchGeolocationSource(readFileSync(PLUGIN_FILE, "utf8"));
    assert.match(patched, /private fun getAlias\(call: PluginCall\): String \{\s*return COARSE_LOCATION_ALIAS\s*\}/);
    assert.match(patched, /enableLocationFallback = Build\.VERSION\.SDK_INT >= Build\.VERSION_CODES\.S &&/);
    assert.equal(patchGeolocationSource(patched), patched);
});

test("precise location stays out of the app", () => {
    const manifest = readFileSync("android/app/src/main/AndroidManifest.xml", "utf8");
    assert.match(manifest, /ACCESS_COARSE_LOCATION" \/>/);
    assert.match(manifest, /ACCESS_FINE_LOCATION" tools:node="remove"/);
    const source = readFileSync("src/lib/prayer-location.ts", "utf8");
    assert.match(source, /permissions: \["coarseLocation"\]/);
    assert.doesNotMatch(source, /enableHighAccuracy: true/);
});
