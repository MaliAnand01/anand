// The favicon: an A whose crossbar is the lit curve of Marine Drive. Run: node scripts/icon.mjs
import { writeFileSync } from "node:fs";
import sharp from "sharp";
const art = (r) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><defs><linearGradient id="n" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#1d4a63"/><stop offset="1" stop-color="#081521"/></linearGradient><clipPath id="c"><rect width="64" height="64" rx="${r}"/></clipPath></defs><g clip-path="url(#c)"><rect width="64" height="64" fill="url(#n)"/><path d="M26.4 9h11.2L56 54H44.6L32 20.6 19.4 54H8z" fill="#fff0d6"/><path d="M-2 47C16 47 34 45 66 29" fill="none" stroke="#0b1d2b" stroke-width="13"/><path d="M-2 47C16 47 34 45 66 29" fill="none" stroke="#ffa62b" stroke-width="6.5"/></g></svg>`;
writeFileSync("src/app/icon.svg", art(15));
await sharp(Buffer.from(art(0)), { density: 400 }).resize(180).png().toFile("src/app/apple-icon.png");
const png = await sharp(Buffer.from(art(15)), { density: 400 }).resize(48).png().toBuffer(), head = Buffer.alloc(22);
head.writeUInt16LE(1, 2); head.writeUInt16LE(1, 4); head[6] = 48; head[7] = 48; head.writeUInt16LE(1, 10); head.writeUInt16LE(32, 12); head.writeUInt32LE(png.length, 14); head.writeUInt32LE(22, 18);
writeFileSync("src/app/favicon.ico", Buffer.concat([head, png]));
