// Builds the web app for the APK, copies it into the Android project, then makes the Play Store bundle.
// Works on Windows, macOS and Linux. Pass --no-bundle to stop after the copy.
import { spawnSync } from "node:child_process";
import { existsSync } from "node:fs";
import path from "node:path";

const windows = process.platform === "win32";
const env = { ...process.env, CAPACITOR_BUILD: "true" };
const run = (command, args, cwd = process.cwd()) => {
    const { status } = spawnSync(command, args, { cwd, env, stdio: "inherit", shell: windows });
    if (status !== 0) process.exit(status ?? 1);
};

if (!process.env.NEXT_PUBLIC_SUPABASE_URL && !existsSync(".env.local") && !existsSync(".env")) {
    console.error("Missing Supabase keys. Add NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY to .env.local, or sign-in will not work in the app.");
    process.exit(1);
}
run("npm", ["run", "build"]);
run("npx", ["cap", "sync", "android"]);
if (!process.argv.includes("--no-bundle")) {
    run(windows ? "gradlew.bat" : "./gradlew", ["bundleRelease"], path.resolve("android"));
    console.log("\nBundle: android/app/build/outputs/bundle/release/app-release.aab");
}
