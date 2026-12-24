import assert from "node:assert/strict";
import { test } from "node:test";
import { describeAuthLinkError } from "@/lib/auth-redirect";
import { isReminderId, planDailyReminders, REMINDER_DAYS } from "@/lib/daily-reminders";

for (const [kind, hour] of [["dailyAyat", 9], ["dailyDua", 20]] as const) {
    test(`${kind} is set once a day for two weeks, with a new text each day`, () => {
        const now = new Date(2026, 11, 25, 12, 0);
        const plan = planDailyReminders(kind, now);
        assert.equal(plan.length, REMINDER_DAYS);
        assert.equal(new Set(plan.map((item) => item.id)).size, REMINDER_DAYS);
        plan.forEach((item, index) => {
            const at = item.schedule!.at!;
            assert.ok(at > now);
            assert.equal(at.getHours(), hour);
            assert.ok(isReminderId(kind, item.id) && item.id < 2 ** 31);
            assert.ok(item.body.length > 5);
            if (index) assert.notEqual(item.body, plan[index - 1].body);
        });
    });
}

test("the two reminders never share an id, and old ids are still recognised", () => {
    assert.ok(planDailyReminders("dailyAyat").every(({ id }) => !isReminderId("dailyDua", id)));
    assert.ok(isReminderId("dailyAyat", 88888) && isReminderId("dailyDua", 99999));
});

test("a link opened in another browser gets a helpful message", () => {
    assert.match(describeAuthLinkError(new Error("code challenge does not match previously saved code verifier")), /different browser/);
    assert.match(describeAuthLinkError(new Error("PKCE code verifier not found in storage")), /different browser/);
    assert.equal(describeAuthLinkError(new Error("Link expired")), "Link expired");
});
