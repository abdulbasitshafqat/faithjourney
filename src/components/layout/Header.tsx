
"use client";

import Link from "next/link";
import { Menu, Bookmark, LogOut, MoonStar, UserRound } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
    Sheet,
    SheetContent,
    SheetDescription,
    SheetHeader,
    SheetTitle,
    SheetTrigger,
} from "@/components/ui/sheet";
import { useState, useEffect } from "react";
import { usePathname } from "next/navigation";
import { User, Session, AuthChangeEvent } from "@supabase/supabase-js";
import { supabase } from "@/lib/supabase";
import { GlobalSettings } from "@/components/ui/global-settings";
import { cn } from "@/lib/utils";
import { useAppLanguage } from "@/components/providers/LanguageProvider";

export function Header() {
    const [isScrolled, setIsScrolled] = useState(false);
    const [scrollProgress, setScrollProgress] = useState(0);
    const [user, setUser] = useState<User | null>(null);
    const pathname = usePathname();
    const { t } = useAppLanguage();
    const displayName = getDisplayName(user);
    const firstName = displayName.split(/\s+/)[0] || "friend";
    const avatarUrl = getAvatarUrl(user);
    const primaryLinks = [
        { name: t("nav.today"), href: "/", active: pathname === "/" },
        { name: t("nav.quran"), href: "/quran", active: pathname.startsWith("/quran") && !pathname.startsWith("/quran/listen") },
        { name: t("nav.listen"), href: "/quran/listen", active: pathname.startsWith("/quran/listen") },
        { name: t("nav.worship"), href: "/worship", active: ["/worship", "/prayer-times", "/qibla", "/duas", "/tasbih", "/guides", "/hadith", "/calendar", "/zakat", "/ruqyah"].some((path) => pathname.startsWith(path)) },
        { name: t("nav.journey"), href: "/profile", active: ["/profile", "/bookmarks", "/notes", "/settings", "/journey", "/learn", "/journal"].some((path) => pathname.startsWith(path)) },
    ];

    useEffect(() => {
        const handleScroll = () => {
            setIsScrolled(window.scrollY > 10);

            // Calculate scroll progress for the progress bar
            const winScroll = document.body.scrollTop || document.documentElement.scrollTop;
            const height = document.documentElement.scrollHeight - document.documentElement.clientHeight;
            const scrolled = (winScroll / height) * 100;
            setScrollProgress(scrolled);
        };
        window.addEventListener("scroll", handleScroll);

        // Auth listener
        supabase.auth.getSession().then(({ data: { session } }) => {
            setUser(session?.user ?? null);
        }).catch((error) => {
            console.warn("Authentication session is temporarily unavailable.", error);
            setUser(null);
        });

        const { data: { subscription } } = supabase.auth.onAuthStateChange((_event: AuthChangeEvent, session: Session | null) => {
            setUser(session?.user ?? null);
        });

        return () => {
            window.removeEventListener("scroll", handleScroll);
            subscription.unsubscribe();
        };
    }, []);

    const handleSignOut = async () => {
        await supabase.auth.signOut();
    };

    return (
        <header className={`fj-app-header fixed top-0 z-50 w-full border-b transition-all duration-300 ${isScrolled ? "border-border/70 bg-background/92 shadow-sm backdrop-blur-xl" : "border-transparent bg-background/72 backdrop-blur-md"}`}>
            <div className="container mx-auto flex h-[4.5rem] items-center justify-between px-4">
                {/* Logo */}
                <Link href="/" className="group flex items-center space-x-2.5" aria-label="Faith Journey home">
                    <div className="flex h-9 w-9 items-center justify-center rounded-full border border-secondary/30 bg-secondary/10 transition-colors group-hover:bg-secondary/20">
                        <MoonStar className="h-[1.15rem] w-[1.15rem] -rotate-12 text-secondary" />
                    </div>
                    <span className="font-serif text-[1.35rem] font-semibold tracking-[-0.03em] text-foreground md:text-[1.45rem]">
                        Faith Journey
                    </span>
                </Link>

                {/* Desktop Navigation */}
                <nav aria-label={t("nav.primary")} className="hidden items-center space-x-6 lg:flex">
                    {primaryLinks.map((link) => (
                        <Link
                            key={link.href}
                            href={link.href}
                            aria-current={link.active ? "page" : undefined}
                            className={cn(
                                "relative py-2 text-xs font-bold tracking-wide transition-all duration-200",
                                link.active
                                    ? "text-primary"
                                    : "text-foreground/70 hover:text-primary"
                            )}
                        >
                            {link.name}
                            {link.active && (
                                <span className="absolute bottom-0 left-1/2 h-1 w-1 -translate-x-1/2 rounded-full bg-secondary" />
                            )}
                        </Link>
                    ))}
                </nav>

                {/* Actions */}
                <div className="hidden items-center space-x-2 md:flex">
                    {user ? (
                        <>
                            <Link
                                href="/profile"
                                className="mr-1 flex min-h-11 items-center gap-2 rounded-full border border-border/70 bg-card/55 py-1.5 pl-1.5 pr-3 transition-colors hover:border-secondary/40 hover:bg-card"
                                aria-label={`Signed in as ${displayName}. Open settings.`}
                            >
                                <ProfileAvatar name={displayName} avatarUrl={avatarUrl} />
                                <span className="hidden max-w-32 text-left xl:block">
                                    <span className="block text-[9px] font-bold uppercase tracking-[0.12em] text-secondary">{t("nav.greeting")}</span>
                                    <span className="block truncate text-xs font-bold text-foreground">{firstName}</span>
                                </span>
                            </Link>
                            <Link href="/bookmarks" title="My Bookmarks" aria-label="My Bookmarks">
                                <Button variant="ghost" size="icon" className="text-primary hover:text-primary/80" aria-label="My Bookmarks">
                                    <Bookmark className="h-5 w-5" />
                                </Button>
                            </Link>
                            <Button variant="outline" size="icon" className="rounded-full" onClick={handleSignOut} aria-label="Sign out">
                                <LogOut className="h-4 w-4" />
                            </Button>
                        </>
                    ) : (
                        <Link href="/login">
                            <Button variant="outline" size="sm">
                                {t("nav.signIn")}
                            </Button>
                        </Link>
                    )}
                    <GlobalSettings />
                    <Link href="/settings">
                        <Button size="sm" variant="ghost" className="text-muted-foreground hover:text-primary">
                            More
                        </Button>
                    </Link>
                </div>

                {/* Mobile Menu */}
                <div className="flex items-center gap-2 md:hidden">
                    {user && (
                        <Link href="/profile" aria-label={`Assalamu alaikum, ${firstName}. Open profile.`}>
                            <ProfileAvatar name={displayName} avatarUrl={avatarUrl} compact />
                        </Link>
                    )}
                    <Sheet>
                        <SheetTrigger asChild>
                            <Button
                                variant="ghost"
                                size="icon"
                                className="h-11 w-11 rounded-full border border-border/60 bg-card/55 hover:bg-accent"
                                aria-label={t("nav.openMenu")}
                            >
                                <Menu className="h-5 w-5 text-foreground" />
                            </Button>
                        </SheetTrigger>
                        <SheetContent side="right" className="w-[310px] border-l-border bg-background/96 backdrop-blur-xl sm:w-[360px]">
                            <SheetHeader className="mb-6 border-b border-border/70 pb-6 text-left">
                                <Link href="/" className="flex items-center gap-3">
                                    <div className="w-10 h-10 bg-primary/10 rounded-xl flex items-center justify-center">
                                        <MoonStar className="h-6 w-6 -rotate-12 text-secondary" />
                                    </div>
                                    <SheetTitle className="font-serif text-2xl tracking-tight text-foreground">Faith Journey</SheetTitle>
                                    <SheetDescription className="sr-only">
                                        Browse Faith Journey features and account settings.
                                    </SheetDescription>
                                </Link>
                            </SheetHeader>

                            <div className="flex flex-col h-full">
                                {user && (
                                    <div className="mb-5 flex items-center gap-3 rounded-2xl border border-secondary/20 bg-secondary/[0.07] p-3.5">
                                        <ProfileAvatar name={displayName} avatarUrl={avatarUrl} />
                                        <div className="min-w-0">
                                            <p className="text-[10px] font-extrabold uppercase tracking-[0.14em] text-secondary">{t("nav.greeting")}</p>
                                            <p className="truncate font-serif text-lg font-semibold text-foreground">{displayName}</p>
                                            <p className="truncate text-[10px] text-muted-foreground">{user.email}</p>
                                        </div>
                                    </div>
                                )}
                                <div className="flex flex-col gap-2">
                                    {primaryLinks.map((link) => (
                                        <Link
                                            key={link.href}
                                            href={link.href}
                                            aria-current={link.active ? "page" : undefined}
                                            className={cn(
                                                "flex items-center justify-between p-3 rounded-xl transition-all duration-200 group",
                                                link.active
                                                    ? "bg-primary/10 text-primary"
                                                    : "hover:bg-muted text-foreground/80 hover:text-primary"
                                            )}
                                        >
                                            <span className="text-lg font-medium font-serif">{link.name}</span>
                                            {link.active && (
                                                <div className="w-1.5 h-1.5 rounded-full bg-primary" />
                                            )}
                                        </Link>
                                    ))}

                                    {user && (
                                        <div className="mt-2 grid gap-2">
                                            <Link href="/profile" className="flex items-center justify-between rounded-xl border border-secondary/15 p-3 text-primary transition-all duration-200 hover:bg-muted">
                                                <span className="flex items-center gap-2 font-serif text-lg font-medium"><UserRound className="h-4 w-4" /> {t("nav.myJourney")}</span>
                                            </Link>
                                            <Link href="/bookmarks" className="flex items-center justify-between rounded-xl border border-primary/10 p-3 text-primary transition-all duration-200 hover:bg-muted">
                                                <span className="flex items-center gap-2 font-serif text-lg font-medium"><Bookmark className="h-4 w-4" /> {t("nav.bookmarks")}</span>
                                            </Link>
                                        </div>
                                    )}
                                    <Link href="/journey" className="flex items-center justify-between rounded-xl p-3 text-foreground/80 transition-all duration-200 hover:bg-muted hover:text-primary"><span className="font-serif text-lg font-medium">Daily plan and streak</span></Link>
                                    <Link href="/learn" className="flex items-center justify-between rounded-xl p-3 text-foreground/80 transition-all duration-200 hover:bg-muted hover:text-primary"><span className="font-serif text-lg font-medium">Two-minute lessons</span></Link>
                                </div>

                                <div className="mt-auto pb-8 pt-6 border-t border-primary/10 flex flex-col gap-4">
                                    <div className="flex flex-col gap-3">
                                        {user ? (
                                            <Button variant="outline" className="w-full h-11 rounded-xl border-primary/20 hover:bg-destructive/5 hover:text-destructive hover:border-destructive/30 justify-start px-4" onClick={handleSignOut}>
                                                {t("nav.signOut")}
                                            </Button>
                                        ) : (
                                            <Link href="/login">
                                                <Button variant="outline" className="w-full h-11 rounded-xl border-primary/20 justify-start px-4 font-serif">
                                                    {t("nav.signIn")}
                                                </Button>
                                            </Link>
                                        )}
                                        <Link href="/settings">
                                            <Button className="w-full h-11 rounded-xl bg-primary text-primary-foreground hover:bg-primary/90 justify-between px-4 font-serif group">
                                                {t("nav.moreSettings")}
                                                <span className="bg-white/20 p-1 rounded-md group-hover:bg-white/30 transition-colors">
                                                    <Menu className="h-4 w-4" />
                                                </span>
                                            </Button>
                                        </Link>
                                    </div>
                                    <div className="flex justify-center bg-muted/30 p-4 rounded-2xl">
                                        <GlobalSettings />
                                    </div>
                                </div>
                            </div>
                        </SheetContent>
                    </Sheet>
                </div>
            </div>

            {/* Reading Progress Bar (visible on Quran/Hadith pages) */}
            {(pathname.includes("/quran") || pathname.includes("/hadith")) && (
                <div className="h-1 w-full bg-primary/5 absolute bottom-0">
                    <div
                        className="h-full bg-primary transition-all duration-150 ease-out"
                        style={{ width: `${scrollProgress}%` }}
                    />
                </div>
            )}
        </header>
    );
}

function getDisplayName(user: User | null) {
    if (!user) return "Guest";
    const metadata = user.user_metadata;
    const candidate = [metadata?.full_name, metadata?.name, metadata?.display_name]
        .find((value): value is string => typeof value === "string" && value.trim().length > 0);
    if (candidate) return candidate.trim();
    return user.email?.split("@")[0]?.replace(/[._-]+/g, " ").replace(/\b\w/g, (letter) => letter.toUpperCase()) || "Faith Journey member";
}

function getAvatarUrl(user: User | null) {
    if (!user) return null;
    const metadata = user.user_metadata;
    const candidate = [metadata?.avatar_url, metadata?.picture]
        .find((value): value is string => typeof value === "string" && /^https:\/\//.test(value));
    return candidate || null;
}

function ProfileAvatar({ name, avatarUrl, compact = false }: { name: string; avatarUrl: string | null; compact?: boolean }) {
    const initial = name.trim().charAt(0).toUpperCase() || "F";
    return (
        <span
            className={cn(
                "relative flex shrink-0 items-center justify-center overflow-hidden rounded-full border border-secondary/35 bg-primary font-serif font-bold text-[var(--fj-gold-soft)] shadow-sm",
                compact ? "h-10 w-10 text-sm" : "h-9 w-9 text-sm",
            )}
            aria-hidden="true"
        >
            {avatarUrl ? (
                <span className="absolute inset-0 bg-cover bg-center" style={{ backgroundImage: `url(${JSON.stringify(avatarUrl).slice(1, -1)})` }} />
            ) : (
                <>{initial || <UserRound className="h-4 w-4" />}</>
            )}
        </span>
    );
}
