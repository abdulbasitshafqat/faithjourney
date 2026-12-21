import type { Metadata } from "next";

export const metadata: Metadata = {
    title: { absolute: "Zakat Calculator with Nisab | Faith Journey" },
    description: "Work out your zakat with a nisab check for gold and silver, business stock and debts.",
    alternates: { canonical: "/zakat" },
};

export default function ZakatLayout({ children }: { children: React.ReactNode }) {
    return children;
}
