import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { getCanonicalSurahPath, surahNames } from "@/lib/data/surah-names";
import { cleanVerseTransliteration, getTransliteration } from "@/lib/quran-transliteration";
import type { Word } from "@/lib/api/quran";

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
