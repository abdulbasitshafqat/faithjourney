import type { Metadata } from "next";

export const metadata: Metadata = {
    title: { absolute: "Test the Android App | Faith Journey" },
    description: "Join the closed test of the Faith Journey Pro Android app.",
    alternates: { canonical: "/beta" },
};

export default function BetaLayout({ children }: { children: React.ReactNode }) {
    return children;
}
