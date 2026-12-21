import type { Metadata } from "next";

export const metadata: Metadata = {
    title: { absolute: "How to Make Wudu (Ablution) | Faith Journey" },
    description: "Wudu step by step, what breaks it, common mistakes and the dua to say afterwards, with sources.",
    alternates: { canonical: "/guides/wudu" },
};

export default function GuidesWuduLayout({ children }: { children: React.ReactNode }) {
    return children;
}
