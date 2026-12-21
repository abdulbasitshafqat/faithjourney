"use client";

import Link from "next/link";
import { useState } from "react";
import { PageShell, PageTitle } from "@/components/common/PageShell";
import { SourceRefs } from "@/components/common/SourceRefs";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { calculateZakat, NISAB_GRAMS, type NisabBasis, type ZakatInput } from "@/lib/zakat";
import { cn } from "@/lib/utils";

const ASSETS: [keyof ZakatInput, string, string?][] = [
    ["cash", "Cash and bank savings"],
    ["gold", "Gold, at today's value", "Whether jewellery you wear counts depends on your school."],
    ["silver", "Silver, at today's value"],
    ["business", "Business stock, at selling price"],
    ["investments", "Shares and investments you could sell"],
    ["receivables", "Money owed to you that you expect back"],
];

const money = (value: number) => value.toLocaleString("en", { maximumFractionDigits: 2 });

function MoneyField({ id, label, hint, value, onChange }: { id: string; label: string; hint?: string; value: string; onChange: (value: string) => void }) {
    return (
        <div className="space-y-2">
            <Label htmlFor={id} className="text-base">{label}</Label>
            <Input id={id} inputMode="decimal" type="number" min="0" step="any" placeholder="0" value={value} onChange={(e) => onChange(e.target.value)} className="h-12 text-lg" aria-describedby={hint ? `${id}-hint` : undefined} />
            {hint && <p id={`${id}-hint`} className="text-sm text-muted-foreground">{hint}</p>}
        </div>
    );
}

export default function ZakatPage() {
    const [form, setForm] = useState<Record<string, string>>({});
    const [basis, setBasis] = useState<NisabBasis>("silver");
    const [price, setPrice] = useState("");
    const set = (key: string) => (value: string) => setForm((prev) => ({ ...prev, [key]: value }));
    const number = (key: string) => Math.max(0, parseFloat(form[key] ?? "") || 0);

    const input = Object.fromEntries([...ASSETS.map(([key]) => key), "debts"].map((key) => [key, number(key)])) as unknown as ZakatInput;
    const result = calculateZakat(input, basis, parseFloat(price) || 0);

    return (
        <PageShell>
            <div className="mx-auto max-w-5xl">
                <PageTitle title="Zakat Calculator">For cash, gold, silver, trade goods and investments, after one lunar year. Crops and livestock have their own rules. Use one currency throughout. Nothing you type leaves this page.</PageTitle>
                <div className="grid items-start gap-12 lg:grid-cols-[1.2fr_1fr]">
                    <div className="space-y-12">
                        <section className="space-y-5">
                            <h2 className="font-serif text-2xl font-bold text-primary">1. Today&apos;s nisab</h2>
                            <p className="leading-relaxed text-muted-foreground">Zakat is due only if your wealth reaches nisab. Scholars use silver or gold as the measure, so follow the one you were taught. Look up today&apos;s price per gram in your own currency and enter it here.</p>
                            <div role="radiogroup" aria-label="Nisab basis" className="grid gap-3 sm:grid-cols-2">
                                {(["silver", "gold"] as const).map((option) => (
                                    <button key={option} type="button" role="radio" aria-checked={basis === option} onClick={() => setBasis(option)} className={cn("min-h-16 rounded-xl border-2 p-4 text-left", basis === option ? "border-primary bg-primary/10" : "border-border bg-card")}>
                                        <span className="block font-bold capitalize">{option}</span>
                                        <span className="text-sm text-muted-foreground">{NISAB_GRAMS[option]} g{option === "silver" ? ", the lower threshold" : ", the higher threshold"}</span>
                                    </button>
                                ))}
                            </div>
                            <MoneyField id="price" label={`Price of one gram of ${basis}`} value={price} onChange={setPrice} />
                        </section>
                        <section className="space-y-5">
                            <h2 className="font-serif text-2xl font-bold text-primary">2. What you own</h2>
                            {ASSETS.map(([key, label, hint]) => <MoneyField key={key} id={key} label={label} hint={hint} value={form[key] ?? ""} onChange={set(key)} />)}
                        </section>
                        <section className="space-y-5">
                            <h2 className="font-serif text-2xl font-bold text-primary">3. What you owe now</h2>
                            <MoneyField id="debts" label="Bills and debts due now" hint="Count only what is due, not the whole of a long loan. The Shafi'i school generally does not deduct debts." value={form.debts ?? ""} onChange={set("debts")} />
                        </section>
                    </div>

                    <section aria-live="polite" className="rounded-3xl bg-primary p-6 text-primary-foreground lg:sticky lg:top-24 lg:p-8">
                        <h2 className="font-serif text-2xl font-bold">Your zakat</h2>
                        <p className="mt-4 font-serif text-5xl font-bold tabular-nums">{result.status === "due" ? money(result.zakat) : result.status === "below" ? "0" : "Not yet"}</p>
                        <p className="mt-3 leading-relaxed">
                            {result.status === "due" && "Your wealth is at or above nisab. If it has stayed there for a lunar year, 2.5% is due."}
                            {result.status === "below" && "Your wealth is below nisab, so no zakat is due. You can still give sadaqah."}
                            {result.status === "need-price" && `Enter the price of one gram of ${basis} so we can check your nisab first.`}
                        </p>
                        <dl className="mt-6 space-y-2 border-t border-primary-foreground/25 pt-5">
                            <div className="flex justify-between gap-4"><dt>Total wealth</dt><dd className="font-bold tabular-nums">{money(result.assets)}</dd></div>
                            <div className="flex justify-between gap-4"><dt>Debts due</dt><dd className="font-bold tabular-nums">{money(input.debts)}</dd></div>
                            <div className="flex justify-between gap-4"><dt>Zakatable</dt><dd className="font-bold tabular-nums">{money(result.net)}</dd></div>
                            <div className="flex justify-between gap-4"><dt>Nisab</dt><dd className="font-bold tabular-nums">{result.nisab ? money(result.nisab) : "Needs price"}</dd></div>
                        </dl>
                    </section>
                </div>
                <div className="mt-14 max-w-2xl space-y-4">
                    <p className="leading-relaxed text-muted-foreground">This covers money, metals and trade goods. Crops and livestock have their own rules. For pensions, property or a complex business, ask a scholar. The <Link href="/guides/zakat" className="font-semibold text-primary underline underline-offset-4">zakat guide</Link> explains who can receive it.</p>
                    <SourceRefs refs={["Bukhari 1454", "Bukhari 1405", "Abu Dawud 1573", "Quran 9:60"]} />
                </div>
            </div>
        </PageShell>
    );
}
