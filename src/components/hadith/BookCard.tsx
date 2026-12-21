
import Link from 'next/link';
import { ArrowRight, BookOpenText } from 'lucide-react';
import { getBookSlug } from '@/lib/utils';

interface BookCardProps {
    id: string;
    name: string;
    author: string;
    total: number;
    description: string;
}

export default function BookCard({ id, name, author, total, description }: BookCardProps) {
    return (
        <Link
            href={`/hadith/${getBookSlug(id)}`}
            className="fj-surface group relative overflow-hidden rounded-[1.5rem] transition duration-300 hover:-translate-y-0.5 hover:border-secondary/40"
        >
            <div className="relative z-10 flex h-full flex-col p-5 sm:p-6">
                <div className="flex items-start justify-between mb-4">
                    <div className="rounded-xl border border-secondary/20 bg-secondary/8 p-3 text-secondary transition-colors group-hover:bg-secondary/15">
                        <BookOpenText size={22} strokeWidth={1.8} />
                    </div>
                    <span className="rounded-full border border-border bg-background/50 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
                        {total.toLocaleString()} hadiths
                    </span>
                </div>

                <h3 className="mb-1 font-serif text-2xl font-semibold text-card-foreground transition-colors group-hover:text-primary">
                    {name}
                </h3>

                <p className="mb-3 text-xs font-bold text-secondary">
                    {author}
                </p>

                <p className="mb-6 flex-grow text-sm leading-7 text-muted-foreground">
                    {description}
                </p>

                <div className="flex items-center text-sm font-bold text-secondary">
                    <span className="text-[10px] uppercase tracking-[0.16em]">
                        Read Collection
                    </span>
                    <ArrowRight className="ml-2 h-4 w-4 transition-transform group-hover:translate-x-1" />
                </div>
            </div>
        </Link>
    );
}
