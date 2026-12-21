"use client";

import { CheckCircle2, Circle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { toggleGuideRead, useJourney } from "@/lib/journey/store";

export function GuideReadButton({ slug }: { slug: string }) {
    const done = Boolean(useJourney().guides[slug]);
    return (
        <Button type="button" variant={done ? "outline" : "default"} aria-pressed={done} onClick={() => toggleGuideRead(slug)} className="min-h-11 gap-2 rounded-xl">
            {done ? <CheckCircle2 className="h-4 w-4" /> : <Circle className="h-4 w-4" />}
            {done ? "Read" : "Mark as read"}
        </Button>
    );
}
