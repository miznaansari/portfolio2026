// Draws the site icon and writes every size the site serves.
// Run from the project folder: node scripts/generate-icons.mjs
import { writeFile } from "node:fs/promises";
import sharp from "sharp";

// The outline of the 3D object on the home page, simplified.
function blob(center, radius) {
  const count = 16;
  const points = Array.from({ length: count }, (_, i) => {
    const a = (i / count) * Math.PI * 2;
    const r = radius * (1 + 0.05 * Math.sin(a * 3 + 0.9) + 0.035 * Math.sin(a * 2 - 0.6));
    return [center + Math.cos(a) * r, center + Math.sin(a) * r];
  });
  const at = (i) => points[(i + count) % count];
  const f = (n) => n.toFixed(2);
  const curves = points.map((p, i) => {
    const [before, next, after] = [at(i - 1), at(i + 1), at(i + 2)];
    const c1 = [p[0] + (next[0] - before[0]) / 6, p[1] + (next[1] - before[1]) / 6];
    const c2 = [next[0] - (after[0] - p[0]) / 6, next[1] - (after[1] - p[1]) / 6];
    return `C${f(c1[0])} ${f(c1[1])} ${f(c2[0])} ${f(c2[1])} ${f(next[0])} ${f(next[1])}`;
  });
  return `M${f(points[0][0])} ${f(points[0][1])}${curves.join("")}Z`;
}

const mark = `<path d="${blob(32, 29)}" fill="url(#g)"/><path d="M16.5 46V19.5h10L32 33.2l5.5-13.7h10V46h-8.6V33.4L34.2 46h-4.4l-4.7-12.6V46z" fill="#fff"/>`;
const paint = `<defs><radialGradient id="g" cx="34%" cy="20%" r="88%"><stop offset="0" stop-color="#b66bff"/><stop offset=".45" stop-color="#8b25f0"/><stop offset="1" stop-color="#4a0f92"/></radialGradient></defs>`;

const icon = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">${paint}${mark}</svg>`;
// Phones crop home-screen icons, so this one has a full background and some room around it.
const tile = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">${paint}<path fill="#0a0a0a" d="M0 0h64v64H0z"/><g transform="translate(32 32) scale(.78) translate(-32 -32)">${mark}</g></svg>`;

const png = (svg, size) => sharp(Buffer.from(svg), { density: (72 * size) / 64 }).resize(size, size).png({ compressionLevel: 9 }).toBuffer();

// An .ico file is a small index followed by the PNGs.
function ico(images) {
  const head = Buffer.alloc(6 + images.length * 16);
  head.writeUInt16LE(1, 2);
  head.writeUInt16LE(images.length, 4);
  let offset = head.length;
  images.forEach(({ size, data }, i) => {
    const at = 6 + i * 16;
    head.writeUInt8(size, at);
    head.writeUInt8(size, at + 1);
    head.writeUInt16LE(1, at + 4);
    head.writeUInt16LE(32, at + 6);
    head.writeUInt32LE(data.length, at + 8);
    head.writeUInt32LE(offset, at + 12);
    offset += data.length;
  });
  return Buffer.concat([head, ...images.map((i) => i.data)]);
}

const favicon = ico(await Promise.all([16, 32, 48].map(async (size) => ({ size, data: await png(icon, size) }))));

const files = {
  "app/icon.svg": icon,
  "app/apple-icon.png": await png(tile, 180),
  "app/favicon.ico": favicon,
  "public/favicon.ico": favicon,
  "public/icons/favicon.ico": favicon,
  "public/icons/favicon-16x16.png": await png(icon, 16),
  "public/icons/favicon-32x32.png": await png(icon, 32),
  "public/icons/apple-touch-icon.png": await png(tile, 180),
  "public/icons/android-chrome-192x192.png": await png(tile, 192),
  "public/icons/android-chrome-512x512.png": await png(tile, 512),
};

for (const [file, data] of Object.entries(files)) {
  await writeFile(file, data);
  console.log(file, data.length, "bytes");
}
