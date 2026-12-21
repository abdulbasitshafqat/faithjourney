"use client";

import { useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { PageShell, PageTitle } from "@/components/common/PageShell";

/** The checklist became My Journey, which keeps its history. */
export default function DailyPracticePage() {
    const router = useRouter();
    useEffect(() => router.replace("/journey"), [router]);
    return (
        <PageShell>
            <PageTitle title="This page has moved">Your daily practice and its streak are now part of My Journey.</PageTitle>
            <Link href="/journey" className="fj-text-link">Open My Journey</Link>
        </PageShell>
    );
}
