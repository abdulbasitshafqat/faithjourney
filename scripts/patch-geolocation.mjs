import { readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";

/*
 * The app declares ACCESS_COARSE_LOCATION only. On Android 11 and older the
 * Capacitor plugin still asks for precise location as well, and Capacitor
 * rejects any request for a permission that is missing from the manifest.
 * These edits make the plugin ask for approximate location on every version.
 */
export const PLUGIN_FILE = "node_modules/@capacitor/geolocation/android/src/main/kotlin/com/capacitorjs/plugins/geolocation/GeolocationPlugin.kt";

const EDITS = [
    {
        name: "ask for approximate location only",
        from: /        var alias = LOCATION_ALIAS\r?\n        if \(Build\.VERSION\.SDK_INT >= Build\.VERSION_CODES\.S\) \{[\s\S]*?\r?\n        \}\r?\n        return alias/,
        to: "        return COARSE_LOCATION_ALIAS",
    },
    {
        // Before Android 12 the fallback reads the GPS provider, which needs precise location.
        name: "no GPS fallback before Android 12",
        from: /val enableLocationFallback = call\.getBoolean\("enableLocationFallback", true\) \?: true/,
        to: 'val enableLocationFallback = Build.VERSION.SDK_INT >= Build.VERSION_CODES.S && (call.getBoolean("enableLocationFallback", true) ?: true)',
    },
];

export function patchGeolocationSource(source) {
    return EDITS.reduce((text, edit) => {
        if (text.includes(edit.to)) return text;
        if (!edit.from.test(text)) throw new Error(`Geolocation plugin changed, could not apply: ${edit.name}`);
        return text.replace(edit.from, () => edit.to);
    }, source);
}

export function patchGeolocation(projectRoot) {
    const file = resolve(projectRoot, PLUGIN_FILE);
    writeFileSync(file, patchGeolocationSource(readFileSync(file, "utf8")));
    console.log("Geolocation plugin: approximate location only.");
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
    patchGeolocation(resolve(import.meta.dirname, ".."));
}
