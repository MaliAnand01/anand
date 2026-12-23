// Turns the name into shapes for the 3D scene, one "glyph" per line so the font's own spacing is kept.
import fs from "node:fs";
import opentype from "opentype.js";
const b = fs.readFileSync("node_modules/@fontsource/funnel-display/files/funnel-display-latin-700-normal.woff");
const font = opentype.parse(b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength));
const tight = -0.05, r = Math.round, glyphs = {};
for (const [key, word] of [["1", "Anand"], ["2", "Sundesha"]]) {
  const o = font.getPath(word, 0, 0, font.unitsPerEm, { letterSpacing: tight }).commands.map((c) =>
    c.type === "M" ? `m ${r(c.x)} ${r(-c.y)}` : c.type === "L" ? `l ${r(c.x)} ${r(-c.y)}` : c.type === "Q" ? `q ${r(c.x)} ${r(-c.y)} ${r(c.x1)} ${r(-c.y1)}` : c.type === "C" ? `b ${r(c.x)} ${r(-c.y)} ${r(c.x1)} ${r(-c.y1)} ${r(c.x2)} ${r(-c.y2)}` : "").filter(Boolean).join(" ");
  glyphs[key] = { ha: r(font.getAdvanceWidth(word, font.unitsPerEm, { letterSpacing: tight })), o };
}
glyphs["?"] = { ha: 0, o: "" };
fs.writeFileSync("src/scene/name.json", JSON.stringify({ glyphs, resolution: font.unitsPerEm, familyName: "Funnel Display", ascender: font.ascender, descender: font.descender, underlinePosition: 0, underlineThickness: 0, boundingBox: { xMin: 0, xMax: 0, yMin: 0, yMax: 0 } }));
console.log("name.json", fs.statSync("src/scene/name.json").size, Object.values(glyphs).map((g) => g.ha));
