import type { Metadata } from "next";

export const metadata: Metadata = {
    title: { absolute: "Qibla Finder and Compass | Faith Journey" },
    description: "Find the direction of the Kaaba from your location with a live compass and exact bearing.",
    alternates: { canonical: "/qibla" },
};

export default function QiblaLayout({ children }: { children: React.ReactNode }) {
    return children;
}
