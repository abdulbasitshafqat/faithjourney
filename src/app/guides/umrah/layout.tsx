import type { Metadata } from "next";

export const metadata: Metadata = {
    title: { absolute: "Umrah Guide Step by Step | Faith Journey" },
    description: "Ihram, tawaf, sa'i and leaving ihram, with the duas for each step.",
    alternates: { canonical: "/guides/umrah" },
};

export default function GuidesUmrahLayout({ children }: { children: React.ReactNode }) {
    return children;
}
