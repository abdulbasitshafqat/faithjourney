import type { Metadata } from "next";

export const metadata: Metadata = {
    title: { absolute: "Janazah (Funeral) Prayer Guide | Faith Journey" },
    description: "The rights of the deceased and how to pray the funeral prayer, with Arabic and translation.",
    alternates: { canonical: "/guides/janazah" },
};

export default function GuidesJanazahLayout({ children }: { children: React.ReactNode }) {
    return children;
}
