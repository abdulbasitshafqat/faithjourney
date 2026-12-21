import { PageShell, PageTitle } from "@/components/common/PageShell";
import { Button } from "@/components/ui/button";
import { feedbackMailto, PLAY_TEST_URL, TESTER_GROUP_URL } from "@/lib/beta";

const TASKS = [
    ["Day 1", "Install the app, set your city and turn on one prayer alert."],
    ["Day 3", "Read or listen to a surah, close the app, then use Continue reading."],
    ["Day 5", "Finish a two-minute lesson and write one journal entry."],
    ["Day 7", "Check the Qibla direction against a mosque or another compass."],
    ["Day 10", "Try it with no internet: a guide, a lesson and the tasbih."],
    ["Day 14", "Tell us what you would change. Please stay in the test until we say it has finished."],
];

export default function BetaPage() {
    const joinMail = feedbackMailto("I want to test Faith Journey Pro", "Assalamu alaikum,\n\nPlease add this Google account to the test:\n(write the Gmail address you use in the Play Store)\n\nMy phone model:\n");
    return (
        <PageShell>
            <div className="mx-auto max-w-2xl">
                <PageTitle title="Help test the Android app">Before Google lets us publish, at least 12 people need to stay in our test for 14 days in a row. It is free and takes a couple of minutes a day.</PageTitle>
                <h2 className="mb-4 font-serif text-2xl font-bold text-primary">How to join</h2>
                <ol className="list-decimal space-y-5 pl-6 text-lg leading-relaxed text-foreground/90">
                    <li>
                        {TESTER_GROUP_URL ? "Join the tester group with the Google account you use in the Play Store." : "Email us the Gmail address you use in the Play Store. We will reply when you have been added."}
                        <div className="mt-3"><Button asChild className="min-h-11 rounded-xl"><a href={TESTER_GROUP_URL || joinMail}>{TESTER_GROUP_URL ? "Join the group" : "Email to join"}</a></Button></div>
                    </li>
                    <li>
                        Once you are in, open the test page on your phone and tap &ldquo;Become a tester&rdquo;.
                        <div className="mt-3"><Button asChild variant="outline" className="min-h-11 rounded-xl"><a href={PLAY_TEST_URL}>Open the test page</a></Button></div>
                    </li>
                    <li>Install from the Play Store link on that page, and keep the app installed for 14 days.</li>
                </ol>
                <h2 className="mb-4 mt-14 font-serif text-2xl font-bold text-primary">What to try</h2>
                <dl className="divide-y divide-border border-y border-border">
                    {TASKS.map(([day, task]) => <div key={day} className="grid grid-cols-[5rem_1fr] gap-4 py-4"><dt className="font-bold text-primary">{day}</dt><dd className="leading-relaxed text-foreground/90">{task}</dd></div>)}
                </dl>
                <p className="mt-8 text-lg leading-relaxed text-muted-foreground">Found a problem? <a className="font-semibold text-primary underline underline-offset-4" href={feedbackMailto("Faith Journey Pro feedback", "What I was doing:\nWhat happened:\nWhat I expected:\nPhone model:\n")}>Send feedback</a>. Leaving the test early resets your 14 days, so please stay in even if you use the app only now and then.</p>
            </div>
        </PageShell>
    );
}
