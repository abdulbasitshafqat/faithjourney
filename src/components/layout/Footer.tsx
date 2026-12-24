import Link from "next/link";
import { CurrentYear } from "@/components/layout/CurrentYear";

export function Footer() {
    return (
        <footer className="mt-auto hidden border-t border-border/70 bg-card/30 md:block">
            <div className="container mx-auto px-6 py-10">
                <div className="grid grid-cols-1 gap-8 md:grid-cols-4">
                    {/* Brand */}
                    <div className="space-y-4">
                        <h3 className="font-serif text-xl font-semibold text-foreground">
                            Faith Journey
                        </h3>
                        <p className="text-muted-foreground text-sm leading-relaxed">
                            Your comprehensive digital companion for spiritual growth, prayer, and knowledge.
                        </p>
                    </div>

                    {/* Links */}
                    <div>
                        <h4 className="font-semibold mb-4">Features</h4>
                        <ul className="space-y-2 text-sm text-muted-foreground">
                            <li>
                                <Link href="/quran" className="hover:text-primary transition-colors">
                                    Holy Quran
                                </Link>
                            </li>
                            <li>
                                <Link href="/prayer-times" className="hover:text-primary transition-colors">
                                    Prayer Times
                                </Link>
                            </li>
                            <li>
                                <Link href="/tasbih" className="hover:text-primary transition-colors">
                                    Digital Tasbih
                                </Link>
                            </li>
                            <li>
                                <Link href="/qibla" className="hover:text-primary transition-colors">
                                    Qibla Compass
                                </Link>
                            </li>
                        </ul>
                    </div>

                    {/* Resources */}
                    <div>
                        <h4 className="font-semibold mb-4">Resources</h4>
                        <ul className="space-y-2 text-sm text-muted-foreground">
                            <li>
                                <Link href="/duas" className="hover:text-primary transition-colors">
                                    Duas & Azkar
                                </Link>
                            </li>
                            <li>
                                <Link href="/names" className="hover:text-primary transition-colors">
                                    99 Names
                                </Link>
                            </li>
                            <li>
                                <Link href="/hadith" className="hover:text-primary transition-colors">
                                    Hadith Library
                                </Link>
                            </li>
                            <li>
                                <Link href="/calendar" className="hover:text-primary transition-colors">
                                    Islamic Calendar
                                </Link>
                            </li>
                            <li>
                                <Link href="/zakat" className="hover:text-primary transition-colors">
                                    Zakat Calculator
                                </Link>
                            </li>
                        </ul>
                    </div>

                    {/* Legal */}
                    <div>
                        <h4 className="font-semibold mb-4">Legal</h4>
                        <ul className="space-y-2 text-sm text-muted-foreground">
                            <li>
                                <Link href="/privacy" className="hover:text-primary transition-colors">
                                    Privacy Policy
                                </Link>
                            </li>
                            <li>
                                <Link href="/terms" className="hover:text-primary transition-colors">
                                    Terms of Service
                                </Link>
                            </li>
                            <li>
                                <Link href="/account-deletion" className="hover:text-primary transition-colors">
                                    Delete Account
                                </Link>
                            </li>
                        </ul>
                    </div>
                </div>

                <div className="mt-10 border-t pt-6 text-center text-xs text-muted-foreground">
                    <p>&copy; <CurrentYear />Faith Journey · Free, private and ad-free.</p>
                </div>
            </div>
        </footer>
    );
}
