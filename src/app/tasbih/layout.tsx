import type { Metadata } from "next";

export const metadata: Metadata = {
    title: { absolute: "Digital Tasbih Counter | Faith Journey" },
    description: "Count your dhikr with targets, sound, vibration and history. Free and without ads.",
    alternates: { canonical: "/tasbih" },
};

export default function TasbihLayout({ children }: { children: React.ReactNode }) {
    return children;
}
