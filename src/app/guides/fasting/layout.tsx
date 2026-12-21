import type { Metadata } from "next";

export const metadata: Metadata = {
    title: { absolute: "How to Fast in Ramadan | Faith Journey" },
    description: "Intention, suhoor, iftar dua, who is excused, what breaks the fast and how to make up missed days.",
    alternates: { canonical: "/guides/fasting" },
};

export default function GuidesFastingLayout({ children }: { children: React.ReactNode }) {
    return children;
}
