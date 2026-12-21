import type { Metadata } from "next";

export const metadata: Metadata = {
    title: { absolute: "Hajj Guide Day by Day | Faith Journey" },
    description: "What to do on each day of Hajj, from the 8th to the 13th of Dhul-Hijjah.",
    alternates: { canonical: "/guides/hajj" },
};

export default function GuidesHajjLayout({ children }: { children: React.ReactNode }) {
    return children;
}
