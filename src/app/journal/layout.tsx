import type { Metadata } from "next";

export const metadata: Metadata = {
    title: { absolute: "Private Islamic Journal | Faith Journey" },
    description: "Write reflections on the Quran and your duas. Entries stay on your device.",
    alternates: { canonical: "/journal" },
};

export default function JournalLayout({ children }: { children: React.ReactNode }) {
    return children;
}
