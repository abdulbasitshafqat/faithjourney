"use client";

import { Capacitor } from "@capacitor/core";
import { toast } from "@/hooks/use-toast";

const SITE = "https://www.faithjourney.pro";
const cancelled = (error: unknown) => error instanceof Error && (error.name === "AbortError" || /cancel/i.test(error.message));

/** The phone's share sheet where there is one, otherwise copy to the clipboard. */
export async function shareText(text: string, path = "/") {
    const url = `${SITE}${path}`;
    try {
        if (Capacitor.isNativePlatform()) {
            // Android's web view has no Web Share API, so the app uses the native plugin.
            const { Share } = await import("@capacitor/share");
            await Share.share({ text, url });
            return;
        }
        if (navigator.share) { await navigator.share({ text, url }); return; }
    } catch (error) {
        if (cancelled(error)) return;
    }
    try {
        await navigator.clipboard.writeText(`${text}\n${url}`);
        toast({ title: "Copied", description: "Paste it anywhere to share." });
    } catch {
        toast({ title: "Could not share", description: "Your browser blocked sharing and copying.", variant: "destructive" });
    }
}

/** Saves a text file: through the share sheet in the app, as a download on the website. */
export async function saveTextFile(name: string, content: string) {
    try {
        if (Capacitor.isNativePlatform()) {
            const [{ Share }, { Filesystem, Directory, Encoding }] = await Promise.all([import("@capacitor/share"), import("@capacitor/filesystem")]);
            const { uri } = await Filesystem.writeFile({ path: name, data: content, directory: Directory.Cache, encoding: Encoding.UTF8 });
            await Share.share({ title: name, files: [uri] });
            return;
        }
        const url = URL.createObjectURL(new Blob([content], { type: "application/json" }));
        const link = Object.assign(document.createElement("a"), { href: url, download: name });
        document.body.append(link);
        link.click();
        link.remove();
        setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch (error) {
        if (cancelled(error)) return;
        toast({ title: "The backup could not be saved", description: "Please try again.", variant: "destructive" });
    }
}
