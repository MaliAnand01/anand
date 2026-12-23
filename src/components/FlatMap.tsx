"use client";
import { useEffect, useRef } from "react";
import { along, mapAt, route, streets } from "@/scene/plan";
import { live } from "@/lib/live";
/** The same streets as a plain drawing, for browsers without 3D. */
export default function FlatMap({ plain = false }: { plain?: boolean }) {
  const dot = useRef<SVGCircleElement>(null), box = useRef<SVGSVGElement>(null), way = useRef<SVGPathElement>(null);
  useEffect(() => { const id = setInterval(() => { if (!plain) box.current!.style.opacity = String(Math.max(0, Math.min(1, (live.flight - 0.55) / 0.3))); const [x, z] = along(live.trip.done); dot.current?.setAttribute("transform", `translate(${x} ${z})`); if (way.current) way.current.style.opacity = dot.current!.style.opacity = live.trip.shown ? "1" : "0"; }, 60); return () => clearInterval(id); }, [plain]);
  const d = (m: boolean) => streets.filter((s) => s.main === m && Math.abs(s.a[0] - mapAt[0]) < 90 && Math.abs(s.a[1] - mapAt[1]) < 60).map((s) => `M${s.a.map((v) => v.toFixed(1))}L${s.b.map((v) => v.toFixed(1))}`).join("");
  const end = route[route.length - 1];
  return <svg ref={box} className="flat" viewBox={`${mapAt[0] - 40} ${mapAt[1] - 32} 100 64`} preserveAspectRatio="xMidYMid slice" aria-hidden="true"><path d={d(false)} stroke="#2a3f4d" strokeWidth="1.1" /><path d={d(true)} stroke="#50656f" strokeWidth="1.8" /><path ref={way} d={"M" + route.map((p) => p.join(" ")).join("L")} stroke="#ffb45c" strokeWidth="1" fill="none" strokeLinejoin="round" /><circle cx={end[0]} cy={end[1]} r="1.6" fill="#f3ead9" /><circle ref={dot} r="1.6" fill="#ffb45c" /></svg>;
}
