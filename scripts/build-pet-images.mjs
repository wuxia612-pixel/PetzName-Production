// Converts the transparent source PNGs in assets/pets/ into trimmed, resized
// WebP files in public/images/pets/. Run after adding or replacing a source:
//   npm run images:pets
// Uses the sharp copy that ships with Next.js.
import { mkdir, readdir, writeFile } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";

const SRC = "assets/pets";
const OUT = "public/images/pets";

// widths: output sizes; flip: mirror horizontally; trim: crop transparent edges.
const RECIPES = {
  "hero-golden": { widths: [280, 420, 560], trim: true },
  "hero-golden-festive": { widths: [280, 420, 560], trim: true },
  "hero-cat": { widths: [150, 225, 300], trim: true },
  "avatar-dog": { widths: [96, 160] },
  "avatar-cat": { widths: [96, 160] },
  "avatar-other": { widths: [96, 160] },
  "guide-dogs": { widths: [200, 400], trim: true },
  "guide-cats": { widths: [200, 400], trim: true },
  "guide-other": { widths: [200, 400], trim: true },
};

await mkdir(OUT, { recursive: true });
for (const file of await readdir(SRC)) {
  const name = path.parse(file).name;
  const recipe = RECIPES[name];
  if (!recipe) { console.warn(`skip ${file}: no recipe`); continue; }
  let base = sharp(path.join(SRC, file)).ensureAlpha();
  if (recipe.trim) base = sharp(await base.trim({ threshold: 4 }).toBuffer());
  if (recipe.flip) base = base.flop();
  const buffer = await base.png().toBuffer();
  const { width, height } = await sharp(buffer).metadata();
  for (const w of recipe.widths) {
    const target = path.join(OUT, `${name}-${w}.webp`);
    await sharp(buffer).resize({ width: w }).webp({ quality: 82, alphaQuality: 90, effort: 6 }).toFile(target);
  }
  console.log(`${name}: ${width}x${height} (ratio ${(width / height).toFixed(4)}) -> ${recipe.widths.join(", ")}`);
}

// ---------- Site icons: favicon, search-result icon, Apple touch icon, header brand mark ----------
// All cut from the golden retriever puppy avatar, tightly around the face so it
// stays recognisable at 16px.
const ICON_SOURCE = path.join(SRC, "avatar-dog.png");
const FACE = { left: 227, top: 90, width: 800, height: 800 };
const ICON_BG = "#ffecc2"; // --surface-warm

async function faceSquare(size) {
  const face = await sharp(ICON_SOURCE).extract(FACE).resize(size, size).toBuffer();
  return sharp({ create: { width: size, height: size, channels: 4, background: ICON_BG } }).composite([{ input: face }]).png().toBuffer();
}

async function faceCircle(size) {
  const mask = Buffer.from(`<svg width="${size}" height="${size}"><circle cx="${size / 2}" cy="${size / 2}" r="${size / 2}" fill="#fff"/></svg>`);
  return sharp(await faceSquare(size)).composite([{ input: mask, blend: "dest-in" }]).png().toBuffer();
}

/** ICO container holding PNG images (supported by every current browser). */
function toIco(pngs) {
  const header = Buffer.alloc(6 + pngs.length * 16);
  header.writeUInt16LE(0, 0); header.writeUInt16LE(1, 2); header.writeUInt16LE(pngs.length, 4);
  let offset = header.length;
  pngs.forEach(({ size, data }, i) => {
    const entry = 6 + i * 16;
    header.writeUInt8(size >= 256 ? 0 : size, entry); header.writeUInt8(size >= 256 ? 0 : size, entry + 1);
    header.writeUInt16LE(1, entry + 4); header.writeUInt16LE(32, entry + 6);
    header.writeUInt32LE(data.length, entry + 8); header.writeUInt32LE(offset, entry + 12);
    offset += data.length;
  });
  return Buffer.concat([header, ...pngs.map((p) => p.data)]);
}

const ico = toIco(await Promise.all([16, 32, 48].map(async (size) => ({ size, data: await faceCircle(size) }))));
await writeFile("public/favicon.ico", ico);
const compact = (buffer) => sharp(buffer).png({ palette: true, quality: 92, effort: 10, compressionLevel: 9 }).toBuffer();
for (const size of [192, 512]) await writeFile(`public/icon-${size}.png`, await compact(await faceCircle(size)));
await writeFile("public/apple-touch-icon.png", await compact(await faceSquare(180)));
for (const size of [72, 108]) await sharp(await faceSquare(size)).webp({ quality: 85 }).toFile(path.join(OUT, `brand-dog-${size}.webp`));
console.log("site icons: favicon.ico (16/32/48), icon-192/512.png, apple-touch-icon.png, brand-dog-72/108.webp");
