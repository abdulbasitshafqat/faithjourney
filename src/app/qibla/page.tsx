import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { Compass } from "@/components/qibla/Compass";
import { AppPage } from "@/components/layout/AppPage";

export default function QiblaPage() {
    return (
        <div className="min-h-screen flex flex-col bg-background font-sans">
            <Header />

            <AppPage width="content" className="pt-[calc(5.5rem+var(--fj-safe-top))] pb-28">
                <Compass />
            </AppPage>

            <Footer />
        </div>
    );
}
