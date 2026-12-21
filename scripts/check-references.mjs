// Confirms that every "Bukhari 528" / "Muslim 482" / "Quran 2:183" in guides.ts and paths.ts exists,
// and writes src/lib/data/ref-index.json so the app can link each one to its source.
import { readFile, writeFile } from "node:fs/promises";
import path from "node:path";

const root = process.cwd();
const VERSES = [7,286,200,176,120,165,206,75,129,109,123,111,43,52,99,128,111,110,98,135,112,78,118,64,77,227,93,88,69,60,34,30,73,54,45,83,182,88,75,85,54,53,89,59,37,35,38,29,18,45,60,49,62,55,78,96,29,22,24,13,14,11,11,18,12,12,30,52,52,44,28,28,20,56,40,31,50,40,46,42,29,19,36,25,22,17,19,26,30,20,15,21,11,8,8,19,5,8,8,11,11,8,3,9,5,4,7,3,6,3,5,4,5,6];
const BOOKS = { "Bukhari": ["bukhari", "sahih-al-bukhari"], "Muslim": ["muslim", "sahih-al-muslim"], "Abu Dawud": ["abudawud", "sunan-abu-dawud"] };

const sources = await Promise.all(["guides.ts", "paths.ts"].map((f) => readFile(path.join(root, "src/lib/data", f), "utf8")));
const text = sources.join("\n");
const refs = new Set([...text.matchAll(/"((?:Bukhari|Muslim|Abu Dawud) \d+|Quran \d+:\d+)"/g)].map((m) => m[1]));

const index = {};
const problems = [];
const loaded = {};
for (const [name, [id]] of Object.entries(BOOKS)) {
    loaded[name] = JSON.parse(await readFile(path.join(root, `src/lib/data/hadith/editions/eng-${id}.json`), "utf8")).hadiths;
}

for (const ref of [...refs].sort()) {
    if (ref.startsWith("Quran ")) {
        const [surah, ayah] = ref.slice(6).split(":").map(Number);
        if (!VERSES[surah - 1] || ayah < 1 || ayah > VERSES[surah - 1]) problems.push(`${ref}: no such verse`);
        continue;
    }
    const cut = ref.lastIndexOf(" ");
    const name = ref.slice(0, cut);
    const number = Number(ref.slice(cut + 1));
    // Sahih Muslim is cited by the standard (Abd al-Baqi) number, stored as arabicnumber.
    const hit = loaded[name].find((h) => h.text?.trim() && Math.floor(name === "Muslim" ? (h.arabicnumber ?? -1) : h.hadithnumber) === number);
    if (!hit) { problems.push(`${ref}: not found in the hadith library`); continue; }
    index[ref] = `/hadith/${BOOKS[name][1]}/${hit.reference.book}#hadith-${hit.hadithnumber}`;
}

if (problems.length) {
    console.error(`Reference check failed:\n- ${problems.join("\n- ")}`);
    process.exit(1);
}
const target = path.join(root, "src/lib/data/ref-index.json");
const next = `${JSON.stringify(index, null, 2)}\n`;
if ((await readFile(target, "utf8").catch(() => "")) !== next) await writeFile(target, next);
console.log(`Checked ${refs.size} references: all exist.`);
