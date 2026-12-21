import type { Metadata } from "next";

export const metadata: Metadata = {
    title: { absolute: "Explore All Features | Faith Journey" },
    description: "Quran, hadith, prayer times, Qibla, duas, lessons, guides, zakat and more.",
    alternates: { canonical: "/explore" },
};

export default function ExploreLayout({ children }: { children: React.ReactNode }) {
    return children;
}
