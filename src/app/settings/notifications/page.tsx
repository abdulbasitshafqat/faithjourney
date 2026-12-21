"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { LocalNotifications } from "@capacitor/local-notifications";
import { PageShell, PageTitle } from "@/components/common/PageShell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { toast } from "@/hooks/use-toast";
import { alertsSupported, getPrayerAlerts, getReminderPrefs, sendTestAlert, setPrayerAlert, setReminderPrefs, type AlertResult, type ReminderPrefs } from "@/lib/prayer-alerts";
import { PRAYERS, type PrayerName } from "@/lib/journey/store";

function report(result: AlertResult, success: string) {
    if (result === "denied") toast({ title: "Notifications are blocked", description: "Allow notifications for Faith Journey in your phone settings, then try again.", variant: "destructive" });
    else if (result === "failed") toast({ title: "Saved, but not scheduled yet", description: "Open the app again when you are online.", variant: "destructive" });
    else toast({ title: success });
}

function Row({ id, title, detail, checked, onChange }: { id: string; title: string; detail?: string; checked: boolean; onChange: (value: boolean) => void }) {
    return (
        <li className="flex min-h-16 items-center justify-between gap-4 py-3">
            <Label htmlFor={id} className="block flex-1 cursor-pointer text-base font-semibold leading-snug">{title}{detail && <span className="mt-1 block text-sm font-normal text-muted-foreground">{detail}</span>}</Label>
            <Switch id={id} checked={checked} onCheckedChange={onChange} />
        </li>
    );
}

export default function NotificationSettingsPage() {
    const [ready, setReady] = useState(false);
    const [native, setNative] = useState(false);
    const [prayers, setPrayers] = useState<PrayerName[]>([]);
    const [prefs, setPrefs] = useState<ReminderPrefs>({ dailyAyat: false, dailyDua: false, dailyJourney: false, journeyTime: "20:30" });
    const [exact, setExact] = useState(true);

    useEffect(() => {
        // Preferences live on the device and are only readable after the page loads.
        /* eslint-disable react-hooks/set-state-in-effect */
        setNative(alertsSupported());
        setPrayers(getPrayerAlerts());
        setPrefs(getReminderPrefs());
        setReady(true);
        /* eslint-enable react-hooks/set-state-in-effect */
        if (alertsSupported()) LocalNotifications.checkExactNotificationSetting().then((s) => setExact(s.exact_alarm === "granted")).catch(() => undefined);
    }, []);

    const updatePrefs = async (next: ReminderPrefs) => {
        const result = await setReminderPrefs(next);
        setPrefs(getReminderPrefs());
        report(result, "Reminders updated");
    };

    return (
        <PageShell>
            <div className="mx-auto max-w-2xl">
                <PageTitle title="Reminders">Everything is off until you turn it on. Alerts are set for 14 days and renewed each time you open the app.</PageTitle>
                {ready && !native && <p className="mb-10 rounded-2xl bg-secondary/20 p-5 leading-relaxed">Reminders reach you through the Android app. On the website your choices are saved, and the adhan only sounds while the <Link href="/prayer-times" className="font-semibold underline underline-offset-4">Prayer Times</Link> page is open.</p>}
                {native && !exact && (
                    <div className="mb-10 rounded-2xl bg-secondary/20 p-5">
                        <p className="font-semibold">Your phone may delay prayer alerts.</p>
                        <p className="mt-1 leading-relaxed">Allow &ldquo;Alarms &amp; reminders&rdquo; so the adhan sounds on time.</p>
                        <Button className="mt-4 min-h-11 rounded-xl" onClick={() => void LocalNotifications.changeExactNotificationSetting().then((s) => setExact(s.exact_alarm === "granted"))}>Allow exact alerts</Button>
                    </div>
                )}
                <section className="mb-12">
                    <h2 className="mb-2 font-serif text-2xl font-bold text-primary">Prayer alerts</h2>
                    <ul className="divide-y divide-border border-y border-border">
                        {PRAYERS.map((p) => <Row key={p} id={`alert-${p}`} title={p} checked={prayers.includes(p)} onChange={async (value) => { const result = await setPrayerAlert(p, value); setPrayers(getPrayerAlerts()); report(result, `${p} alert ${value ? "on" : "off"}`); }} />)}
                    </ul>
                </section>
                <section className="mb-12">
                    <h2 className="mb-2 font-serif text-2xl font-bold text-primary">Daily reminders</h2>
                    <ul className="divide-y divide-border border-y border-border">
                        <Row id="journey" title="Today's plan" detail="A short lesson, verse and dua" checked={prefs.dailyJourney} onChange={(value) => void updatePrefs({ ...prefs, dailyJourney: value })} />
                        {prefs.dailyJourney && (
                            <li className="flex min-h-16 items-center justify-between gap-4 py-3">
                                <Label htmlFor="journey-time" className="text-base font-semibold">Remind me at</Label>
                                <Input id="journey-time" type="time" value={prefs.journeyTime} className="h-11 w-36" onChange={(e) => { if (e.target.value) setPrefs({ ...prefs, journeyTime: e.target.value }); }} onBlur={() => { if (prefs.journeyTime !== getReminderPrefs().journeyTime) void updatePrefs(prefs); }} />
                            </li>
                        )}
                        <Row id="ayat" title="Verse of the day" detail="Morning, 9:00" checked={prefs.dailyAyat} onChange={(value) => void updatePrefs({ ...prefs, dailyAyat: value })} />
                        <Row id="dua" title="Dua of the day" detail="Evening, 18:00" checked={prefs.dailyDua} onChange={(value) => void updatePrefs({ ...prefs, dailyDua: value })} />
                    </ul>
                </section>
                {native && <Button variant="outline" className="min-h-11 rounded-xl" onClick={async () => report(await sendTestAlert(), "Test alert in 10 seconds")}>Send a test alert</Button>}
            </div>
        </PageShell>
    );
}
