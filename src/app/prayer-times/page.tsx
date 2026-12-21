import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { PrayerCard } from "@/components/prayer-times/PrayerCard";
import { AppPage, PageIntro } from "@/components/layout/AppPage";

export default function PrayerTimesPage() {
    return (
        <div className="min-h-screen flex flex-col bg-background font-sans">
            <Header />

            <AppPage width="reading">
                <PageIntro eyebrow="Your daily rhythm" title="Prayer Times" description="Precise local times, calculation settings and prayer alerts—kept clear so the next salah is always easy to see." />
                <PrayerCard />
            </AppPage>

            <Footer />
        </div>
    );
}
