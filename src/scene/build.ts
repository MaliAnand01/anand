import * as THREE from "three";
import { Font, type FontData } from "three/examples/jsm/loaders/FontLoader.js";
import { TextGeometry } from "three/examples/jsm/geometries/TextGeometry.js";
import { Reflector } from "three/examples/jsm/objects/Reflector.js";
import { EffectComposer } from "three/examples/jsm/postprocessing/EffectComposer.js";
import { RenderPass } from "three/examples/jsm/postprocessing/RenderPass.js";
import { ShaderPass } from "three/examples/jsm/postprocessing/ShaderPass.js";
import { UnrealBloomPass } from "three/examples/jsm/postprocessing/UnrealBloomPass.js";
import * as M from "./models";
import * as S from "./shaders";
import name from "./name.json";
import { blocks, coast, inland, rnd, route, routeLength, streets } from "./plan";

THREE.ColorManagement.enabled = false;

/** Everything in the scene that changes per frame, kept in one place. */
export const shared = { uTime: { value: 6 }, uMap: { value: 0 }, uScale: { value: 900 }, uOn: { value: 0 }, uMood: { value: 0 }, uFade: { value: 1 }, uServer: { value: new THREE.Vector4(0, 0, 0, 0) }, uStore: { value: new THREE.Vector4(0, 0, 0, 0) } };
const mat = (s: { vertexShader: string; fragmentShader: string }, extra: Partial<THREE.ShaderMaterialParameters> = {}, uniforms = {}) =>
  new THREE.ShaderMaterial({ ...s, ...extra, uniforms: { ...shared, ...uniforms } });

function instanced(geo: THREE.BufferGeometry, m: THREE.Material, count: number, place: (o: THREE.Object3D, i: number) => void) {
  const mesh = new THREE.InstancedMesh(geo, m, count), o = new THREE.Object3D();
  for (let i = 0; i < count; i++) { o.position.set(0, 0, 0); o.rotation.set(0, 0, 0); o.scale.set(1, 1, 1); place(o, i); o.updateMatrix(); mesh.setMatrixAt(i, o.matrix); }
  mesh.frustumCulled = false;
  return mesh;
}

function city() {
  const geo = new THREE.BoxGeometry(1, 1, 1);
  geo.setAttribute("aInfo", new THREE.InstancedBufferAttribute(new Float32Array(blocks.flatMap((b) => [b.seed, b.kind, 0])), 3));
  const m = instanced(geo, mat(S.buildings), blocks.length, (o, i) => { const b = blocks[i]; o.position.set(b.x, b.y + b.h / 2, b.z); o.rotation.y = b.turn; o.scale.set(b.w, b.h, b.d); });
  return m;
}

function land() {
  const shape = new THREE.Shape(coast.map(([x, z]) => new THREE.Vector2(x, -z)));
  for (const [x, z] of [[-420, -84], [-420, -420], [420, -420], [420, 160], [60, 160]]) shape.lineTo(x, -z);
  const g = new THREE.ShapeGeometry(shape); g.rotateX(-Math.PI / 2); g.translate(0, 0.28, 0);
  return new THREE.Mesh(g, mat(S.ground));
}

function roads() {
  const geo = new THREE.PlaneGeometry(1, 1); geo.rotateX(-Math.PI / 2);
  geo.setAttribute("aMain", new THREE.InstancedBufferAttribute(new Float32Array(streets.map((s) => +s.main)), 1));
  return instanced(geo, mat(S.streets), streets.length, (o, i) => {
    const { a, b, main } = streets[i], dx = b[0] - a[0], dz = b[1] - a[1], w = main ? 1.9 : 1.15;
    o.position.set((a[0] + b[0]) / 2, main ? 0.32 : 0.3, (a[1] + b[1]) / 2); o.rotation.y = Math.atan2(-dz, dx); o.scale.set(Math.hypot(dx, dz) + w, 1, w);
  });
}

/** Marine Drive itself: sea wall, promenade and road as one ribbon. */
function drive() {
  const pos: number[] = [], along: number[] = [], idx: number[] = [], W = 5.4; let run = 0;
  coast.forEach(([x, z], i) => {
    if (i) run += Math.hypot(x - coast[i - 1][0], z - coast[i - 1][1]);
    const [nx, nz] = inland[i];
    pos.push(x, -0.2, z, x, 0.5, z, x + nx * W, 0.42, z + nz * W); along.push(run, 0, run, 0.02, run, 1);
    if (i) { const a = (i - 1) * 3, b = i * 3; idx.push(a, a + 1, b, a + 1, b + 1, b, a + 1, a + 2, b + 1, a + 2, b + 2, b + 1); }
  });
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("aAlong", new THREE.Float32BufferAttribute(along, 2)); g.setIndex(idx);
  return new THREE.Mesh(g, mat(S.drive, { side: THREE.DoubleSide }));
}

let shore: THREE.DataTexture | undefined;
/** The coast as a texture, so the graphics card can drive along it. */
function shoreline() {
  if (shore) return shore;
  const tex = new THREE.DataTexture(new Float32Array(coast.flatMap((c, i) => [c[0], c[1], inland[i][0], inland[i][1]])), coast.length, 1, THREE.RGBAFormat, THREE.FloatType);
  tex.minFilter = tex.magFilter = THREE.LinearFilter; tex.needsUpdate = true; return (shore = tex);
}

type Ride = { lane: number; speed: number; at: number; size: number; way?: number[]; bus?: boolean; paint: number[]; roof: number[] };
/** Each lane keeps one speed, so nothing drives through anything else. */
const traffic: Ride[] = [];
const yellow = [0.98, 0.74, 0.1], paints = [[0.82, 0.84, 0.86], [0.5, 0.53, 0.58], [0.62, 0.1, 0.09], [0.12, 0.25, 0.42], [0.9, 0.88, 0.82]];
const look = () => { if (rnd() < 0.48) return { paint: [0.075, 0.075, 0.085], roof: yellow }; const c = paints[Math.floor(rnd() * paints.length)]; return { paint: c, roof: c }; };
for (const [lane, speed] of [[2.45, 0.0125], [3.2, 0.0155], [4.05, -0.0145], [4.8, -0.0115]]) for (let i = 0; i < 40; i++) {
  const big = i % 13 === 5 && Math.abs(speed) < 0.013; traffic.push({ lane, speed, at: (i + (big ? 0.5 : 0.25 + rnd() * 0.5)) / 40, size: big ? 0.98 : 0.86, bus: big, ...(big ? { paint: [0.78, 0.09, 0.07], roof: [0.78, 0.09, 0.07] } : look()) });
}
for (let i = 0; i < 420; i++) { const s = streets[Math.floor(rnd() * streets.length)], f = rnd() < 0.5, a = f ? s.a : s.b, b = f ? s.b : s.a; traffic.push({ lane: s.main ? 0.42 : 0.26, speed: 0.1 + rnd() * 0.08, at: rnd(), size: s.main ? 0.62 : 0.46, way: [...a, ...b], ...look() }); }

function vehicles() {
  const make = (geo: THREE.BufferGeometry, list: Ride[], m: THREE.Material) => {
    const g = new THREE.InstancedBufferGeometry(); g.attributes = { ...geo.attributes }; g.instanceCount = list.length;
    const put = (name: string, n: number, get: (v: Ride) => number[]) => g.setAttribute(name, new THREE.InstancedBufferAttribute(new Float32Array(list.flatMap(get)), n));
    put("aGo", 4, (v) => [v.lane, v.speed, v.at, v.size]); put("aWay", 4, (v) => v.way ?? [0, 0, 0, 0]); put("aPaint", 3, (v) => v.paint); put("aRoof", 3, (v) => v.roof);
    const o = new THREE.Mesh(g, m); o.frustumCulled = false; return o;
  };
  const coastal = { uCoast: { value: shoreline() } }, body = mat(S.cars, {}, coastal), glow = mat(S.beams, { blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, side: THREE.DoubleSide }, coastal);
  const sea = traffic.filter((v) => !v.way), inner = traffic.filter((v) => v.way);
  const town = new THREE.Group(); town.name = "town"; town.add(make(M.car(), inner, body), make(M.beam(), inner, glow));
  return [make(M.car(), sea.filter((v) => !v.bus), body), make(M.bus(), sea.filter((v) => v.bus), body), make(M.beam(), sea, glow), town];
}

/** A post and an arm under every lamp on the drive. */
function posts() {
  const at: number[][] = []; let run = 0;
  coast.forEach(([x, z], i) => { if (!i) return; run += Math.hypot(x - coast[i - 1][0], z - coast[i - 1][1]); if (run < 4.6) return; run = 0; const [nx, nz] = inland[i]; at.push([x + nx * 1.2, z + nz * 1.2, Math.atan2(-nz, nx)]); });
  return instanced(M.post(), mat(S.posts), at.length, (o, i) => { o.position.set(at[i][0], 0.4, at[i][1]); o.rotation.y = at[i][2]; });
}

/** Everything that moves by itself in the bay: the boats and the plane. */
export function makeBoats() {
  const g = new THREE.Group(), m = mat(S.boats, { side: THREE.DoubleSide });
  const jet = new THREE.Group(); jet.add(new THREE.Mesh(M.plane(), m), new THREE.Mesh(M.wingLamps(), m)); jet.scale.setScalar(0.85); g.add(jet);
  const ferry = new THREE.Mesh(M.ferry(), m), fish = M.fishing(), sail = M.sail(); g.add(ferry);
  const still = ([[fish, 33, -20, 2.5, 1], [fish, 24, -34, 0.5, 0.9], [sail, 41, -36, 2.9, 1.15], [sail, -34, -52, 0.3, 1.3], [fish, -44, -26, 0.4, 1]] as [THREE.BufferGeometry, number, number, number, number][]).map(([geo, x, z, turn, size]) => { const o = new THREE.Mesh(geo, m); o.position.set(x, 0, z); o.rotation.y = turn; o.scale.setScalar(size); g.add(o); return { o, x, z, turn }; });
  const tick = (t: number) => {
    // The plane climbs out over the towers, leaves, and comes round again about every 45 seconds.
    const go = (t * 9 + 96) % 410 - 190; jet.position.set(go, 52 + go * 0.02, -118 - go * 0.06); jet.rotation.set(-0.12, 0.06, 0.05);
    const a = 0.35 - t * 0.022, x = -22 + Math.cos(a) * 52, z = -52 + Math.sin(a) * 20;
    ferry.position.set(x, Math.sin(t * 0.8) * 0.07, z); ferry.rotation.set(Math.sin(t * 0.7) * 0.012, Math.atan2(Math.cos(a) * 20, Math.sin(a) * 52), 0);
    still.forEach(({ o, x, z, turn }, i) => { const s = t * 0.9 + i * 2.1; o.position.set(x + Math.sin(t * 0.09 + i) * 1.6, Math.sin(s) * 0.1, z + Math.cos(t * 0.07 + i) * 0.9); o.rotation.set(Math.sin(s * 0.8) * 0.05, turn + Math.sin(t * 0.11 + i) * 0.12, Math.cos(s) * 0.03); });
  };
  tick(0); return { group: g, tick };
}

function lights() {
  const pos: number[] = [], end: number[] = [], info: number[] = [], tint: number[] = [];
  const put = (p: number[], e: number[], i: number[], t: number[]) => { pos.push(...p); end.push(...e); info.push(...i); tint.push(...t); };
  // The necklace.
  let run = 0;
  coast.forEach(([x, z], i) => { if (!i) return; run += Math.hypot(x - coast[i - 1][0], z - coast[i - 1][1]); if (run < 4.6) return; run = 0; const [nx, nz] = inland[i]; put([x + nx * 1.75, 2.62, z + nz * 1.75], [0, 0, 0], [4.4, 0, 0, 0], [1, 0.74, 0.40]); });
  // Far away a car is only its lamps. Close up these shrink and the model takes over.
  for (const v of traffic) if (!v.way) put([0, 0, 0], [v.lane, 0, 0], [2.2, v.speed, v.at, 1], v.speed > 0 ? [1, 0.13, 0.05] : [1, 0.96, 0.88]);
  for (const b of blocks) if (b.kind === 3) put([b.x, b.y + b.h, b.z], [0, 0, 0], [1.5, 0, b.seed, 3], [1, 0.16, 0.1]);
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("aEnd", new THREE.Float32BufferAttribute(end, 3)); g.setAttribute("aLight", new THREE.Float32BufferAttribute(info, 4)); g.setAttribute("aTint", new THREE.Float32BufferAttribute(tint, 3));
  const p = new THREE.Points(g, mat(S.lights, { blending: THREE.AdditiveBlending, depthWrite: false, transparent: true }, { uCoast: { value: shoreline() } })); p.frustumCulled = false;
  return p;
}

export function makeSea(res: number) {
  const sea = new Reflector(new THREE.PlaneGeometry(560, 420), { textureWidth: res, textureHeight: Math.round(res * 0.62), clipBias: 0.002, shader: S.water as never, multisample: 0 });
  sea.rotation.x = -Math.PI / 2; sea.position.set(-90, 0, 30);
  const u = (sea.material as THREE.ShaderMaterial).uniforms;
  u.uTime = shared.uTime; u.uMap = shared.uMap;
  u.uTouch = { value: Array.from({ length: 10 }, () => new THREE.Vector3(0, 0, -99)) }; u.uGlow = { value: new THREE.Vector3(0, 0, 0) };
  // On a slow device the mirror is redrawn every second frame. The ripples hide it.
  const paint = sea.onBeforeRender, rest = { on: false }; let turn = 0;
  sea.onBeforeRender = function (...a) { if (rest.on && turn++ % 2) return; paint.apply(this, a); };
  return { sea, rest, touch: u.uTouch.value as THREE.Vector3[], glow: u.uGlow.value as THREE.Vector3 };
}

/** The name, standing in the bay on posts. Drawn from the same typeface as the page. */
export function makeSign() {
  const font = new Font(name as unknown as FontData), size = 8.4, g = new THREE.Group(), up = size / name.resolution;
  const face = mat(S.sign, { transparent: true }), rows: [string, number][] = [["1", 8.5], ["2", 1.9]];
  const canvas = document.createElement("canvas"); canvas.width = 1024; canvas.height = 512; const c = canvas.getContext("2d")!; c.fillStyle = "#000"; c.fillRect(0, 0, 1024, 512);
  for (const [key, y] of rows) {
    const t = new THREE.Mesh(new TextGeometry(key, { font, size, depth: 0.32, curveSegments: 6, bevelEnabled: false }), face); t.position.y = y; g.add(t);
  }
  const W = name.glyphs["2"].ha * up;
  // A soft copy of the letters behind them makes the glow, without blurring the whole screen each frame.
  const k = 1024 / (W + 16), draw = (key: "1" | "2", y: number) => {
    const p = new Path2D(), v = name.glyphs[key].o.split(" "); let i = 0; const X = () => (+v[i++] * up + 8) * k, Y = () => 512 - (+v[i++] * up + y + 5) * k;
    while (i < v.length) { const cmd = v[i++]; const x = X(), yy = Y(); if (cmd === "m") p.moveTo(x, yy); else if (cmd === "l") p.lineTo(x, yy); else if (cmd === "q") { const a = X(), b = Y(); p.quadraticCurveTo(a, b, x, yy); } else { const a = X(), b = Y(), d = X(), e = Y(); p.bezierCurveTo(a, b, d, e, x, yy); } }
    c.fill(p);
  };
  c.shadowColor = "#fff"; c.fillStyle = "#777";
  for (const blur of [70, 30, 14]) { c.shadowBlur = blur; draw("1", rows[0][1]); draw("2", rows[1][1]); }
  const tex = new THREE.CanvasTexture(canvas), H = 512 / k;
  const h = new THREE.Mesh(new THREE.PlaneGeometry(W + 16, H), mat(S.halo, { blending: THREE.AdditiveBlending, depthWrite: false, transparent: true }, { uTex: { value: tex } }));
  h.position.set(W / 2, H / 2 - 5, -0.4); g.add(h);
  const bar = mat({ vertexShader: "void main(){ gl_Position = projectionMatrix * modelViewMatrix * instanceMatrix * vec4(position, 1.0); }", fragmentShader: "uniform float uFade; void main(){ gl_FragColor = vec4(0.05, 0.06, 0.08, uFade); }" }, { transparent: true });
  const bars: number[][] = [[W / 2, 1.75, W + 1, 0.18], [W * 0.33, 8.4, W * 0.66, 0.18]]; for (let i = 0; i <= 6; i++) bars.push([(W * i) / 6, i < 5 ? 5.5 : 2, 0.16, i < 5 ? 13 : 6]);
  g.add(instanced(new THREE.BoxGeometry(1, 1, 0.16), bar, bars.length, (o, i) => { o.position.set(bars[i][0], bars[i][1], -0.7); o.scale.set(bars[i][2], bars[i][3], 1); }));
  g.userData.width = W;
  return g;
}

export function makeCity() {
  const g = new THREE.Group();
  const dome = new THREE.Mesh(new THREE.SphereGeometry(700, 32, 20), mat(S.sky, { side: THREE.BackSide, depthWrite: false })); dome.renderOrder = 9; /* after the city, so only the sky you can see is painted */ dome.frustumCulled = false;
  g.add(dome, land(), roads(), drive(), city(), ...vehicles(), posts(), lights());
  return g;
}

/** The worker's route, drawn on the streets and filled in as they travel. */
export function makeRoute() {
  const reach = { value: 0 }, show = { value: 0 }, legs = route.slice(1).map((p, i) => ({ a: route[i], b: p }));
  const geo = new THREE.PlaneGeometry(1, 1); geo.rotateX(-Math.PI / 2);
  const span = new Float32Array(legs.length * 2); let run = 0;
  legs.forEach(({ a, b }, i) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]); span[i * 2] = run / routeLength; run += l; span[i * 2 + 1] = run / routeLength; });
  geo.setAttribute("aSpan", new THREE.InstancedBufferAttribute(span, 2));
  const m = mat({
    vertexShader: `attribute vec2 aSpan; varying float vK; varying vec2 vUv; void main(){ vUv = uv; vK = mix(aSpan.x, aSpan.y, uv.x); gl_Position = projectionMatrix * viewMatrix * instanceMatrix * vec4(position, 1.0); }`,
    fragmentShader: `uniform float uReach, uShow, uTime; varying float vK; varying vec2 vUv; void main(){
      float ahead = step(uReach, vK), flow = smoothstep(0.35, 0.5, abs(fract(vK * 24.0 - uTime * 0.9) - 0.5));
      vec3 c = mix(vec3(1.0, 0.71, 0.36), mix(vec3(0.72, 0.42, 0.18), vec3(1.0, 0.80, 0.52), flow), ahead); if (vK > uShow * 1.02) discard;
      gl_FragColor = vec4(c, uShow); }`,
  }, { transparent: true, depthTest: false, depthWrite: false }, { uReach: reach, uShow: show });
  const mesh = instanced(geo, m, legs.length, (o, i) => { const { a, b } = legs[i], dx = b[0] - a[0], dz = b[1] - a[1]; o.position.set((a[0] + b[0]) / 2, 0.5, (a[1] + b[1]) / 2); o.rotation.y = Math.atan2(-dz, dx); o.scale.set(Math.hypot(dx, dz) + 0.7, 1, 0.7); });
  mesh.renderOrder = 5;
  return { mesh, reach, show, lean: { x: 0, z: 0 } };
}

/** Glow and film finish. Lamps and windows are drawn brighter than white, so only real light sources glow. */
export function makeFilm(gl: THREE.WebGLRenderer, scene: THREE.Scene, camera: THREE.Camera) {
  const out = new EffectComposer(gl, new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, samples: 4 })), glow = new UnrealBloomPass(new THREE.Vector2(4, 4), 0.34, 0.45, 0.98), last = new ShaderPass(S.film);
  last.uniforms.uTime = shared.uTime; last.uniforms.uMap = shared.uMap; last.uniforms.uMood = shared.uMood;
  out.addPass(new RenderPass(scene, camera)); out.addPass(glow); out.addPass(last);
  return { size: (w: number, h: number, sharp: number) => { out.setPixelRatio(sharp); out.setSize(w, h); glow.setSize(w * sharp * 0.5, h * sharp * 0.5); }, draw: () => out.render(), dispose: () => { glow.dispose(); last.dispose(); out.dispose(); } };
}

/** The towers that play the server and the database in a live request. */
export const server = new THREE.Vector3(-11.76, 44.6, -185.4), store = new THREE.Vector3(27.77, 41.4, -185.4);
export function makeSignal() {
  const n = 220, g = new THREE.BufferGeometry(), u = { uA: { value: new THREE.Vector3() }, uB: { value: new THREE.Vector3() }, uGo: { value: 2 } };
  g.setAttribute("position", new THREE.BufferAttribute(new Float32Array(n * 3), 3)); g.setAttribute("aBack", new THREE.BufferAttribute(Float32Array.from({ length: n }, (_, i) => i / n), 1));
  const o = new THREE.Points(g, mat(S.signal, { blending: THREE.AdditiveBlending, depthWrite: false, depthTest: false, transparent: true }, u)); o.frustumCulled = false; o.visible = false;
  return { o, ...u };
}
