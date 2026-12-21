
'use client';

import { useState, useEffect } from 'react';
import { Hadith } from '@/lib/api/hadith';
import { checkBookmarksBatch } from '@/lib/api/bookmarks';
import { supabase } from '@/lib/supabase';
import { cn } from '@/lib/utils';
import { User } from '@supabase/supabase-js';
import { HadithCard } from './HadithCard';

interface HadithFeedProps {
    hadiths: {
        arabic: Hadith;
        english: Hadith;
        visitor?: Hadith;
        urdu?: Hadith;
    }[];
    bookName: string;
    chapterName: string;
}

export default function HadithFeed({ hadiths, bookName, chapterName }: HadithFeedProps) {
    const [showUrdu, setShowUrdu] = useState(false);
    const [bookmarkedIds, setBookmarkedIds] = useState<Record<string, boolean>>({});
    const [user, setUser] = useState<User | null>(null);

    useEffect(() => {
        const checkUser = async () => {
            const { data } = await supabase.auth.getUser();
            setUser(data.user);
        };
        checkUser();

        // Check which ones are bookmarked in batch
        const checkBookmarks = async () => {
            const ids = hadiths.map(item => `${bookName}-${item.english.hadithnumber}`);
            const status = await checkBookmarksBatch(ids, 'hadith');
            setBookmarkedIds(status);
        };

        if (hadiths.length > 0) {
            checkBookmarks();
        }
    }, [hadiths, bookName]);

    return (
        <div className="space-y-6">
            {/* Controls */}
            <div className="flex justify-between items-center mb-8 bg-card/60 backdrop-blur-md p-5 rounded-2xl shadow-lg border border-primary/20">
                <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-primary/10 rounded-full flex items-center justify-center font-bold text-primary">ع</div>
                    <div>
                        <h3 className="text-sm font-bold text-foreground">Translation</h3>
                        <p className="text-[10px] text-muted-foreground uppercase tracking-widest leading-none">Arabic, English and Urdu</p>
                    </div>
                </div>

                <div className="flex items-center gap-4">
                    <span className="text-xs font-bold text-muted-foreground uppercase tracking-tighter">Urdu Translation</span>
                    <button
                        type="button" role="switch" aria-checked={showUrdu} aria-label="Show Urdu translation"
                        onClick={() => setShowUrdu(!showUrdu)}
                        className={cn(
                            "relative inline-flex h-7 w-14 items-center rounded-full transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 shadow-inner",
                            showUrdu ? "bg-primary" : "bg-muted"
                        )}
                    >
                        <span
                            className={cn(
                                "inline-block h-5 w-5 transform rounded-full bg-background transition-transform shadow-md ring-1 ring-black/5",
                                showUrdu ? "translate-x-8" : "translate-x-1"
                            )}
                        />
                    </button>
                </div>
            </div>

            {/* Hadith Cards */}
            {hadiths.map((item, index) => {
                const hadithId = `${bookName}-${item.english.hadithnumber}`;
                const isBookmarked = bookmarkedIds[hadithId] || false;

                return (
                    <HadithCard
                        key={index}
                        item={item}
                        bookName={bookName}
                        chapterName={chapterName}
                        showUrdu={showUrdu}
                        user={user}
                        isBookmarked={isBookmarked}
                        onBookmarkUpdate={(id, status) => setBookmarkedIds(prev => ({ ...prev, [id]: status }))}
                    />
                );
            })}
        </div>
    );
}
