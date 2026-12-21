/** Local calendar day as YYYY-MM-DD. Never use toISOString() for this: it is UTC, so a
 *  Fajr reading in Pakistan (UTC+5) would be logged against the previous day. */
export function dayKey(date: Date = new Date()): string {
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, "0");
    const d = String(date.getDate()).padStart(2, "0");
    return `${y}-${m}-${d}`;
}

export function addDays(date: Date, days: number): Date {
    const next = new Date(date);
    next.setDate(next.getDate() + days);
    return next;
}

/** Whole days since 1 Jan 2026, in local time. Stable all day and across DST. */
export function dayNumber(date: Date = new Date()): number {
    return Math.round((Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) - Date.UTC(2026, 0, 1)) / 86400000);
}
