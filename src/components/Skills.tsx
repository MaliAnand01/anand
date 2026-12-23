"use client";
import Image from "next/image";
import { useRef, useState } from "react";
import { apps, tech, work, type Tech } from "@/lib/content";
import Logo from "./Logo";
import { Bar } from "./Window";

/** An app launcher of everything I use. Open one and a window shows the projects made with it. */
export default function Skills() {
  const [pick, setPick] = useState<Tech>("spring"), [show, setShow] = useState<string>(), grid = useRef<HTMLUListElement>(null), wait = useRef(0);
  const hits = work.filter((w) => w.uses.includes(pick)), now = hits.find((h) => h.id === show) ?? hits[0];
  // Icons swell towards the pointer, like a dock.
  const swell = (x?: number, y?: number) => { cancelAnimationFrame(wait.current); wait.current = requestAnimationFrame(() => { const at = [...grid.current!.querySelectorAll<HTMLElement>("i")].map((i) => { const b = i.parentElement!.getBoundingClientRect(); return [i, b.left + b.width / 2, b.top + b.height * 0.4] as const; }); for (const [i, cx, cy] of at) { const d = x === undefined ? 1 : Math.min(1, Math.hypot(cx - x, cy - y!) / 150); i.style.transform = `scale(${1 + 0.26 * (1 - d) ** 1.4})`; } }); };
  return (
    <div className="desk">
      <ul className="apps glass" ref={grid} onPointerMove={(e) => { if (e.pointerType === "mouse" && !matchMedia("(prefers-reduced-motion: reduce)").matches) swell(e.clientX, e.clientY); }} onPointerLeave={() => swell()}>
        {(Object.keys(apps) as Tech[]).map((t) => (
          <li key={t}><button type="button" data-tech={t} aria-pressed={t === pick} onClick={() => { setPick(t); setShow(undefined); }}>
            <Logo id={t} /><span>{tech[t]}</span>
          </button></li>
        ))}
      </ul>
      <div className="found glass">
        <Bar><p aria-live="polite"><b>{tech[pick]}</b> is in {hits.length === 1 ? "one project" : `${hits.length} projects`}<span className="sr">: {hits.map((h) => h.name).join(", ")}</span></p></Bar>
        <div className="finder">
          <ul>{hits.map((h) => <li key={h.id}><button type="button" aria-pressed={h === now} onClick={() => setShow(h.id)}>{h.name}</button></li>)}</ul>
          <div className="preview"><div><Image key={now.id} loading="eager" src={now.image} alt="" sizes="(min-width: 900px) 40vw, 1px" /></div><a className="button" href={`#${now.id}`}>Go to {now.name}</a></div>
        </div>
      </div>
    </div>
  );
}
