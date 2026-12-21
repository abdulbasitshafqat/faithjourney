import type { Metadata } from "next";

export const metadata: Metadata = {
    title: { absolute: "99 Names of Allah with Meaning | Faith Journey" },
    description: "The 99 Names of Allah in Arabic with transliteration, meaning and reflections.",
    alternates: { canonical: "/names" },
};

export default function NamesLayout({ children }: { children: React.ReactNode }) {
    return children;
}
