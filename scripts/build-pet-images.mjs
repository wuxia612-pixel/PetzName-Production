// Converts the transparent source PNGs in assets/pets/ into trimmed, resized
// WebP files in public/images/pets/. Run after adding or replacing a source:
//   npm run images:pets
// Uses the sharp copy that ships with Next.js.
import { mkdir, readdir } from "node:fs/promises";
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
