import type { Metadata } from "next";

export const metadata: Metadata = {
    title: { absolute: "Islamic Calendar and Hijri Dates | Faith Journey" },
    description: "Hijri and Gregorian dates side by side, with Ramadan, Eid, Ashura and the white days.",
    alternates: { canonical: "/calendar" },
};

export default function CalendarLayout({ children }: { children: React.ReactNode }) {
    return children;
}
