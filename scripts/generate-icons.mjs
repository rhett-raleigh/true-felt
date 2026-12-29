// Generates every web and iOS icon from public/favicon.svg.
import { readFileSync, writeFileSync } from "node:fs";
import sharp from "sharp";

const root = new URL("../", import.meta.url).pathname;
const rounded = readFileSync(`${root}public/favicon.svg`, "utf8");
// Platforms that apply their own mask need a full square
const square = rounded.replace(' rx="112"', "");

const png = (svg, size) =>
  sharp(Buffer.from(svg), { density: 288 }).resize(size, size).png();

await png(rounded, 192).toFile(`${root}public/pwa-192x192.png`);
await png(rounded, 512).toFile(`${root}public/pwa-512x512.png`);
await png(square, 512).toFile(`${root}public/maskable-icon-512x512.png`);
await png(square, 180).toFile(`${root}app/apple-icon.png`);
await png(square, 1024)
  .flatten({ background: "#1c6446" })
  .toFile(`${root}ios/TrueFelt/Assets.xcassets/AppIcon.appiconset/icon.png`);
writeFileSync(`${root}app/icon.svg`, rounded);

// An .ico file is a small header followed by a PNG
const icon = await png(rounded, 48).toBuffer();
const header = Buffer.alloc(22);
header.writeUInt16LE(1, 2);
header.writeUInt16LE(1, 4);
header.writeUInt8(48, 6);
header.writeUInt8(48, 7);
header.writeUInt16LE(1, 10);
header.writeUInt16LE(32, 12);
header.writeUInt32LE(icon.length, 14);
header.writeUInt32LE(22, 18);
writeFileSync(`${root}app/favicon.ico`, Buffer.concat([header, icon]));
