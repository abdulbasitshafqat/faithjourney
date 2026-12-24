"use client";

import { useMounted } from "@/hooks/use-mounted";

/** Pages are built ahead of time, so a year printed at build time is wrong after New Year. */
export function CurrentYear() {
    return useMounted() ? <>{new Date().getFullYear()} </> : null;
}
