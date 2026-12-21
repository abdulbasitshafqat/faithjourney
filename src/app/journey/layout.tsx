import type { Metadata } from "next";

export const metadata: Metadata = {
    title: { absolute: "My Journey: Daily Plan, Streak and Prayer Tracker | Faith Journey" },
    description: "A five-minute daily plan with a verse, lesson, dua and dhikr, plus a streak and private prayer tracker.",
    alternates: { canonical: "/journey" },
};

export default function JourneyLayout({ children }: { children: React.ReactNode }) {
    return children;
}
