import { getSupportedBooks } from '@/lib/api/hadith';
import BookCard from '@/components/hadith/BookCard';
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { AppPage, PageIntro } from "@/components/layout/AppPage";

export const metadata = {
    title: 'Hadith Library',
    description: 'Explore the authentic collections of the Prophet Muhammad (ﷺ).',
    alternates: {
        canonical: '/hadith',
    },
};

export default function HadithDashboard() {
    const books = getSupportedBooks();

    return (
        <div className="min-h-screen bg-background font-sans">
            <Header />
            <AppPage>
                    <PageIntro eyebrow="Authentic collections" title="Hadith Library" description="Read the preserved teachings of Prophet Muhammad ﷺ in a clear bilingual library designed for thoughtful study." />

                    {/* Books Grid */}
                    <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
                        {books.map((book) => (
                            <BookCard
                                key={book.id}
                                {...book}
                            />
                        ))}
                    </div>

                    <p className="mt-8 text-center text-xs text-muted-foreground">Arabic, Urdu and English editions · saved locally for reliable reading</p>
            </AppPage>
            <Footer />
        </div>
    );
}
