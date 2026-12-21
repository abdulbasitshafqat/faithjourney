import { Capacitor } from "@capacitor/core";

export const NATIVE_AUTH_CALLBACK = "com.faithjourney.pro://auth/callback";

export function getAuthCallbackUrl(mode?: "recovery") {
    const base = Capacitor.isNativePlatform()
        ? NATIVE_AUTH_CALLBACK
        : `${window.location.origin}/auth/callback`;

    return mode ? `${base}?mode=${mode}` : base;
}

