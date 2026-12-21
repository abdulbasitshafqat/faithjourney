import type { Metadata } from "next";

export const metadata: Metadata = {
    title: { absolute: "Support Faith Journey | Faith Journey" },
    description: "Help keep Faith Journey free and without ads.",
    alternates: { canonical: "/support" },
};

export default function SupportLayout({ children }: { children: React.ReactNode }) {
    return children;
}
