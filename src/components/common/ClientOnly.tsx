"use client";

import { useMounted } from "@/hooks/use-mounted";

/** For parts that depend on today's date or saved progress, which the pre-built page cannot know. */
export function ClientOnly({ children }: { children: React.ReactNode }) {
    return useMounted() ? <>{children}</> : null;
}
