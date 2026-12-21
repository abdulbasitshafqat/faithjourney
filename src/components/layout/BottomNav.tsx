"use client";

import { usePathname } from "next/navigation";
import Link from "next/link";
import { House, BookOpenText, Headphones, Sparkles, UserRound } from "lucide-react";
import { cn } from "@/lib/utils";
import { useAppLanguage } from "@/components/providers/LanguageProvider";

export function BottomNav() {
    const pathname = usePathname();
    const { t } = useAppLanguage();

    // Hide on auth pages
    if (pathname.startsWith("/auth") || pathname.startsWith("/login")) return null;

    const links = [
        { name: t("nav.today"), href: "/", icon: House, active: pathname === "/" },
        { name: t("nav.quran"), href: "/quran", icon: BookOpenText, active: pathname.startsWith("/quran") && !pathname.startsWith("/quran/listen") },
        { name: t("nav.listen"), href: "/quran/listen", icon: Headphones, active: pathname.startsWith("/quran/listen") },
        { name: t("nav.worship"), href: "/worship", icon: Sparkles, active: ["/worship", "/prayer-times", "/qibla", "/duas", "/tasbih", "/guides", "/hadith", "/calendar", "/zakat", "/ruqyah"].some((path) => pathname.startsWith(path)) },
        { name: t("nav.journey"), href: "/profile", icon: UserRound, active: ["/profile", "/bookmarks", "/notes", "/settings", "/journey", "/learn", "/journal"].some((path) => pathname.startsWith(path)) },
    ];

    return (
        <div className="fj-bottom-nav fixed inset-x-0 bottom-0 z-50 border-t border-border/70 bg-background/94 px-2 pt-1.5 shadow-[0_-12px_35px_rgba(0,0,0,0.08)] backdrop-blur-2xl md:hidden">
            <nav aria-label={t("nav.mobile")} className="mx-auto flex max-w-lg items-center justify-around">
                {links.map((link) => {
                    const isActive = link.active;
                    return (
                        <Link
                            key={link.href}
                            href={link.href}
                            aria-current={isActive ? "page" : undefined}
                            className={cn(
                                "relative flex min-h-[3.9rem] flex-1 flex-col items-center justify-center rounded-xl px-2 py-1 transition-all duration-200",
                                isActive ? "text-[var(--fj-gold-text)]" : "text-muted-foreground hover:text-foreground"
                            )}
                        >
                            <div
                                className={cn(
                                    "mb-0.5 rounded-xl p-1 transition-all duration-300",
                                    isActive ? "-translate-y-0.5" : "bg-transparent"
                                )}
                            >
                                <link.icon className="h-[1.35rem] w-[1.35rem]" strokeWidth={isActive ? 2.3 : 1.8} />
                            </div>
                            <span className="text-[11px] font-bold tracking-wide">{link.name}</span>
                            {isActive && <span className="absolute bottom-0.5 h-1 w-1 rounded-full bg-secondary" />}
                        </Link>
                    );
                })}
            </nav>
        </div>
    );
}
