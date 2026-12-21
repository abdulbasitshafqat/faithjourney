import type { Metadata } from "next";

export const metadata: Metadata = {
    title: { absolute: "Signs in Creation | Faith Journey" },
    description: "Reflections on verses of the Quran about the universe, the earth and life.",
    alternates: { canonical: "/wonders" },
};

export default function WondersLayout({ children }: { children: React.ReactNode }) {
    return children;
}
