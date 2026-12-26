/**
 * Android closed test settings.
 * 1. Create a Google Group for testers and add it as a tester list in Play Console.
 * 2. Paste its join link below. Until then, the page asks people to email instead.
 */
export const TESTER_GROUP_URL = "";
export const PLAY_TEST_URL = "https://play.google.com/apps/testing/com.faithjourney.pro";
export const CONTACT_EMAIL = "faithjourney.pro1@gmail.com";
export const APP_VERSION = "1.1.3";

export const feedbackMailto = (subject: string, body = "") =>
    `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
