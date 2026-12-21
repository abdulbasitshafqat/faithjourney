import type { Metadata } from "next";

export const metadata: Metadata = {
    title: { absolute: "Terms of Service | Faith Journey" },
    description: "The terms for using the Faith Journey website and app.",
    alternates: { canonical: "/terms" },
};

export default function TermsLayout({ children }: { children: React.ReactNode }) {
    return children;
}
