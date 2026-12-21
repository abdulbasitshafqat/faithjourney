import type { Metadata } from "next";

export const metadata: Metadata = {
    title: { absolute: "How to Pray Salah Step by Step | Faith Journey" },
    description: "Learn the five daily prayers step by step with Arabic, transliteration and meaning, notes for all four schools, and a rak'ah table.",
    alternates: { canonical: "/guides/salah" },
};

export default function GuidesSalahLayout({ children }: { children: React.ReactNode }) {
    return children;
}
