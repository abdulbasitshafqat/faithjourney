import fs from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";

const root = process.cwd();
const forest = "#06261F";
const gold = "#D5AE6D";
const moonStarPaths = `
  <path d="M18 5h4"/>
  <path d="M20 3v4"/>
  <path d="M20.985 12.486a9 9 0 1 1-9.473-9.472c.405-.022.617.46.402.803a6 6 0 0 0 8.268 8.268c.344-.215.825-.004.803.401"/>`;

const fullIcon = (round = false) => `<svg width="1024" height="1024" viewBox="0 0 1024 1024" xmlns="http://www.w3.org/2000/svg">
  ${round ? `<circle cx="512" cy="512" r="512" fill="${forest}"/>` : `<rect width="1024" height="1024" rx="232" fill="${forest}"/>`}
  <circle cx="512" cy="512" r="394" fill="none" stroke="${gold}" stroke-opacity=".2" stroke-width="10"/>
  <svg x="202" y="202" width="620" height="620" viewBox="0 0 24 24" fill="none" stroke="${gold}" stroke-width="1.55" stroke-linecap="round" stroke-linejoin="round">${moonStarPaths}</svg>
</svg>`;

const adaptiveForeground = `<svg width="108" height="108" viewBox="0 0 108 108" xmlns="http://www.w3.org/2000/svg">
  <svg x="24" y="24" width="60" height="60" viewBox="0 0 24 24" fill="none" stroke="${gold}" stroke-width="1.55" stroke-linecap="round" stroke-linejoin="round">${moonStarPaths}</svg>
</svg>`;

await sharp(Buffer.from(fullIcon(false))).png().resize(1024, 1024).toFile(path.join(root, "public", "icon.png"));

const densities = [
  ["mdpi", 48, 108],
  ["hdpi", 72, 162],
  ["xhdpi", 96, 216],
  ["xxhdpi", 144, 324],
  ["xxxhdpi", 192, 432],
];

for (const [density, legacySize, adaptiveSize] of densities) {
  const directory = path.join(root, "android", "app", "src", "main", "res", `mipmap-${density}`);
  await fs.mkdir(directory, { recursive: true });
  await sharp(Buffer.from(fullIcon(false))).png().resize(legacySize, legacySize).toFile(path.join(directory, "ic_launcher.png"));
  await sharp(Buffer.from(fullIcon(true))).png().resize(legacySize, legacySize).toFile(path.join(directory, "ic_launcher_round.png"));
  await sharp(Buffer.from(adaptiveForeground)).png().resize(adaptiveSize, adaptiveSize).toFile(path.join(directory, "ic_launcher_foreground.png"));
  await sharp({ create: { width: adaptiveSize, height: adaptiveSize, channels: 4, background: forest } }).png().toFile(path.join(directory, "ic_launcher_background.png"));
}

console.log("Generated Faith Journey moon-star web and Android launcher icons.");
