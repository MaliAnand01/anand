import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";

type Paint = [number, number, number];
/** Every vertex carries a colour and a part number: 0 fixed colour, 1 body paint, 2 roof paint, 3 gives off light. */
function part(g: THREE.BufferGeometry, c: Paint, kind = 0) {
  const n = g.index ? g.toNonIndexed() : g; n.deleteAttribute("uv"); n.computeVertexNormals();
  const k = n.attributes.position.count, a = new Float32Array(k * 4); for (let i = 0; i < k; i++) a.set([...c, kind], i * 4);
  n.setAttribute("aCol", new THREE.BufferAttribute(a, 4)); return n;
}
const box = (w: number, h: number, d: number, x: number, y: number, z: number, c: Paint, kind = 0) => part(new THREE.BoxGeometry(w, h, d).translate(x, y, z), c, kind);
/** A side view, pulled out to a width, with softened edges. */
function side(points: [number, number][], width: number, c: Paint, kind: number, soft = 0.04) {
  const g = new THREE.ExtrudeGeometry(new THREE.Shape(points.map(([x, y]) => new THREE.Vector2(x, y))), { depth: width - soft * 2, bevelEnabled: soft > 0, bevelSize: soft, bevelThickness: soft, bevelSegments: 1 });
  return part(g.translate(0, 0, -width / 2 + soft), c, kind);
}
const wheel = (x: number, z: number, r = 0.17) => part(new THREE.CylinderGeometry(r, r, 0.12, 10).rotateX(Math.PI / 2).translate(x, r, z), [0.03, 0.03, 0.035]);
const white: Paint = [1, 0.95, 0.84], red: Paint = [1, 0.12, 0.05], glass: Paint = [0.07, 0.1, 0.14], warm: Paint = [1, 0.78, 0.45];

/** A small saloon car, nose along +x. */
export const car = () => mergeGeometries([
  side([[-0.98, 0.2], [0.98, 0.2], [1.0, 0.38], [0.9, 0.5], [0.42, 0.56], [-0.72, 0.58], [-0.98, 0.52]], 0.86, [1, 1, 1], 1),
  side([[-0.66, 0.56], [0.44, 0.54], [0.14, 0.84], [-0.44, 0.85]], 0.74, glass, 0, 0.02),
  side([[-0.46, 0.83], [0.15, 0.82], [0.1, 0.9], [-0.4, 0.91]], 0.74, [1, 1, 1], 2, 0.02),
  box(0.05, 0.3, 0.76, -0.14, 0.7, 0, [1, 1, 1], 2),
  ...[-0.6, 0.6].flatMap((x) => [wheel(x, 0.4), wheel(x, -0.4)]),
  ...[-0.28, 0.28].flatMap((z) => [box(0.06, 0.1, 0.2, 1.0, 0.42, z, white, 3), box(0.06, 0.09, 0.2, -1.0, 0.46, z, red, 3)]),
])!;

/** Mumbai's red double-decker. */
export const bus = () => {
  const p = [box(3.1, 1.62, 1.0, 0, 1.06, 0, [1, 1, 1], 1), box(3.0, 0.07, 0.94, 0, 1.9, 0, [0.9, 0.86, 0.78])];
  for (const y of [0.92, 1.56]) { for (let i = 0; i < 6; i++) p.push(box(0.4, 0.32, 1.03, -1.2 + i * 0.48, y, 0, warm, 3)); p.push(box(0.03, 0.36, 0.82, 1.56, y, 0, [0.75, 0.68, 0.5], 3), box(0.03, 0.3, 0.7, -1.56, y, 0, [0.6, 0.45, 0.26], 3)); }
  p.push(box(3.12, 0.05, 1.03, 0, 1.24, 0, [0.95, 0.85, 0.6]));
  for (const x of [-1.0, 1.05]) p.push(wheel(x, 0.45, 0.24), wheel(x, -0.45, 0.24));
  for (const z of [-0.34, 0.34]) p.push(box(0.04, 0.13, 0.18, 1.58, 0.45, z, white, 3), box(0.04, 0.13, 0.16, -1.58, 0.45, z, red, 3));
  return mergeGeometries(p)!;
};

/** The pool of light in front of a vehicle, bright at the bumper. The colour's red channel holds the strength. */
export const beam = () => {
  const g = new THREE.BufferGeometry(), v: number[] = [], c: number[] = [];
  const at = (x: number, z: number, s: number) => { v.push(x, 0.06, z); c.push(s, 0, 0, 4); };
  const a: [number, number, number] = [1, -0.3, 1], b: [number, number, number] = [1, 0.3, 1], m: [number, number, number] = [3.9, 0, 0.0], l: [number, number, number] = [3.3, -0.95, 0], r: [number, number, number] = [3.3, 0.95, 0], o: [number, number, number] = [1, 0, 1];
  for (const t of [[a, l, m], [a, m, o], [o, m, b], [b, m, r]]) for (const q of t) at(...q);
  g.setAttribute("position", new THREE.Float32BufferAttribute(v, 3)); g.setAttribute("normal", new THREE.Float32BufferAttribute(v.map((_, i) => (i % 3 === 1 ? 1 : 0)), 3)); g.setAttribute("aCol", new THREE.Float32BufferAttribute(c, 4));
  return g;
};

/** A hull seen from above, pointed at the bow (+x), narrower at the waterline and lifted at the front. */
function hull(len: number, wide: number, high: number, c: Paint, lift = 0.35, base = -0.25) {
  const h = len / 2, w = wide / 2, s = new THREE.Shape([[-h, -w * 0.72], [-h, w * 0.72], [-h * 0.6, w], [h * 0.35, w], [h * 0.75, w * 0.52], [h, 0], [h * 0.75, -w * 0.52], [h * 0.35, -w], [-h * 0.6, -w]].map(([x, y]) => new THREE.Vector2(x, y)));
  const g = new THREE.ExtrudeGeometry(s, { depth: high, bevelEnabled: false, steps: 1 }).rotateX(-Math.PI / 2), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), up = p.getY(i) / high, bow = Math.max(0, x / h); if (up < 0.5) p.setXYZ(i, x * 0.88, base, p.getZ(i) * 0.7); else p.setY(i, high + base + lift * bow * bow * high); }
  return part(g, c);
}
/** The Elephanta ferry: two decks, lit windows, a wheelhouse and a mast. */
export const ferry = () => {
  const p = [hull(12, 3.4, 1.5, [0.9, 0.92, 0.94]), hull(12.1, 3.5, 0.62, [0.62, 0.12, 0.1], 0.2), box(8.4, 1.25, 2.7, -0.9, 1.88, 0, [0.86, 0.88, 0.9]), box(9.0, 0.12, 3.1, -0.9, 2.56, 0, [0.95, 0.95, 0.95]), box(5.8, 1.05, 2.3, -1.4, 3.14, 0, [0.82, 0.85, 0.88]), box(6.6, 0.12, 2.8, -1.3, 3.74, 0, [0.16, 0.38, 0.6]), box(1.5, 1.0, 1.9, 2.5, 3.12, 0, [0.92, 0.92, 0.92]), box(0.05, 0.5, 1.5, 3.27, 3.26, 0, [0.7, 0.85, 0.95], 3), box(0.1, 2.4, 0.1, 0.6, 4.9, 0, [0.7, 0.7, 0.7]), box(0.24, 0.24, 0.24, 0.6, 6.15, 0, white, 3), box(0.9, 1.0, 0.8, -3.2, 4.25, 0, [0.75, 0.2, 0.12])];
  for (let i = 0; i < 9; i++) p.push(box(0.56, 0.52, 2.74, -4.6 + i * 0.92, 1.98, 0, warm, 3)); for (let i = 0; i < 6; i++) p.push(box(0.6, 0.5, 2.34, -3.9 + i * 0.95, 3.2, 0, warm, 3));
  for (let i = 0; i < 12; i++) p.push(box(0.05, 0.4, 0.05, -5 + i * 0.75, 2.8, i % 2 ? 1.5 : -1.5, [0.8, 0.8, 0.8]));
  return mergeGeometries(p)!;
};
/** A Koli fishing boat: painted wooden hull, small cabin, a lamp and a flag. */
export const fishing = () => mergeGeometries([
  hull(5.6, 1.7, 0.95, [0.1, 0.42, 0.6], 1.0), hull(5.68, 1.76, 0.5, [0.9, 0.45, 0.12], 0.7), box(1.3, 0.85, 1.05, -1.5, 1.1, 0, [0.92, 0.86, 0.7]), box(1.55, 0.09, 1.3, -1.5, 1.57, 0, [0.75, 0.2, 0.14]), box(0.5, 0.36, 1.08, -1.4, 1.2, 0, warm, 3),
  box(0.08, 3.1, 0.08, 0.3, 2.1, 0, [0.55, 0.4, 0.26]), box(0.17, 0.17, 0.17, 0.3, 3.05, 0, white, 3), part(new THREE.BufferGeometry().setAttribute("position", new THREE.Float32BufferAttribute([0.3, 3.7, 0, 0.3, 3.2, 0, -0.75, 3.4, 0.1, 0.3, 3.7, 0, -0.75, 3.4, 0.1, 0.3, 3.2, 0], 3)), [1, 0.5, 0.12]),
])!;
/** A sailing boat with two sails, catching the light from the shore. */
export const sail = () => {
  const cloth = (v: number[], c: Paint) => part(new THREE.BufferGeometry().setAttribute("position", new THREE.Float32BufferAttribute([...v, v[0], v[1], v[2], v[6], v[7], v[8], v[3], v[4], v[5]], 3)), c);
  return mergeGeometries([hull(4.8, 1.35, 0.7, [0.93, 0.93, 0.9], 0.5), hull(4.86, 1.4, 0.3, [0.12, 0.2, 0.36], 0.2), box(1.4, 0.26, 0.8, -0.1, 0.6, 0, [0.55, 0.36, 0.2]), box(0.07, 6.4, 0.07, 0.35, 3.6, 0, [0.8, 0.8, 0.78]), cloth([0.28, 6.6, 0, 0.28, 1.0, 0, -2.1, 1.05, 0.32], [1, 0.95, 0.86]), cloth([0.42, 5.9, 0, 0.42, 0.95, 0, 2.25, 0.8, -0.2], [0.95, 0.72, 0.42]), box(0.13, 0.13, 0.13, 0.35, 6.85, 0, white, 3)])!;
};
/** An airliner, nose along +x: lit cabin windows, swept wings, two engines and an orange tail. */
export const plane = () => {
  const body: Paint = [0.93, 0.95, 0.98], under: Paint = [0.62, 0.67, 0.74], tail: Paint = [1, 0.5, 0.12];
  const flat = (pts: [number, number][], thick: number, y: number, c: Paint, tilt = 0) => { const g = new THREE.ExtrudeGeometry(new THREE.Shape(pts.map(([x, z]) => new THREE.Vector2(x, z))), { depth: thick, bevelEnabled: false }).rotateX(Math.PI / 2).translate(0, y, 0), a = g.attributes.position; for (let i = 0; i < a.count; i++) a.setY(i, a.getY(i) + Math.abs(a.getZ(i)) * tilt); return part(g, c); };
  const p = [
    part(new THREE.CylinderGeometry(0.85, 0.85, 9.6, 14).rotateZ(Math.PI / 2).translate(0.4, 0, 0), body), part(new THREE.SphereGeometry(0.85, 14, 8).scale(1.9, 1, 1).translate(5.2, 0, 0), body), part(new THREE.CylinderGeometry(0.85, 0.16, 3.6, 14).rotateZ(-Math.PI / 2).translate(-6.2, 0.18, 0), body),
    side([[-7.9, 0.4], [-5.2, 0.7], [-6.9, 3.4], [-8.2, 3.4]], 0.18, tail, 0, 0.02),
    box(0.5, 0.26, 1.1, 5.85, 0.36, 0, [0.6, 0.8, 0.95], 3),
  ];
  for (const k of [1, -1]) {
    p.push(flat([[1.9, 0.6 * k], [-1.3, 7.6 * k], [-2.3, 7.6 * k], [-1.6, 0.6 * k]], 0.17, -0.3, under, 0.09), flat([[-6.1, 0.2 * k], [-7.5, 2.9 * k], [-8.2, 2.9 * k], [-7.6, 0.2 * k]], 0.12, 0.5, under, 0.05), part(new THREE.CylinderGeometry(0.42, 0.34, 1.7, 10).rotateZ(-Math.PI / 2).translate(0.9, -0.72, 2.7 * k), body));
    for (let i = 0; i < 13; i++) p.push(box(0.34, 0.24, 0.05, -3.9 + i * 0.68, 0.2, 0.84 * k, warm, 3));
  }
  return mergeGeometries(p)!;
};
/** The lamps that show on a plane at night: red on the left wing, green on the right, and a white flash. */
export const wingLamps = () => mergeGeometries([box(0.34, 0.34, 0.34, -1.4, 0.38, -7.6, [1, 0.12, 0.08], 3), box(0.34, 0.34, 0.34, -1.4, 0.38, 7.6, [0.15, 1, 0.45], 3)])!;
export const strobe = () => mergeGeometries([box(0.5, 0.5, 0.5, -2.2, 0.4, -7.7, [1, 1, 1], 3), box(0.5, 0.5, 0.5, -2.2, 0.4, 7.7, [1, 1, 1], 3), box(0.42, 0.42, 0.42, 0, -1, 0, [1, 0.16, 0.1], 3), box(0.42, 0.42, 0.42, -8, 0.6, 0, [1, 1, 1], 3)])!;
/** A street lamp: post, arm over the road, and the lamp head. */
export const post = () => mergeGeometries([box(0.09, 2.3, 0.09, 0, 1.15, 0, [0.36, 0.33, 0.3]), box(0.7, 0.07, 0.07, 0.3, 2.3, 0, [0.36, 0.33, 0.3]), box(0.34, 0.08, 0.16, 0.58, 2.25, 0, white, 3)])!;
