/**
 * The plan of the city: the bay, the streets and the buildings. No three.js in here, so the 3D scene,
 * the worker's route and the flat fallback map all read the same streets.
 */
export type P2 = [number, number];
let s = 20261223;
export const rnd = () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);

/** Marine Drive, from the near end round to Malabar Hill. */
const bend: P2[] = [[60, 120], [66, 74], [66, 30], [60, -15], [41, -62], [4, -100], [-48, -122], [-108, -126], [-165, -110], [-215, -84]];
const cr = (a: number, b: number, c: number, d: number, t: number) => 0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t * t * t);
export const coast: P2[] = [];
for (let i = 0; i < bend.length - 1; i++) {
  const [p0, p1, p2, p3] = [bend[Math.max(0, i - 1)], bend[i], bend[i + 1], bend[Math.min(bend.length - 1, i + 2)]];
  for (let k = 0; k < 32; k++) coast.push([cr(p0[0], p1[0], p2[0], p3[0], k / 32), cr(p0[1], p1[1], p2[1], p3[1], k / 32)]);
}
/** Unit vector pointing inland at each point of the coast. */
export const inland: P2[] = coast.map((_, i) => {
  const a = coast[Math.max(0, i - 1)], b = coast[Math.min(coast.length - 1, i + 1)], x = b[0] - a[0], z = b[1] - a[1], l = Math.hypot(x, z);
  return [-z / l, x / l];
});
/** Distance from the sea wall: positive on land. */
export const depth = (x: number, z: number) => {
  let best = 1e9, k = 0;
  for (let i = 0; i < coast.length; i++) { const d = (coast[i][0] - x) ** 2 + (coast[i][1] - z) ** 2; if (d < best) { best = d; k = i; } }
  return Math.sqrt(best) * Math.sign((x - coast[k][0]) * inland[k][0] + (z - coast[k][1]) * inland[k][1]);
};

const lines = (from: number, to: number, min: number, more: number) => { const o = [from]; while (o[o.length - 1] < to) o.push(o[o.length - 1] + min + rnd() * more); return o; };
export const xs = lines(-235, 250, 11, 8), zs = lines(-265, 120, 10, 7);

export type Street = { a: P2; b: P2; main: boolean };
export const streets: Street[] = [];
const dry = (x: number, z: number) => depth(x, z) > 6;
xs.forEach((x, i) => zs.slice(1).forEach((z, j) => { if (dry(x, z) && dry(x, zs[j])) streets.push({ a: [x, zs[j]], b: [x, z], main: i % 4 === 1 }); }));
zs.forEach((z, j) => xs.slice(1).forEach((x, i) => { if (dry(x, z) && dry(xs[i], z)) streets.push({ a: [xs[i], z], b: [x, z], main: j % 4 === 2 }); }));

export type Block = { x: number; z: number; w: number; d: number; h: number; y: number; seed: number; turn: number; kind: number };
export const blocks: Block[] = [];
/** kind: 0 ordinary, 1 tower, 2 the sea-facing row, 3 mast, 4 open ground */
const add = (x: number, z: number, w: number, d: number, h: number, kind = 0, y = 0.3, turn = 0) => blocks.push({ x, z, w, d, h, y, seed: rnd(), turn, kind });
/** Where the skyline rises. */
const peaks: [number, number, number, number][] = [[-70, -188, 34, 44], [8, -172, 30, 52], [72, -128, 26, 40], [-150, -170, 32, 34], [118, -112, 22, 30], [-190, -150, 24, 26]];
const rise = (x: number, z: number) => peaks.reduce((m, [px, pz, r, h]) => Math.max(m, h * Math.exp(-((x - px) ** 2 + (z - pz) ** 2) / (r * r))), 0);
/** The part of town the booking map looks down on is kept low, so streets stay visible. */
export const mapAt: P2 = [128, -22];
const lowTown = (x: number, z: number) => Math.hypot(x - mapAt[0], z - mapAt[1]) < 62;

for (let i = 0; i < xs.length - 1; i++) for (let j = 0; j < zs.length - 1; j++) {
  const x0 = xs[i] + 1.1, x1 = xs[i + 1] - 1.1, z0 = zs[j] + 1.1, z1 = zs[j + 1] - 1.1, cx = (x0 + x1) / 2, cz = (z0 + z1) / 2;
  if (depth(cx, cz) < 9) continue;
  const low = lowTown(cx, cz), up = rise(cx, cz), nx = low ? 3 : 2, nz = 2;
  if (rnd() < 0.05) { add(cx, cz, x1 - x0, z1 - z0, 0.06, 4); continue; }
  for (let a = 0; a < nx; a++) for (let b = 0; b < nz; b++) {
    const w = (x1 - x0) / nx, d = (z1 - z0) / nz, x = x0 + w * (a + 0.5), z = z0 + d * (b + 0.5);
    if (depth(x, z) < 11) continue;
    const g = 0.74 + rnd() * 0.2;
    if (!low && up > 9 && rnd() < 0.3) {
      const h = up * (0.55 + rnd() * 0.75), k = 0.6 + rnd() * 0.24;
      add(x, z, w * k, d * k, h, 1);
      if (rnd() < 0.6) add(x, z, w * k * 0.66, d * k * 0.66, h * 0.14, 1, h + 0.3);
      if (rnd() < 0.5) add(x, z, 0.14, 0.14, h * 0.2 + 2, 3, h + 0.3);
    } else add(x, z, w * g, d * g, low ? 1.6 + rnd() * 2.6 : 3 + rnd() * 4.5 + up * 0.22 * rnd());
  }
}
/** The even row of old buildings that faces the sea. */
for (let i = 6; i < coast.length - 4; i++) {
  let run = 0;
  while (i < coast.length - 4 && run < 6.4) { run += Math.hypot(coast[i + 1][0] - coast[i][0], coast[i + 1][1] - coast[i][1]); i++; }
  const [nx, nz] = inland[i];
  add(coast[i][0] + nx * 8.4, coast[i][1] + nz * 8.4, 5.6, 4.6, 3.3 + rnd() * 1.1, 2, 0.3, Math.atan2(nx, nz));
}

/** The worker's way through the streets, corner by corner. */
const near = (list: number[], v: number) => list.reduce((b, x) => (Math.abs(x - v) < Math.abs(b - v) ? x : b));
const X = [104, 119, 134, 148].map((v) => near(xs, v)), Z = [-44, -32, -14, 2].map((v) => near(zs, v));
export const route: P2[] = [[X[0], Z[1]], [X[1], Z[1]], [X[1], Z[2]], [X[2], Z[2]], [X[2], Z[3]], [X[3], Z[3]]];
const legs = route.slice(1).map((p, i) => Math.hypot(p[0] - route[i][0], p[1] - route[i][1]));
export const routeLength = legs.reduce((a, b) => a + b, 0);
export function along(k: number): P2 {
  let d = Math.max(0, Math.min(1, k)) * routeLength;
  for (let i = 0; i < legs.length; i++) { if (d <= legs[i]) { const t = d / legs[i], a = route[i], b = route[i + 1]; return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]; } d -= legs[i]; }
  return route[route.length - 1];
}
