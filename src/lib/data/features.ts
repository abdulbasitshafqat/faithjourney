import { BookOpen, BookText, Bookmark, Calculator, CalendarDays, Clock, Compass, GraduationCap, HandHeart, Heart, ListChecks, NotebookPen, Settings, Sparkles, Star, Bell, CircleDot, type LucideIcon } from "lucide-react";

export interface Feature { name: string; href: string; detail: string; icon: LucideIcon }
export interface FeatureGroup { title: string; items: Feature[] }

export const featureGroups: FeatureGroup[] = [
    { title: "Every day", items: [
        { name: "My Journey", href: "/journey", detail: "Today's plan, streak and prayer tracker", icon: ListChecks },
        { name: "Prayer Times", href: "/prayer-times", detail: "Accurate times with adhan alerts", icon: Clock },
        { name: "Qibla", href: "/qibla", detail: "Live compass to the Kaaba", icon: Compass },
        { name: "Tasbih", href: "/tasbih", detail: "Count your dhikr", icon: CircleDot },
        { name: "Journal", href: "/journal", detail: "Private reflections", icon: NotebookPen },
    ] },
    { title: "Read", items: [
        { name: "Quran", href: "/quran", detail: "114 surahs with audio, English and Urdu", icon: BookOpen },
        { name: "Hadith", href: "/hadith", detail: "Bukhari, Muslim and Abu Dawud", icon: BookText },
        { name: "Duas", href: "/duas", detail: "Morning, evening and every occasion", icon: Heart },
        { name: "99 Names", href: "/names", detail: "Meanings and reflections", icon: Star },
        { name: "Bookmarks", href: "/bookmarks", detail: "Everything you saved", icon: Bookmark },
    ] },
    { title: "Learn", items: [
        { name: "Learning Paths", href: "/learn", detail: "Two-minute lessons with a quiz", icon: GraduationCap },
        { name: "Guides", href: "/guides", detail: "Prayer, purification, Eid, travel and more", icon: HandHeart },
        { name: "Articles", href: "/knowledge", detail: "Faith, history and character", icon: BookText },
        { name: "Signs in Creation", href: "/wonders", detail: "Reflections on the world around us", icon: Sparkles },
    ] },
    { title: "Plan", items: [
        { name: "Islamic Calendar", href: "/calendar", detail: "Hijri dates and coming events", icon: CalendarDays },
        { name: "Zakat Calculator", href: "/zakat", detail: "With a nisab check", icon: Calculator },
        { name: "Reminders", href: "/settings/notifications", detail: "Choose what reaches you", icon: Bell },
        { name: "Settings", href: "/settings", detail: "Theme, translation and times", icon: Settings },
    ] },
];
