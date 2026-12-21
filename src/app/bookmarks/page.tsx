
'use client';

import { useEffect, useState } from 'react';
import { getBookmarks, Bookmark, toggleBookmark } from '@/lib/api/bookmarks';
import { supabase } from '@/lib/supabase';
import { Bookmark as BookmarkIcon, Trash2, ArrowRight } from 'lucide-react';
import Link from 'next/link';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Header } from '@/components/layout/Header';
import { AppPage, PageIntro } from '@/components/layout/AppPage';

export default function BookmarksPage() {
    const [bookmarks, setBookmarks] = useState<Bookmark[]>([]);
    const [loading, setLoading] = useState(true);
    const [user, setUser] = useState<any>(null);

    useEffect(() => {
        const checkUser = async () => {
            const { data } = await supabase.auth.getUser();
            setUser(data.user);
            if (data.user) {
                loadBookmarks();
            } else {
                setLoading(false);
            }
        };
        checkUser();
    }, []);

    const loadBookmarks = async () => {
        setLoading(true);
        try {
            const data = await getBookmarks();
            setBookmarks(data);
        } catch (error) {
            console.error('Error loading bookmarks:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleRemove = async (itemId: string, type: 'hadith' | 'dua') => {
        try {
            await toggleBookmark(itemId, type, {});
            setBookmarks(prev => prev.filter(b => !(b.item_id === itemId && b.type === type)));
        } catch (error) {
            console.error('Error removing bookmark:', error);
        }
    };

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <div className="h-12 w-12 animate-spin rounded-full border-b-2 border-secondary"></div>
            </div>
        );
    }

    if (!user) {
        return (
            <div className="min-h-screen flex flex-col items-center justify-center px-4">
                <BookmarkIcon size={64} className="mb-6 text-secondary/40" />
                <h1 className="mb-2 font-serif text-2xl font-semibold text-foreground">Please sign in</h1>
                <p className="mb-8 max-w-md text-center text-muted-foreground">
                    You need to be signed in to view and manage your bookmarked items.
                </p>
                <Link href="/auth" className="rounded-full bg-primary px-8 py-3 font-bold text-primary-foreground transition-colors hover:bg-primary/90">
                    Log In / Sign Up
                </Link>
            </div>
        );
    }

    const hadithBookmarks = bookmarks.filter(b => b.type === 'hadith');
    const duaBookmarks = bookmarks.filter(b => b.type === 'dua');

    return (
        <div className="min-h-screen bg-background font-sans">
            <Header />
            <AppPage width="content">
                <PageIntro eyebrow="Saved for later" title="My Bookmarks" description="Your private collection of hadith and supplications, ready whenever you want to return." />

                <Tabs defaultValue="hadith" className="w-full">
                    <TabsList className="mb-8 rounded-xl border border-border bg-card p-1">
                        <TabsTrigger value="hadith" className="px-8 py-2 data-[state=active]:bg-secondary/10 data-[state=active]:text-secondary">
                            Hadiths ({hadithBookmarks.length})
                        </TabsTrigger>
                        <TabsTrigger value="dua" className="px-8 py-2 data-[state=active]:bg-secondary/10 data-[state=active]:text-secondary">
                            Duas ({duaBookmarks.length})
                        </TabsTrigger>
                    </TabsList>

                    <TabsContent value="hadith">
                        {hadithBookmarks.length > 0 ? (
                            <div className="space-y-6">
                                {hadithBookmarks.map((bookmark) => (
                                    <div key={bookmark.id} className="fj-surface rounded-2xl p-6 transition-shadow hover:shadow-lg">
                                        <div className="flex justify-between items-start mb-4">
                                            <div>
                                                <span className="mb-2 inline-block rounded bg-secondary/10 px-2 py-1 text-xs font-bold text-secondary">
                                                    {(bookmark.metadata as any).bookName}
                                                </span>
                                                <h3 className="text-lg font-bold text-foreground">
                                                    {(bookmark.metadata as any).chapterName}
                                                </h3>
                                            </div>
                                            <button
                                                onClick={() => handleRemove(bookmark.item_id, 'hadith')}
                                                className="rounded-full p-2 text-muted-foreground transition-colors hover:bg-destructive/10 hover:text-destructive"
                                                title="Remove Bookmark"
                                            >
                                                <Trash2 size={18} />
                                            </button>
                                        </div>

                                        <p className="mb-6 line-clamp-3 italic text-muted-foreground">
                                            "{(bookmark.metadata as any).englishText}"
                                        </p>

                                        <div className="flex items-center justify-between border-t border-border pt-4">
                                            <span className="text-sm text-muted-foreground">
                                                Hadith #{(bookmark.metadata as any).hadithnumber}
                                            </span>
                                            <Link
                                                href={`/hadith/${(bookmark.metadata as any).bookName.toLowerCase().replace('sahih ', '').replace('sunan ', '')}/${(bookmark.metadata as any).hadithnumber}`}
                                                className="inline-flex items-center text-sm font-medium text-secondary hover:text-secondary/80"
                                            >
                                                View Original <ArrowRight size={16} className="ml-1" />
                                            </Link>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <EmptyState type="Hadiths" href="/hadith" />
                        )}
                    </TabsContent>

                    <TabsContent value="dua">
                        {duaBookmarks.length > 0 ? (
                            <div className="space-y-6">
                                {duaBookmarks.map((bookmark) => (
                                    <div key={bookmark.id} className="fj-surface rounded-2xl p-6 transition-shadow hover:shadow-lg">
                                        <div className="flex justify-between items-start mb-4">
                                            <div>
                                                <span className="mb-2 inline-block rounded bg-secondary/10 px-2 py-1 text-xs font-bold text-secondary">
                                                    {(bookmark.metadata as any).title}
                                                </span>
                                            </div>
                                            <button
                                                onClick={() => handleRemove(bookmark.item_id, 'dua')}
                                                className="rounded-full p-2 text-muted-foreground transition-colors hover:bg-destructive/10 hover:text-destructive"
                                                title="Remove Bookmark"
                                            >
                                                <Trash2 size={18} />
                                            </button>
                                        </div>

                                        <div className="space-y-4">
                                            <div className="text-right">
                                                <p className="font-arabic text-xl leading-loose text-foreground md:text-2xl">
                                                    {(bookmark.metadata as any).arabicText}
                                                </p>
                                            </div>

                                            <div className="space-y-2">
                                                <p className="text-muted-foreground">
                                                    {(bookmark.metadata as any).englishText}
                                                </p>
                                                {(bookmark.metadata as any).urduText && (
                                                    <p className="text-right font-arabic text-muted-foreground" dir="rtl">
                                                        {(bookmark.metadata as any).urduText}
                                                    </p>
                                                )}
                                            </div>

                                            <div className="flex items-center justify-between border-t border-border pt-2">
                                                <span className="text-xs text-muted-foreground">
                                                    Reference: {(bookmark.metadata as any).reference}
                                                </span>
                                                {/* 
                                                  Ideally we would link back to the specific dua, but our routing is by category.
                                                  We can link to the category page.
                                                  We don't have the category key in metadata easily unless we map titles to keys or store key.
                                                  For now, we can link to the general duas page or just remove the link.
                                                  Let's add a general link to the dua section.
                                                */}
                                                <Link
                                                    href="/duas"
                                                    className="inline-flex items-center text-sm font-medium text-secondary hover:text-secondary/80"
                                                >
                                                    View All <ArrowRight size={16} className="ml-1" />
                                                </Link>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <EmptyState type="Duas" href="/duas" />
                        )}
                    </TabsContent>
                </Tabs>
            </AppPage>
        </div>
    );
}

function EmptyState({ type, href }: { type: string, href: string }) {
    return (
        <div className="rounded-3xl border-2 border-dashed border-border bg-card/60 p-16 text-center">
            <div className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-full bg-muted">
                <BookmarkIcon size={32} className="text-secondary/50" />
            </div>
            <h2 className="mb-2 font-serif text-2xl font-semibold text-foreground">No {type} saved</h2>
            <p className="mx-auto mb-8 max-w-sm text-muted-foreground">
                Explore our collection and bookmark your favorite {type.toLowerCase()} to see them here.
            </p>
            <Link href={href} className="inline-flex items-center rounded-full bg-primary px-6 py-3 font-bold text-primary-foreground transition-colors hover:bg-primary/90">
                Explore {type} <ArrowRight size={18} className="ml-2" />
            </Link>
        </div>
    );
}
