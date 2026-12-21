// One-off generator for src/lib/data/daily-verses-text.json. Run by hand when daily-verses.ts changes.
import { readFile, writeFile } from "node:fs/promises";
const source = await readFile("src/lib/data/daily-verses.ts", "utf8");
const keys = [...source.matchAll(/surah: (\d+), ayah: (\d+)/g)].map((m) => `${m[1]}:${m[2]}`);
const out = {};
for (const key of keys) {
    const response = await fetch(`https://api.quran.com/api/v4/verses/by_key/${key}?translations=20,54&fields=text_uthmani`);
    if (!response.ok) throw new Error(`${key}: ${response.status}`);
    const { verse } = await response.json();
    const text = (id) => verse.translations.find((t) => t.resource_id === id).text.replace(/<sup.*?<\/sup>/g, "");
    out[key] = { arabic: verse.text_uthmani, en: text(20), ur: text(54) };
}
await writeFile("src/lib/data/daily-verses-text.json", `${JSON.stringify(out, null, 2)}\n`);
console.log(`Saved ${keys.length} verses.`);
