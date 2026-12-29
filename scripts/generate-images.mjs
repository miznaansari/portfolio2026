// Generates the abstract key art that opens each project chapter, using the local
// image service (D:/MODEL AIML/image). Start that service first.
//
//   node scripts/generate-images.mjs                  every image that is missing
//   node scripts/generate-images.mjs alienmail        one image
//   node scripts/generate-images.mjs ekmc-portrait    its 3:4 version, for phones
//   node scripts/generate-images.mjs --force ekmc     replace an existing image
//
// IMAGE_GEN_URL overrides where the service runs.
import { existsSync } from "node:fs";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const SERVICE = (process.env.IMAGE_GEN_URL || "http://localhost:3222").replace(/\/$/, "");
const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const OUT_DIR = path.join(ROOT, "public", "generated");

const LANDSCAPE = { ratio: 16 / 9, text: "Generate one wide landscape image in 16:9 aspect ratio." };
// A phone is narrower than 3:4, so it crops the sides.
const PORTRAIT = {
  ratio: 3 / 4,
  text: "Generate one tall portrait image in 3:4 aspect ratio, clearly taller than it is wide. Keep the whole subject inside the middle half of the width, with only darkness near the left and right edges.",
};

const STYLE = [
  "Abstract sculptural still life, photographed like a high-end product render.",
  "Pure near-black background (#0a0a0a) that fades to black at every edge.",
  "Materials: glossy black glass and polished black metal with restrained violet (#a855f7) iridescence in the reflections.",
  "Single soft studio light from above, deep shadows, shallow depth of field, generous empty space.",
  "No text, no letters, no numbers, no logos, no user interface, no screens, no people.",
].join(" ");

const IMAGES = {
  monthlymoney:
    "Hundreds of thin black glass discs, like coins without markings, scattered on the left and settling into five precise neat stacks of different heights on the right.",
  shieldking:
    "A single thick black telecommunications cable sweeping across the frame in one long elegant curve, its cut end opening into glowing violet optical fibres.",
  alienmail:
    "A long stream of blank black glass envelopes flying in single file through a series of tall thin metal rings that recede into darkness, motion frozen.",
  spotify:
    "A row of tall thin black glass fins of varying heights forming the silhouette of a sound wave, violet light passing through the middle fins.",
  ekmc:
    "A polished black metal rail with blank order tickets of thin smoked glass hanging from it in a row, the last few tickets lit violet from within.",
  chatwithfriend:
    "Two smooth rounded black glass forms leaning toward each other and almost touching, a thin bridge of violet light in the gap between them.",

  "monthlymoney-portrait":
    "Three tall neat stacks of thin black glass discs, like coins without markings, rising from the bottom of the frame to different heights, with loose discs falling toward them from above, frozen in the air.",
  "shieldking-portrait":
    "A single thick black telecommunications cable hanging from the top of the frame in one long elegant S-curve, its cut end in the lower third opening into glowing violet optical fibres.",
  "alienmail-portrait":
    "A long stream of blank black glass envelopes falling in single file from top to bottom through a series of thin horizontal metal rings placed one below another, motion frozen.",
  "spotify-portrait":
    "Thin horizontal black glass fins of varying widths, stacked one above another from top to bottom and centred, forming the silhouette of a sound wave turned upright, violet light passing through the middle fins.",
  "ekmc-portrait":
    "A polished black metal rail near the top of the frame with long blank order tickets of thin smoked glass hanging down from it, two of the tickets lit violet from within.",
  "chatwithfriend-portrait":
    "Two smooth rounded black glass forms, one above the other, leaning toward each other and almost touching, a thin bridge of violet light in the gap between them.",
};

const shapeOf = (name) => (name.endsWith("-portrait") ? PORTRAIT : LANDSCAPE);

// The service answers with server-sent events and makes one image at a time, so
// several requests can wait in its queue together.
async function requestImage(prompt) {
  const res = await fetch(`${SERVICE}/api/generate`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ prompt, stream: true, newChat: true }),
  });
  if (!res.ok) throw new Error(`HTTP ${res.status}: ${(await res.text()).slice(0, 400)}`);

  let buffer = "";
  const decoder = new TextDecoder();
  for await (const chunk of res.body) {
    buffer += decoder.decode(chunk, { stream: true });
    const events = buffer.split("\n\n");
    buffer = events.pop();
    for (const event of events) {
      if (!event.startsWith("data: ")) continue;
      const data = JSON.parse(event.slice(6));
      if (data.step === "FAILED") throw new Error(data.error);
      if (data.step === "COMPLETED") return data.imageUrl;
    }
  }
  throw new Error("The service closed the connection without an image");
}

async function generate(name) {
  const started = Date.now();
  const shape = shapeOf(name);
  const url = await requestImage(`${shape.text} ${IMAGES[name]} ${STYLE}`);
  const res = await fetch(new URL(url, SERVICE));
  if (!res.ok) throw new Error(`Could not download the result: HTTP ${res.status}`);

  const image = await sharp(Buffer.from(await res.arrayBuffer()))
    .resize({ width: 2048, withoutEnlargement: true })
    .webp({ quality: 84 })
    .toBuffer({ resolveWithObject: true });
  const ratio = image.info.width / image.info.height;
  if (Math.abs(ratio / shape.ratio - 1) > 0.08) {
    throw new Error(`Came back ${image.info.width}x${image.info.height}, which is the wrong shape`);
  }
  await writeFile(path.join(OUT_DIR, `${name}.webp`), image.data);

  const seconds = Math.round((Date.now() - started) / 1000);
  console.log(`ok    ${name}: ${image.info.width}x${image.info.height}, ${Math.round(image.info.size / 1024)} KB, ${seconds}s`);
}

const args = process.argv.slice(2);
const force = args.includes("--force");
const asked = args.filter((a) => !a.startsWith("--"));
const unknown = asked.filter((name) => !IMAGES[name]);
if (unknown.length) {
  console.error(`Unknown image: ${unknown.join(", ")}. Use: ${Object.keys(IMAGES).join(", ")}`);
  process.exit(1);
}

await mkdir(OUT_DIR, { recursive: true });
const [first, ...rest] = (asked.length ? asked : Object.keys(IMAGES)).filter(
  (name) => force || !existsSync(path.join(OUT_DIR, `${name}.webp`))
);

const report = (name) => (error) => {
  console.error(`FAIL  ${name}: ${error.message}`);
  process.exitCode = 1;
  return false;
};
// If the first one fails the rest would too, so stop there.
if (first && (await generate(first).then(() => true, report(first)))) {
  await Promise.all(rest.map((name) => generate(name).catch(report(name))));
}
