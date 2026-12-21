import type { Metadata } from "next";

export const metadata: Metadata = {
    title: { absolute: "Learn Islam in Two-Minute Lessons | Faith Journey" },
    description: "Free short lessons with quizzes on faith, character and stories from the Quran. Nothing is locked.",
    alternates: { canonical: "/learn" },
};

export default function LearnLayout({ children }: { children: React.ReactNode }) {
    return children;
}
