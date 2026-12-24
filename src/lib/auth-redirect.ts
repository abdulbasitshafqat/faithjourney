import { Capacitor } from "@capacitor/core";

export const NATIVE_AUTH_CALLBACK = "com.faithjourney.pro://auth/callback";

export function getAuthCallbackUrl(mode?: "recovery") {
    const base = Capacitor.isNativePlatform()
        ? NATIVE_AUTH_CALLBACK
        : `${window.location.origin}/auth/callback`;

    return mode ? `${base}?mode=${mode}` : base;
}

/**
 * A sign-in link only works in the browser or app that asked for it. Opened
 * elsewhere, the library reports a missing "code verifier", which tells the
 * person nothing. The email itself has been confirmed by that point.
 */
export function describeAuthLinkError(error: unknown) {
    const message = error instanceof Error ? error.message : "";
    if (/code verifier/i.test(message)) {
        return "This link was opened in a different browser or app from the one that asked for it. If you were confirming your email, sign in below. If you were resetting your password, ask for a new link here.";
    }
    return message || "Sign in could not be completed.";
}
