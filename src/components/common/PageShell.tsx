import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { cn } from "@/lib/utils";

export function PageShell({ children, className }: { children: React.ReactNode; className?: string }) {
    return (
        <div className="flex min-h-screen flex-col bg-background font-sans">
            <Header />
            <main className={cn("container mx-auto w-full flex-grow px-4 pb-16 pt-24", className)}>{children}</main>
            <Footer />
        </div>
    );
}

export function PageTitle({ title, children }: { title: string; children?: React.ReactNode }) {
    return (
        <header className="mb-10 max-w-2xl">
            <h1 className="font-serif text-4xl font-bold leading-tight text-primary md:text-5xl">{title}</h1>
            {children && <p className="mt-4 text-lg leading-relaxed text-muted-foreground">{children}</p>}
        </header>
    );
}
