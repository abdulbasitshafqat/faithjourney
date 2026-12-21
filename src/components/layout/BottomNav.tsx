"use client";

import { usePathname } from "next/navigation";
import Link from "next/link";
import { Home, BookOpen, Clock, ListChecks, LayoutGrid } from "lucide-react";
import { cn } from "@/lib/utils";

export function BottomNav() {
    const pathname = usePathname();

    // Hide on auth pages
    if (pathname.startsWith("/auth") || pathname.startsWith("/login")) return null;

    const links = [
        { name: "Home", href: "/", icon: Home },
        { name: "Quran", href: "/quran", icon: BookOpen },
        { name: "Prayer", href: "/prayer-times", icon: Clock },
        { name: "Journey", href: "/journey", icon: ListChecks },
        { name: "More", href: "/explore", icon: LayoutGrid },
    ];

    return (
        <div className="fixed bottom-0 left-0 right-0 z-50 bg-background/80 backdrop-blur-xl border-t border-border/50 pb-safe pt-2 px-2 md:hidden safe-area-bottom">
            <nav aria-label="Primary mobile navigation" className="flex items-center justify-around">
                {links.map((link) => {
                    const isActive = pathname === link.href || (link.href !== "/" && pathname.startsWith(link.href));
                    return (
                        <Link
                            key={link.href}
                            href={link.href}
                            aria-current={isActive ? "page" : undefined}
                            className={cn(
                                "flex min-h-14 flex-1 flex-col items-center justify-center rounded-xl px-2 py-1.5 transition-all duration-200",
                                isActive ? "text-primary" : "text-muted-foreground hover:text-foreground"
                            )}
                        >
                            <div
                                className={cn(
                                    "p-1.5 rounded-xl transition-all duration-300 mb-0.5",
                                    isActive ? "bg-primary/10 translate-y-[-2px]" : "bg-transparent"
                                )}
                            >
                                <link.icon className="h-6 w-6" />
                            </div>
                            <span className="text-[11px] font-semibold opacity-85">{link.name}</span>
                        </Link>
                    );
                })}
            </nav>
        </div>
    );
}
