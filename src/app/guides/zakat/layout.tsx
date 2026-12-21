import type { Metadata } from "next";

export const metadata: Metadata = {
    title: { absolute: "Zakat Guide: Nisab, Rates and Recipients | Faith Journey" },
    description: "Who pays zakat, how much nisab is, which wealth counts and who can receive it.",
    alternates: { canonical: "/guides/zakat" },
};

export default function GuidesZakatLayout({ children }: { children: React.ReactNode }) {
    return children;
}
