"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { BookOpenText, Heart, MoonStar, Star } from "lucide-react";

export function SplashScreen({ onFinish }: { onFinish: () => void }) {
    const [isVisible, setIsVisible] = useState(true);
    const reduceMotion = useReducedMotion();

    useEffect(() => {
        // Keep the brand moment visible for a full three seconds on every cold
        // app start, including when the user prefers reduced motion.
        const duration = 3000;
        const exitDuration = reduceMotion ? 0 : 320;
        const exitTimer = window.setTimeout(() => setIsVisible(false), duration);
        const finishTimer = window.setTimeout(onFinish, duration + exitDuration);
        return () => {
            window.clearTimeout(exitTimer);
            window.clearTimeout(finishTimer);
        };
    }, [onFinish, reduceMotion]);

    return (
        <AnimatePresence>
            {isVisible && (
                <motion.div
                    initial={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: reduceMotion ? 0 : 0.32, ease: "easeOut" }}
                    className="fixed inset-0 z-[100] flex select-none items-center justify-center overflow-hidden bg-[#06261f] px-6 text-[#f7e7c4]"
                    role="status"
                    aria-live="polite"
                    aria-label="Opening Faith Journey Pro"
                >
                    <motion.div
                        aria-hidden="true"
                        initial={{ opacity: 0, scale: 0.7 }}
                        animate={{ opacity: [0, 0.2, 0.14], scale: [0.72, 1, 1.04] }}
                        transition={{ duration: reduceMotion ? 0 : 2.6, times: [0, 0.45, 1], ease: "easeOut" }}
                        className="absolute h-[22rem] w-[22rem] rounded-full border border-[#d5ae6d]/35 sm:h-[30rem] sm:w-[30rem]"
                    />
                    <motion.div
                        aria-hidden="true"
                        initial={{ opacity: 0, scale: 0.78 }}
                        animate={{ opacity: [0, 0.25, 0.16], scale: [0.78, 1, 1.03] }}
                        transition={{ duration: reduceMotion ? 0 : 2.35, delay: 0.08, times: [0, 0.45, 1], ease: "easeOut" }}
                        className="absolute h-60 w-60 rounded-full border border-[#d5ae6d]/40 sm:h-80 sm:w-80"
                    />

                    <motion.div
                        aria-hidden="true"
                        initial={{ x: "-60vw", opacity: 0 }}
                        animate={reduceMotion ? { opacity: 0 } : { x: ["-60vw", "0vw", "58vw"], opacity: [0, 0.18, 0] }}
                        transition={{ duration: 2.2, delay: 0.35, ease: "easeInOut" }}
                        className="absolute h-[130vh] w-16 rotate-12 bg-gradient-to-r from-transparent via-[#f4d49c] to-transparent blur-2xl"
                    />

                    <div className="relative flex max-w-sm flex-col items-center text-center">
                        <motion.div
                            initial={{ opacity: 0, y: 12, scale: 0.9 }}
                            animate={{ opacity: 1, y: 0, scale: [0.9, 1.035, 1] }}
                            transition={{ duration: reduceMotion ? 0 : 0.8, times: [0, 0.72, 1], ease: "easeOut" }}
                            className="relative flex h-24 w-24 items-center justify-center rounded-[2rem] border border-[#d5ae6d]/45 bg-[#0b3b31] shadow-[0_18px_60px_rgba(0,0,0,.3)]"
                        >
                            <motion.span
                                aria-hidden="true"
                                initial={{ rotate: -28, x: -8, y: 8, opacity: 0 }}
                                animate={{ rotate: -12, x: 0, y: 0, opacity: 1 }}
                                transition={{ duration: reduceMotion ? 0 : 0.75, delay: 0.18, ease: "easeOut" }}
                                className="absolute -right-3 -top-3"
                            >
                                <MoonStar className="h-8 w-8 text-[#d5ae6d]" strokeWidth={1.5} />
                            </motion.span>
                            <motion.span
                                aria-hidden="true"
                                initial={{ opacity: 0, x: -42, y: 24, scale: 0.6 }}
                                animate={reduceMotion ? { opacity: 1, x: 0, y: 0, scale: 1 } : { opacity: [0, 1, 1], x: [-42, 10, 0], y: [24, -34, 0], scale: [0.6, 1.15, 1] }}
                                transition={{ duration: 1.25, delay: 0.45, times: [0, 0.65, 1], ease: "easeInOut" }}
                                className="absolute -right-1 top-1 text-[#fff2d3]"
                            >
                                <Star className="h-3.5 w-3.5 fill-current" strokeWidth={1.2} />
                            </motion.span>
                            <BookOpenText className="h-11 w-11 text-[#fff2d3]" strokeWidth={1.4} />
                        </motion.div>

                        <motion.p
                            initial={{ opacity: 0, y: 6 }}
                            animate={{ opacity: 0.78, y: 0 }}
                            transition={{ duration: reduceMotion ? 0 : 0.45, delay: 0.8 }}
                            className="mt-6 font-arabic text-xl text-[#d5ae6d]"
                            lang="ar"
                            dir="rtl"
                        >
                            بِسْمِ ٱللَّٰهِ
                        </motion.p>

                        <motion.p
                            initial={{ opacity: 0, y: 8 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: reduceMotion ? 0 : 0.52, delay: 0.95 }}
                            className="mt-2 font-serif text-4xl font-semibold tracking-[-0.035em] sm:text-5xl"
                        >
                            Faith Journey
                        </motion.p>
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            transition={{ duration: reduceMotion ? 0 : 0.4, delay: 1.3 }}
                            className="mt-3 flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.24em] text-[#d5ae6d]"
                        >
                            <Heart className="h-3.5 w-3.5" fill="currentColor" />
                            A gift for the Ummah
                        </motion.div>

                        <div className="mt-10 h-1 w-36 overflow-hidden rounded-full bg-white/10">
                            <motion.div
                                initial={{ x: "-100%" }}
                                animate={{ x: "0%" }}
                                transition={{ duration: reduceMotion ? 0 : 2.15, delay: 0.45, ease: "easeInOut" }}
                                className="h-full w-full rounded-full bg-[#d5ae6d]"
                            />
                        </div>
                    </div>
                </motion.div>
            )}
        </AnimatePresence>
    );
}
