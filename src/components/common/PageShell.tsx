import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { AppPage, PageIntro } from "@/components/layout/AppPage";

export function PageShell({ children, className }: { children: React.ReactNode; className?: string }) {
    return (
        <div className="min-h-screen bg-background font-sans">
            <Header />
            <AppPage width="content" className={className}>{children}</AppPage>
            <Footer />
        </div>
    );
}

export function PageTitle({ title, eyebrow, children }: { title: string; eyebrow?: string; children: string }) {
    return <PageIntro align="left" eyebrow={eyebrow} title={title} description={children} />;
}
