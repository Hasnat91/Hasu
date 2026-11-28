// Generates demo product photos (public/items/<id>-<n>.jpg) from the demo catalogue.
// Real sellers upload real photos in step 2; these only stand in for them.
// Run: npm run gen:images   (needs the dev dependency "sharp")
import sharp from "sharp";
import { readFileSync, mkdirSync } from "node:fs";

const src = readFileSync(new URL("../lib/data.ts", import.meta.url), "utf8");
const HUE = { Pink: 330, Red: 0, Blue: 215, Green: 150, White: 260, Black: 240, Gold: 42 };
const rows = [...src.matchAll(/^\s*\["([^"]+)", "[^"]+", "[^"]+", "[^"]+", "(\w+)"/gm)].map((m) => ({ name: m[1], color: m[2] }));
const PHOTOS = 3;
const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;");
mkdirSync(new URL("../public/items/", import.meta.url), { recursive: true });

function wrap(name) {
  const words = name.split(" "), lines = [];
  let cur = "";
  for (const w of words) { if ((cur + " " + w).trim().length > 14) { lines.push(cur.trim()); cur = w; } else cur += " " + w; }
  lines.push(cur.trim());
  return lines.filter(Boolean);
}

for (const [k, r] of rows.entries()) {
  const id = k + 1, h = HUE[r.color] ?? 300;
  for (let p = 0; p < PHOTOS; p++) {
    const a = (h + p * 25) % 360, b = (h + 40 + p * 25) % 360;
    const lines = wrap(r.name);
    const text = lines.map((l, n) => `<text x="300" y="${400 + (n - (lines.length - 1) / 2) * 62}" font-size="52">${esc(l)}</text>`).join("");
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="600" height="800">
      <defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1" gradientTransform="rotate(${p * 40})">
        <stop offset="0" stop-color="hsl(${a},55%,${55 - p * 4}%)"/><stop offset="1" stop-color="hsl(${b},60%,${35 + p * 3}%)"/></linearGradient></defs>
      <rect width="600" height="800" fill="url(#g)"/>
      <circle cx="${120 + p * 160}" cy="${150 + p * 60}" r="${180 - p * 30}" fill="#fff" opacity=".08"/>
      <g fill="#fff" font-family="DejaVu Sans, Arial, sans-serif" font-weight="bold" text-anchor="middle">${text}
      <text x="300" y="740" font-size="26" opacity=".8">Demo photo ${p + 1}</text></g></svg>`;
    await sharp(Buffer.from(svg)).jpeg({ quality: 78, mozjpeg: true }).toFile(new URL(`../public/items/${id}-${p + 1}.jpg`, import.meta.url).pathname);
  }
}
console.log(`Generated ${rows.length * PHOTOS} demo photos for ${rows.length} items.`);
