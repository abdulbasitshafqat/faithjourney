"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowRight, Check, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import type { QuizQuestion } from "@/lib/data/paths";
import { addJournalEntry, completeLesson } from "@/lib/journey/store";
import { shareText } from "@/lib/share";
import { cn } from "@/lib/utils";

interface Props { id: string; title: string; quiz: QuizQuestion[]; reflect: string; next: { href: string; title: string } | null }

export function LessonQuiz({ id, title, quiz, reflect, next }: Props) {
    const [answers, setAnswers] = useState<(number | null)[]>(() => quiz.map(() => null));
    const [text, setText] = useState("");
    const [saved, setSaved] = useState(false);
    const answered = answers.every((a) => a !== null);
    const score = answers.filter((a, i) => a === quiz[i].answer).length;

    const choose = (q: number, option: number) => {
        if (answers[q] !== null) return;
        const next = answers.map((a, i) => (i === q ? option : a));
        setAnswers(next);
        if (next.every((a) => a !== null)) completeLesson(id, next.filter((a, i) => a === quiz[i].answer).length, quiz.length);
    };

    return (
        <div className="space-y-10">
            <section aria-labelledby="quiz">
                <h2 id="quiz" className="mb-5 font-serif text-2xl font-bold text-primary">Quick check</h2>
                <div className="space-y-8">
                    {quiz.map((question, q) => {
                        const given = answers[q];
                        return (
                            <fieldset key={question.question}>
                                <legend className="mb-3 text-lg font-semibold text-foreground">{question.question}</legend>
                                <div className="space-y-2">
                                    {question.options.map((option, i) => {
                                        const right = given !== null && i === question.answer;
                                        const wrong = given === i && i !== question.answer;
                                        return (
                                            <button key={option} type="button" aria-disabled={given !== null} aria-pressed={given === i} onClick={() => choose(q, i)}
                                                className={cn("flex min-h-12 w-full items-center justify-between gap-3 rounded-xl border px-4 py-3 text-left transition-colors", given === null && "border-border bg-card hover:border-primary/60", given !== null && !right && !wrong && "border-border opacity-60", right && "border-primary bg-primary/10 font-semibold", wrong && "border-destructive bg-destructive/10")}>
                                                {option}
                                                {right && <Check aria-label="Correct answer" className="h-5 w-5 shrink-0 text-primary" />}
                                                {wrong && <X aria-label="Your answer" className="h-5 w-5 shrink-0 text-destructive" />}
                                            </button>
                                        );
                                    })}
                                </div>
                                <p role="status" className="mt-3 leading-relaxed text-muted-foreground">{given !== null && question.why}</p>
                            </fieldset>
                        );
                    })}
                </div>
            </section>

            <section>
                <label htmlFor="lesson-reflection" className="font-serif text-2xl font-bold text-primary">{reflect}</label>
                <Textarea id="lesson-reflection" rows={3} value={text} onChange={(e) => { setText(e.target.value); setSaved(false); }} placeholder="Optional. Only you can see this." className="mt-4" />
                <div className="mt-3 flex items-center gap-4">
                    <Button type="button" variant="outline" disabled={!text.trim()} className="min-h-11 rounded-xl" onClick={() => { addJournalEntry({ prompt: reflect, text: text.trim(), reference: title }); setText(""); setSaved(true); }}>Save to journal</Button>
                    <span role="status" className="text-sm font-semibold text-primary">{saved && "Saved."}</span>
                </div>
            </section>

            {answered && (
                <section role="status" className="rounded-2xl bg-secondary/20 p-6">
                    <p className="font-serif text-2xl font-bold text-foreground">Lesson complete. {score} of {quiz.length} right.</p>
                    <div className="mt-5 flex flex-wrap gap-3">
                        {next && <Button asChild className="min-h-11 rounded-xl"><Link href={next.href}>Next: {next.title} <ArrowRight className="ml-1 h-4 w-4" /></Link></Button>}
                        <Button type="button" variant="outline" className="min-h-11 rounded-xl" onClick={() => void shareText(`I just finished a two-minute lesson: ${title}`, `/learn/${id}`)}>Share this lesson</Button>
                        {!next && <Button asChild className="min-h-11 rounded-xl"><Link href="/journey">Back to My Journey</Link></Button>}
                    </div>
                </section>
            )}
        </div>
    );
}
