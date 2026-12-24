"use client";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { live } from "@/lib/live";
import { makeBoats, makeCity, makeFilm, makeRoute, makeSea, makeSign, makeSignal, server, shared, store } from "./build";
import { along, mapAt, route } from "./plan";

const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
const [mx, mz] = mapAt;
/** The flight: over the bay, low along the lamps, then up above the streets. */
const path = {
  wide: { from: [V(44, 19, 66), V(50, 12, 34), V(63, 9, 4), V(92, 34, 4), V(mx, 93, mz + 29)], to: [V(0, 6.5, -60), V(34, 4, -44), V(52, 6, -62), V(104, 4, -42), V(mx, 0, mz)] },
  tall: { from: [V(40, 21, 84), V(50, 13, 40), V(63, 10, 6), V(92, 40, 6), V(mx - 1, 158, mz + 44)], to: [V(17, 8.5, -60), V(36, 4, -44), V(53, 6, -62), V(104, 4, -42), V(mx - 1, 0, mz)] },
};
const curves = { wide: [new THREE.CatmullRomCurve3(path.wide.from), new THREE.CatmullRomCurve3(path.wide.to)], tall: [new THREE.CatmullRomCurve3(path.tall.from), new THREE.CatmullRomCurve3(path.tall.to)] };
const ease = (a: number, b: number, x: number) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

function World({ onReady, on }: { onReady: () => void; on: boolean }) {
  const run = useRef(on); useEffect(() => { run.current = live.seen = on; return () => { live.seen = false; }; }, [on]);
  const { camera, gl, scene, size, viewport } = useThree(), pace = useRef({ sum: 0, n: 0 }), shown = useRef(live.flight), lit = useRef(-1), eye = useMemo(() => ({ p: V(0, 0, 0), t: V(0, 0, 0), q: V(0, 0, 0) }), []);
  const tall = size.width / size.height < 0.95, still = useMemo(() => matchMedia("(prefers-reduced-motion: reduce)").matches, []);
  const parts = useMemo(() => ({ city: makeCity(), boats: makeBoats(), sign: makeSign(), way: makeRoute(), signal: makeSignal(), water: makeSea(innerWidth < 700 ? 448 : 720) }), []);
  const { city, boats, sign, signal, way, water } = parts, trip = useRef({ leg: -1, go: 0, home: V(0, 0, 0) });
  const film = useMemo(() => makeFilm(gl, scene, camera), [gl, scene, camera]);
  // How finely the scene is drawn. It never goes below the screen's own CSS pixels, and only changes right before a frame is drawn.
  const level = useRef(0), drawn = useRef(""), sharp = () => (level.current < 2 ? viewport.dpr : Math.min(viewport.dpr, 1));
  useEffect(() => () => film.dispose(), [film]);
  const mouse = useRef({ x: 0, y: 0, sx: 0, sy: 0, last: 0, n: 0, hit: V(0, 0, 0) });

  useEffect(() => {
    let gone = false;
    // Prepare every material, for the bay and for the map, before anything is shown.
    sign.visible = way.mesh.visible = signal.o.visible = true; city.getObjectByName("town")!.visible = true;
    gl.compileAsync(scene, camera).then(() => { if (!gone) { lit.current = shared.uTime.value; onReady(); } });
    return () => { gone = true; };
  }, [gl, scene, camera, onReady, sign, signal, way]);
  useEffect(() => () => { for (const o of [city, boats.group, sign, signal.o, way.mesh, water.sea]) o.traverse((c) => { const m = c as THREE.Mesh; m.geometry?.dispose(); (m.material as THREE.Material)?.dispose?.(); }); water.sea.dispose(); }, [city, boats, sign, signal, way, water]);
  useEffect(() => {
    if (still) return;
    const ray = new THREE.Raycaster(), sea = new THREE.Plane(V(0, 1, 0), 0), at = new THREE.Vector2();
    const move = (e: PointerEvent) => {
      const m = mouse.current; m.x = (e.clientX / innerWidth) * 2 - 1; m.y = 1 - (e.clientY / innerHeight) * 2;
      if (live.flight > 0.6) return;
      ray.setFromCamera(at.set(m.x, m.y), camera);
      const t = shared.uTime.value;
      if (ray.ray.intersectPlane(sea, m.hit) && t - m.last > 0.14) { m.last = t; water.touch[m.n++ % 10].set(m.hit.x, m.hit.z, t); }
    };
    addEventListener("pointermove", move, { passive: true }); addEventListener("pointerdown", move, { passive: true });
    return () => { removeEventListener("pointermove", move); removeEventListener("pointerdown", move); };
  }, [camera, water, still]);

  const pin = (el: HTMLElement | null, x: number, z: number, show: boolean) => {
    if (!el) return;
    eye.q.set(x, 0.6, z).project(camera);
    el.style.transform = `translate3d(${((eye.q.x + 1) / 2) * size.width}px, ${((1 - eye.q.y) / 2) * size.height}px, 0)`; el.style.opacity = show ? "1" : "0";
  };

  /** The live request: sign, server, database, server, sign. It waits at the server until the real answer is in. */
  const send = (d: number, p: number) => {
    const c = live.call, t = trip.current, stops = c.reached ? [t.home, server, store, server, t.home] : [t.home, server, t.home]; live.seen = run.current;
    if (c.start) { c.start = false; t.leg = 0; t.go = 0; }
    if (t.leg >= 0) {
      t.home.set(sign.position.x + 17 * sign.scale.x, 13 * sign.scale.x, -4); t.go += still ? 9 : d / 0.5;
      if (t.go >= 1.12 && (t.leg > 0 || c.answered)) { t.leg++; t.go = 0; if (t.leg >= stops.length - 1) { t.leg = -1; c.done?.(); c.done = null; } }
    }
    const leg = t.leg, at = leg >= 0; signal.o.visible = at && p < 0.3 && !still; if (at) { signal.uA.value.copy(stops[leg]); signal.uB.value.copy(stops[leg + 1]); signal.uGo.value = t.go; }
    const near = (v: THREE.Vector4, on: boolean, b: THREE.Vector3) => { v.x = b.x; v.y = b.z; v.z += ((on ? 1 : 0) - v.z) * Math.min(1, d * (on ? 9 : 1.1)); };
    const a = at && (leg > 0 || t.go > 0.92), b = at && c.reached && (leg > 1 || (leg === 1 && t.go > 0.92)); near(shared.uServer.value, a, server); near(shared.uStore.value, b, store);
    for (const [el, v, n] of [[live.pins.server, server, shared.uServer.value.z], [live.pins.store, store, shared.uStore.value.z]] as const) if (el) { eye.q.copy(v).setY(v.y + 3).project(camera); el.style.transform = `translate3d(${((eye.q.x + 1) / 2) * size.width}px, ${((1 - eye.q.y) / 2) * size.height}px, 0)`; el.style.opacity = p < 0.12 ? String(Math.min(1, n * 1.6)) : "0"; }
  };

  useFrame((_, dt) => {
    const d = Math.min(dt, 0.05), m = mouse.current, cam = camera as THREE.PerspectiveCamera;
    // On a slow device (two frames in three late), first rest the mirror, then draw fewer pixels.
    const c = pace.current; if (lit.current >= 0 && shared.uTime.value - lit.current > 2) { if (dt > 0.024) c.sum++; if (++c.n === 90) { if (c.sum > 60 && level.current < 2) { level.current++; water.rest.on = true; } c.sum = c.n = 0; } }
    if (still) shared.uTime.value = 6; else shared.uTime.value += d;
    const t = shared.uTime.value, since = lit.current < 0 ? -1 : still ? 9 : t - lit.current;
    shown.current = still ? live.flight : shown.current + (live.flight - shown.current) * Math.min(1, d * 7);
    const p = shown.current, map = ease(0.62, 0.96, p), over = 1 - ease(0.05, 0.5, p);
    shared.uMap.value = map; shared.uMood.value += (live.mood - shared.uMood.value) * (still ? 1 : Math.min(1, d * 8)); shared.uFade.value = 1 - ease(0.1, 0.26, p); boats.group.visible = p < 0.8; city.getObjectByName("town")!.visible = p > 0.42; boats.tick(t); sign.visible = p < 0.27; water.sea.visible = p < 0.9;
    shared.uOn.value = 0.6 + 0.4 * THREE.MathUtils.smoothstep(since, 0.2, 1.4);
    m.sx += (m.x - m.sx) * d * 3; m.sy += (m.y - m.sy) * d * 3;
    water.glow.x += (m.hit.x - water.glow.x) * d * 7; water.glow.y += (m.hit.z - water.glow.y) * d * 7; water.glow.z = Math.min(1, water.glow.z + (m.n ? d : 0));
    const [from, to] = curves[tall ? "tall" : "wide"], [wx, wz] = along(live.trip.done), pull = live.trip.shown ? map * 0.16 : 0;
    from.getPoint(p, eye.p); to.getPoint(p, eye.t);
    way.lean.x += ((wx - mx) * pull - way.lean.x) * d * 2; way.lean.z += ((wz - mz) * pull - way.lean.z) * d * 2;
    const s = still || since < 0 ? 0 : since, sway = Math.sin(s * 0.36) * over, push = tall ? 0 : ease(0, 6, s) * over; // starts exactly where the still picture is, then moves in
    cam.position.set(eye.p.x - push * 3 + sway * (tall ? 3 : 6) + m.sx * (4.5 * over + 2.4 * map) + way.lean.x, eye.p.y + m.sy * 2 * over + Math.sin(s * 0.23) * 1.4 * over - push * 3, eye.p.z - push * 8 - m.sy * 2 * map + way.lean.z);
    cam.lookAt(eye.t.x + m.sx * 1.5 * over + way.lean.x, eye.t.y, eye.t.z + way.lean.z);
    const w = size.width, h = size.height;
    cam.setViewOffset(w, h, 0, 0, w, h);
    shared.uScale.value = h * sharp() * 0.5 * cam.projectionMatrix.elements[5];
    sign.scale.setScalar(tall ? 0.63 : 1); sign.position.set(tall ? 15.4 : -12, 0, 0); sign.rotation.y = tall ? 0.18 : 0.26;
    way.reach.value = live.trip.done; way.show.value += ((live.trip.shown ? 1 : 0) - way.show.value) * Math.min(1, d * 4); way.mesh.visible = map > 0.2;
    cam.updateMatrixWorld();
    const end = route[route.length - 1];
    pin(live.pins.home, end[0], end[1], map > 0.9 && live.trip.shown); pin(live.pins.worker, wx, wz, map > 0.9 && live.trip.shown);
    send(d, p); const now = `${w} ${h} ${sharp()}`; if (now !== drawn.current) { drawn.current = now; film.size(w, h, sharp()); } film.draw();
  }, 1);
  return <><primitive object={city} /><primitive object={boats.group} /><primitive object={sign} /><primitive object={signal.o} /><primitive object={way.mesh} /><primitive object={water.sea} /></>;
}

export default function Stage({ onReady, onFail, run }: { onReady: () => void; onFail: () => void; run: boolean }) {
  return (
    <Canvas flat linear frameloop={run ? "always" : "never"} dpr={[1, 1.4]} gl={{ antialias: false, powerPreference: "high-performance" }} camera={{ fov: 40, near: 0.5, far: 1500 }}
      onCreated={({ gl }) => gl.domElement.addEventListener("webglcontextlost", (e) => { e.preventDefault(); onFail(); })}>
      <World onReady={onReady} on={run} />
    </Canvas>
  );
}
