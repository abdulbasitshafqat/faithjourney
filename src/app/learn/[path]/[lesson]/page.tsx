import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { PageShell } from "@/components/common/PageShell";
import { SourceRefs } from "@/components/common/SourceRefs";
import { LessonQuiz } from "@/components/learn/LessonQuiz";
import { allLessons, lessonHref } from "@/lib/data/paths";

interface PageProps { params: Promise<{ path: string; lesson: string }> }

export const dynamicParams = false;

export function generateStaticParams() {
    return allLessons.map((l) => ({ path: l.pathSlug, lesson: l.slug }));
}

async function find(params: PageProps["params"]) {
    const { path, lesson } = await params;
    return allLessons.findIndex((l) => l.pathSlug === path && l.slug === lesson);
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
    const lesson = allLessons[await find(params)];
    if (!lesson) return {};
    return { title: { absolute: `${lesson.title} | ${lesson.pathTitle} | Faith Journey` }, description: `${lesson.body[0].slice(0, 150).trimEnd()}...`, alternates: { canonical: lessonHref(lesson) } };
}

export default async function LessonPage({ params }: PageProps) {
    const index = await find(params);
    const lesson = allLessons[index];
    if (!lesson) notFound();
    const next = allLessons[index + 1];

    return (
        <PageShell>
            <article className="mx-auto max-w-2xl">
                <Link href={`/learn#${lesson.pathSlug}`} className="mb-6 inline-flex min-h-11 items-center gap-2 font-semibold text-primary"><ArrowLeft className="h-4 w-4" /> {lesson.pathTitle}</Link>
                <h1 className="font-serif text-4xl font-bold leading-tight text-primary md:text-5xl">{lesson.title}</h1>
                <blockquote className="my-8 rounded-2xl bg-primary p-6 text-primary-foreground">
                    <p className="font-serif text-xl leading-relaxed md:text-2xl">&ldquo;{lesson.verse.text}&rdquo;</p>
                    <footer className="mt-4 text-sm font-semibold">{lesson.verse.ref}</footer>
                </blockquote>
                <div className="space-y-5 text-lg leading-relaxed text-foreground/90">{lesson.body.map((p) => <p key={p}>{p}</p>)}</div>
                <SourceRefs refs={[...new Set([lesson.verse.ref, ...lesson.refs])]} className="mt-7" />
                <section className="my-10 border-y border-border py-6">
                    <h2 className="font-serif text-xl font-bold text-primary">Do this today</h2>
                    <p className="mt-2 text-lg leading-relaxed text-foreground">{lesson.action}</p>
                </section>
                <LessonQuiz key={lesson.id} id={lesson.id} quiz={lesson.quiz} reflect={lesson.reflect} title={lesson.title} next={next ? { href: lessonHref(next), title: next.title } : null} />
            </article>
        </PageShell>
    );
}
