export type NisabBasis = "gold" | "silver";
export interface ZakatInput { cash: number; gold: number; silver: number; business: number; investments: number; receivables: number; debts: number }
export interface ZakatResult { status: "need-price" | "below" | "due"; assets: number; net: number; nisab: number | null; zakat: number }

/** 20 dinars and 200 dirhams, in grams. */
export const NISAB_GRAMS: Record<NisabBasis, number> = { gold: 87.48, silver: 612.36 };

export function calculateZakat(input: ZakatInput, basis: NisabBasis, pricePerGram: number): ZakatResult {
    const assets = input.cash + input.gold + input.silver + input.business + input.investments + input.receivables;
    const net = Math.max(0, assets - input.debts);
    if (!(pricePerGram > 0)) return { status: "need-price", assets, net, nisab: null, zakat: 0 };
    const nisab = NISAB_GRAMS[basis] * pricePerGram;
    return net >= nisab ? { status: "due", assets, net, nisab, zakat: net * 0.025 } : { status: "below", assets, net, nisab, zakat: 0 };
}
