// Generates the abstract key art that opens each project chapter, using the local
// image service (D:/MODEL AIML/image). Start that service first.
//
//   node scripts/generate-images.mjs                  every image that is missing
//   node scripts/generate-images.mjs alienmail        one image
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

const STYLE = [
  "Generate one wide landscape image in 16:9 aspect ratio.",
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
};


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
  const url = await requestImage(`${IMAGES[name]} ${STYLE}`);
  const res = await fetch(new URL(url, SERVICE));
  if (!res.ok) throw new Error(`Could not download the result: HTTP ${res.status}`);

  const image = await sharp(Buffer.from(await res.arrayBuffer()))
    .resize({ width: 2048, withoutEnlargement: true })
    .webp({ quality: 84 })
    .toBuffer({ resolveWithObject: true });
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
