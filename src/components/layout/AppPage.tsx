import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

interface AppPageProps {
    children: ReactNode;
    className?: string;
    width?: "reading" | "content" | "wide";
}

const widths = {
    reading: "max-w-3xl",
    content: "max-w-5xl",
    wide: "max-w-7xl",
};

export function AppPage({ children, className, width = "wide" }: AppPageProps) {
    return (
        <main className={cn("fj-page", widths[width], className)}>
            {children}
        </main>
    );
}

interface PageIntroProps {
    eyebrow?: string;
    title: string;
    description: string;
    action?: ReactNode;
    align?: "left" | "center";
}

export function PageIntro({ eyebrow, title, description, action, align = "center" }: PageIntroProps) {
    return (
        <header className={cn("fj-page-intro", align === "left" && "fj-page-intro-left")}>
            <div>
                {eyebrow && <p className="fj-eyebrow">{eyebrow}</p>}
                <h1>{title}</h1>
                <p>{description}</p>
            </div>
            {action}
        </header>
    );
}

export function SectionHeading({
    eyebrow,
    title,
    action,
}: {
    eyebrow?: string;
    title: string;
    action?: ReactNode;
}) {
    return (
        <div className="fj-section-heading">
            <div>
                {eyebrow && <p className="fj-eyebrow">{eyebrow}</p>}
                <h2>{title}</h2>
            </div>
            {action}
        </div>
    );
}
