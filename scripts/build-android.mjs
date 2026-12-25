import { existsSync, readdirSync, rmSync } from "node:fs";
import { join, resolve } from "node:path";
import { spawnSync } from "node:child_process";
import { patchGeolocation } from "./patch-geolocation.mjs";

const projectRoot = resolve(import.meta.dirname, "..");
const npmCommand = process.platform === "win32" ? "npm.cmd" : "npm";
const npxCommand = process.platform === "win32" ? "npx.cmd" : "npx";

function removeGeneratedWorkbox(directory) {
    const absoluteDirectory = resolve(projectRoot, directory);
    if (!existsSync(absoluteDirectory)) return;
    for (const entry of readdirSync(absoluteDirectory)) {
        if (/^workbox-[a-f0-9]+\.js$/i.test(entry)) {
            rmSync(join(absoluteDirectory, entry));
        }
    }
}

function removeNativeServiceWorker(directory) {
    const serviceWorker = resolve(projectRoot, directory, "sw.js");
    if (existsSync(serviceWorker)) rmSync(serviceWorker);
}

function run(command, args, env = process.env) {
    const result = spawnSync(command, args, {
        cwd: projectRoot,
        env,
        shell: process.platform === "win32",
        stdio: "inherit",
    });
    if (result.error) throw result.error;
    if (result.status !== 0) process.exit(result.status ?? 1);
}

// A web build writes a Workbox runtime into public. It must never be copied
// into Capacitor, where a service worker can retain stale JavaScript after an
// app-store update and cause a blank screen or startup crash.
removeGeneratedWorkbox("public");
run(npmCommand, ["run", "build"], { ...process.env, CAPACITOR_BUILD: "true" });
removeGeneratedWorkbox("out");
// The native WebView does not use a web service worker. Never package a stale
// PWA worker from public/, where it could serve outdated chunks after updates.
removeNativeServiceWorker(".next-capacitor");
patchGeolocation(projectRoot);
run(npxCommand, ["cap", "sync", "android"], { ...process.env, CAPACITOR_BUILD: "true" });
