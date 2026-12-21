"use client";

import { useMemo, useState } from "react";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { UpcomingDates } from "@/components/home/UpcomingDates";
import { ChevronLeft, ChevronRight, Sparkles } from "lucide-react";
import { HIJRI_MONTHS, ISLAMIC_EVENTS, toHijri } from "@/lib/hijri";
import { useMounted } from "@/hooks/use-mounted";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";

export default function CalendarPage() {
    const mounted = useMounted();
    const [currentDate, setCurrentDate] = useState(() => new Date());
    const targetMonth = currentDate.getMonth() + 1;
    const targetYear = currentDate.getFullYear();
    // Worked out on the device: no location, account or connection needed.
    const days = useMemo(() => Array.from({ length: new Date(targetYear, targetMonth, 0).getDate() }, (_, i) => {
        const hijri = toHijri(new Date(targetYear, targetMonth - 1, i + 1, 12));
        const event = ISLAMIC_EVENTS.find((e) => e.month === hijri.month && e.day === hijri.day);
        return { day: i + 1, hijri, event, white: hijri.day >= 13 && hijri.day <= 15 && !(hijri.month === 12 && hijri.day === 13) };
    }), [targetMonth, targetYear]);

    const handlePrevMonth = () => {
        setCurrentDate(prev => new Date(prev.getFullYear(), prev.getMonth() - 1, 1));
    };

    const handleNextMonth = () => {
        setCurrentDate(prev => new Date(prev.getFullYear(), prev.getMonth() + 1, 1));
    };

    const handleToday = () => {
        setCurrentDate(new Date());
    };

    // Calculate empty slots before the first day of the month
    const firstDayOffset = useMemo(() => {
        const firstDay = new Date(targetYear, targetMonth - 1, 1);
        return firstDay.getDay(); // 0 (Sun) to 6 (Sat)
    }, [targetMonth, targetYear]);

    const first = days[0].hijri;
    const last = days[days.length - 1].hijri;
    const hijriTitle = first.month === last.month ? `${HIJRI_MONTHS[first.month - 1]} ${first.year} AH` : `${HIJRI_MONTHS[first.month - 1]} to ${HIJRI_MONTHS[last.month - 1]} ${last.year} AH`;

    const isToday = (day: number) => {
        const today = new Date();
        return today.getDate() === day && today.getMonth() === currentDate.getMonth() && today.getFullYear() === currentDate.getFullYear();
    };

    return (
        <div className="min-h-screen flex flex-col bg-background font-sans">
            <Header />

            <main className="flex-grow container mx-auto px-4 py-24">
                <div className="text-center mb-12">
                    <h1 className="text-4xl md:text-5xl font-serif font-bold text-primary mb-4">
                        Islamic Calendar
                    </h1>
                    <p className="text-muted-foreground max-w-2xl mx-auto">
                        Hijri and Gregorian dates side by side, with the days worth preparing for.
                    </p>
                </div>

                {!mounted ? <div className="min-h-screen" /> : (
                    <div className="max-w-4xl mx-auto space-y-6">
                        <Card className="bg-card/70 backdrop-blur-xl border-primary/10 shadow-2xl overflow-hidden rounded-[2rem]">
                            <CardHeader className="bg-primary/5 border-b border-primary/5 flex flex-col md:flex-row items-center justify-between py-8 px-8 gap-4">
                                <div className="space-y-2 text-center md:text-left">
                                    <div className="flex items-center justify-center md:justify-start gap-4 mb-1">
                                        <CardTitle className="font-serif text-3xl text-primary">
                                            {currentDate.toLocaleString('default', { month: 'long' })} {currentDate.getFullYear()}
                                        </CardTitle>
                                        <Button variant="outline" size="sm" onClick={handleToday} className="rounded-full h-7 text-[10px] font-bold uppercase tracking-wider px-3">
                                            Return to Today
                                        </Button>
                                    </div>
                                    <p className="text-md text-muted-foreground font-semibold flex items-center justify-center md:justify-start gap-2">
                                        <Sparkles className="h-4 w-4 text-secondary" />
                                        {hijriTitle}
                                    </p>
                                </div>
                                <div className="flex items-center gap-3 bg-white/20 p-2 rounded-2xl backdrop-blur-sm border border-white/30 shadow-lg">
                                    <Button variant="ghost" size="icon" onClick={handlePrevMonth} aria-label="Previous month" className="h-12 w-12 rounded-xl hover:bg-primary/10">
                                        <ChevronLeft className="h-6 w-6 text-primary" />
                                    </Button>
                                    <div className="w-px h-8 bg-primary/10" />
                                    <Button variant="ghost" size="icon" onClick={handleNextMonth} aria-label="Next month" className="h-12 w-12 rounded-xl hover:bg-primary/10">
                                        <ChevronRight className="h-6 w-6 text-primary" />
                                    </Button>
                                </div>
                            </CardHeader>
                            <CardContent className="p-1 md:p-6 pb-6">
                                <div className="grid grid-cols-7 gap-px md:gap-2 bg-primary/5 rounded-[1.5rem] overflow-hidden p-2">
                                    {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => (
                                        <div key={day} className="p-3 text-center text-[10px] font-black uppercase tracking-[0.2em] text-primary/70">
                                            {day}
                                        </div>
                                    ))}

                                    {/* Empty slots for previous month offset */}
                                    {[...Array(firstDayOffset)].map((_, i) => <div key={`offset-${i}`} />)}
                                    {days.map(({ day, hijri, event, white }) => {
                                        const active = isToday(day);
                                        return (
                                            <div key={day} aria-current={active ? "date" : undefined} title={event?.name ?? (white ? "White day: recommended fast" : undefined)}
                                                className={cn("flex min-h-16 flex-col justify-between rounded-xl border-2 bg-card p-1.5 md:min-h-24 md:p-3", active ? "border-primary" : "border-transparent", event ? "bg-secondary/40" : white && "bg-primary/10")}>
                                                <span className="flex items-start justify-between">
                                                    <span className={cn("text-base font-bold md:text-xl", active ? "text-primary" : "text-foreground")}>{day}</span>
                                                    <span className="text-xs font-bold text-primary">{hijri.day}</span>
                                                </span>
                                                <span className="hidden text-xs font-semibold leading-tight text-foreground md:block">{event?.name ?? (white ? "White day" : hijri.day === 1 ? HIJRI_MONTHS[hijri.month - 1] : "")}</span>
                                            </div>
                                        );
                                    })}
                                </div>
                            </CardContent>
                        </Card>

                        <ul className="flex flex-wrap gap-x-6 gap-y-2 text-sm text-muted-foreground">
                            <li className="flex items-center gap-2"><span aria-hidden className="h-4 w-4 rounded bg-secondary/60" /> Special day</li>
                            <li className="flex items-center gap-2"><span aria-hidden className="h-4 w-4 rounded bg-primary/20" /> White days (13th to 15th), a recommended fast</li>
                        </ul>
                        <section className="pt-6"><h2 className="mb-4 font-serif text-2xl font-bold text-primary">Coming up</h2><UpcomingDates limit={7} /></section>
                    </div>
                )}
            </main>

            <Footer />
        </div>
    );
}
