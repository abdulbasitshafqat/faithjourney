import type { Metadata } from "next";

export const metadata: Metadata = {
    title: { absolute: "Rak'ah Table for the Five Daily Prayers | Faith Journey" },
    description: "How many rak'ahs of fard, sunnah, nafl and witr are in Fajr, Dhuhr, Asr, Maghrib and Isha.",
    alternates: { canonical: "/guides/salah/tables" },
};

export default function GuidesSalahTablesLayout({ children }: { children: React.ReactNode }) {
    return children;
}
