"use client";

import { Button } from "@/components/ui/button";
import { Moon, Sun } from "lucide-react";
import { useTheme } from "next-themes";
import { useFontSize } from "@/components/providers/FontSizeProvider";
import { useMounted } from "@/hooks/use-mounted";

export function GlobalSettings() {
    const { fontSize, setFontSize } = useFontSize();
    const { setTheme, resolvedTheme } = useTheme();
    const mounted = useMounted();

    if (!mounted) return null;

    return (
        <div className="flex items-center gap-2" role="group" aria-label="Reading appearance">
            {/* Font Size Control */}
            <div className="flex items-center bg-muted/50 rounded-lg p-1 border">
                <Button
                    variant="ghost"
                    size="sm"
                    className="h-8 w-8"
                    onClick={() => setFontSize(Math.max(14, fontSize - 2))}
                    disabled={fontSize <= 14}
                    aria-label="Decrease Quran reading text size"
                >
                    <span className="text-xs">A-</span>
                </Button>
                <span className="w-8 text-center text-xs font-medium tabular-nums" aria-live="polite" aria-label={`Quran reading text size ${fontSize} pixels`}>
                    {fontSize}px
                </span>
                <Button
                    variant="ghost"
                    size="sm"
                    className="h-8 w-8"
                    onClick={() => setFontSize(Math.min(32, fontSize + 2))}
                    disabled={fontSize >= 32}
                    aria-label="Increase Quran reading text size"
                >
                    <span className="text-lg">A+</span>
                </Button>
            </div>

            {/* Theme Toggle */}
            <Button
                variant="outline"
                size="icon"
                className="h-10 w-10 border-muted-foreground/20"
                onClick={() => setTheme(resolvedTheme === "dark" ? "light" : "dark")}
                aria-label={`Switch to ${resolvedTheme === "dark" ? "light" : "dark"} theme`}
            >
                <Sun className="h-[1.2rem] w-[1.2rem] rotate-0 scale-100 transition-all dark:-rotate-90 dark:scale-0" />
                <Moon className="absolute h-[1.2rem] w-[1.2rem] rotate-90 scale-0 transition-all dark:rotate-0 dark:scale-100" />
                <span className="sr-only">Toggle theme</span>
            </Button>
        </div>
    );
}
