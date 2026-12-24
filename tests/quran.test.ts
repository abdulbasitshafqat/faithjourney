import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { getCanonicalSurahPath, surahNames } from "@/lib/data/surah-names";
import { cleanVerseTransliteration, getTransliteration } from "@/lib/quran-transliteration";
import { getAyahs, type Word } from "@/lib/api/quran";

const word = (text: string, char_type_name = "word") => ({ char_type_name, transliteration: { text, language_name: "english" } }) as Word;

test("every surah has one clean, unique address", () => {
    const paths = surahNames.map((_, index) => getCanonicalSurahPath(index + 1));
    assert.equal(new Set(paths).size, 114);
    paths.forEach((path, index) => assert.match(path, new RegExp(`^/quran/${index + 1}-[a-z-]+$`)));
});

test("old surah addresses redirect to pages that exist", () => {
    const { redirects } = JSON.parse(readFileSync("vercel.json", "utf8")) as { redirects: { source: string; destination: string }[] };
    assert.equal(redirects.length, 6);
    for (const { source, destination } of redirects) {
        const id = Number(destination.match(/\d+/)?.[0]);
        assert.equal(destination, getCanonicalSurahPath(id));
        assert.notEqual(source, destination);
        assert.ok(source.startsWith(`/quran/${id}-`));
    }
});

test("transliteration uses the word readings and skips the verse number", () => {
    const words = [word("mā"), word("waddaʿaka"), word("rabbuka"), word("wamā"), word("qalā"), word("(3)", "end")];
    assert.equal(getTransliteration({ words }), "mā waddaʿaka rabbuka wamā qalā");
});

test("transliteration falls back to a cleaned verse, never raw codes", () => {
    const translations = [{ id: 1, resource_id: 57, text: "Ma waddaAAaka <u>r</u>abbuka", resource_name: "", language_name: "" }];
    assert.equal(getTransliteration({ translations }), "Ma waddaʿaka rabbuka");
    assert.equal(getTransliteration({ words: [word("mā"), word("")], translations }), "Ma waddaʿaka rabbuka");
    assert.equal(cleanVerseTransliteration("ta/khuthuhu  AAindahu"), "taʾkhuthuhu ʿindahu");
    assert.equal(getTransliteration({}), "");
});

test("a long surah hands over its first page, then returns every ayah in order", async () => {
    const original = globalThis.fetch;
    const pages: number[] = [];
    globalThis.fetch = (async (input: string) => {
        const page = Number(new URL(input).searchParams.get("page"));
        pages.push(page);
        await new Promise((resolve) => setTimeout(resolve, page === 2 ? 30 : 5)); // page 2 arrives last
        const verses = Array.from({ length: page === 3 ? 20 : 50 }, (_, index) => ({ id: (page - 1) * 50 + index + 1 }));
        return new Response(JSON.stringify({ verses, pagination: { total_pages: 3 } }));
    }) as typeof fetch;
    try {
        let first = 0;
        const ayahs = await getAyahs(3, "20", (loaded) => { first = loaded.length; assert.deepEqual(pages, [1]); });
        assert.equal(first, 50);
        assert.deepEqual(ayahs.map((ayah) => ayah.id), Array.from({ length: 120 }, (_, index) => index + 1));
    } finally {
        globalThis.fetch = original;
    }
});
