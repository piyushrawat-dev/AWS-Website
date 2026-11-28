#!/usr/bin/env node
// Builds public/campus/tulas-campus.webp from the original aerial photo of Tulas University.
//
//   node scripts/build-campus-image.mjs [path/to/original.jpg]
//
// The original is a phone screenshot of the photo: the left 3 px and everything from x = 1252
// are a near-black border (we stop at 1249 to skip the anti-aliased edge too). This crops them off, strips metadata and writes one WebP that
// next/image resizes into AVIF/WebP variants at request time. Re-run it if the photo changes.

import sharp from "sharp";
import { mkdir } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const input = process.argv[2] ?? "/projects/sandbox/previews/campus-original.jpg";
const output = resolve(root, "public/campus/tulas-campus.webp");

const CROP_LEFT = 3;
const CROP_RIGHT_EDGE = 1249; // exclusive: keeps x 3..1248, width 1246

const meta = await sharp(input).rotate().metadata();
const width = Math.min(CROP_RIGHT_EDGE, meta.width) - CROP_LEFT;
const height = meta.height;

await mkdir(dirname(output), { recursive: true });
const info = await sharp(input)
  .rotate()
  .extract({ left: CROP_LEFT, top: 0, width, height })
  .webp({ quality: 82, effort: 6, smartSubsample: true })
  .toFile(output);

// Sanity check: the outer columns must be photo, not the black border.
const { data, info: raw } = await sharp(output).raw().toBuffer({ resolveWithObject: true });
const columnLuma = (x) => {
  let sum = 0;
  for (let y = 0; y < raw.height; y++) {
    const i = (y * raw.width + x) * raw.channels;
    sum += 0.2126 * data[i] + 0.7152 * data[i + 1] + 0.0722 * data[i + 2];
  }
  return sum / raw.height;
};
const left = columnLuma(0);
const right = columnLuma(raw.width - 1);
if (left < 40 || right < 40) {
  throw new Error(`Border not cropped: mean luma left=${left.toFixed(1)} right=${right.toFixed(1)}`);
}

console.log(
  `wrote ${output} ${info.width}x${info.height} ${(info.size / 1024).toFixed(0)} KB (edge luma ${left.toFixed(0)} / ${right.toFixed(0)})`
);
