"use client";
import { Out } from "./Out";
import Image from "next/image";
import { useCallback, useEffect, useRef, useState, type MouseEvent } from "react";
import { more } from "@/lib/content";
import { Logos } from "./Logo";
import { Bar } from "./Window";

/** Every other project at once, as small windows. Open one to see it large. Without JavaScript each links to its live site. */
export default function Showcase() {
  const [at, setAt] = useState(-1), box = useRef<HTMLDialogElement>(null), last = useRef(0), m = more[at];
  const open = useCallback((i: number) => { setAt(i); if (!box.current?.open) box.current?.showModal(); }, []);
  // "Go to Pawly" in the skills window lands here, on the open project.
  useEffect(() => {
    const go = () => { const i = more.findIndex((x) => `#${x.id}` === location.hash); if (i >= 0) open(i); };
    go(); addEventListener("hashchange", go); return () => removeEventListener("hashchange", go);
  }, [open]);
  if (at >= 0) last.current = at;
  const closed = () => { if (more.some((x) => `#${x.id}` === location.hash)) history.replaceState(null, "", location.pathname); setAt(-1); document.getElementById(more[last.current].id)?.querySelector("a")?.focus({ preventScroll: true }); };
  const pick = (e: MouseEvent, i: number) => { if (e.metaKey || e.ctrlKey || e.shiftKey) return; e.preventDefault(); open(i); };
  const move = (d: number) => setAt((i) => (i + d + more.length) % more.length);
  return (
    <>
      <ul className="shelf">{more.map((x, i) => (
        <li key={x.id} id={x.id}>
          <div className="glass thumb"><Bar /><Image src={x.image} alt="" sizes="(min-width: 900px) 19vw, 46vw" /></div>
          <h3><a href={x.url} target="_blank" rel="noopener" aria-haspopup="dialog" onClick={(e) => pick(e, i)}>{x.name}</a></h3><p>{x.kind}</p>
        </li>
      ))}</ul>
      <dialog className="look" ref={box} aria-labelledby="look" onClose={closed} onClick={(e) => { if (e.target === e.currentTarget) box.current?.close(); }} onKeyDown={(e) => { if (e.key === "ArrowRight") move(1); if (e.key === "ArrowLeft") move(-1); }}>
        {m && <div className="look-in">
          <div className="look-top"><span className="address">{new URL(m.url).hostname.replace("www.", "")}</span><button type="button" onClick={() => box.current?.close()}>Close</button></div>
          <Image key={m.id} src={m.image} alt={`${m.name} home screen`} sizes="(min-width: 900px) 700px, 94vw" />
          <div className="look-text"><div aria-live="polite"><h3 id="look">{m.name}</h3><p className="kind">{m.kind}</p><p>{m.text}</p></div><Logos ids={m.uses} />
            <p className="look-links"><Out className="button" href={m.url}>Visit {m.name}</Out>{m.code && <Out href={m.code}>See the code</Out>}</p>
            <p className="turn"><button type="button" onClick={() => move(-1)}>Previous</button><button type="button" onClick={() => move(1)}>Next</button></p></div>
        </div>}
      </dialog>
    </>
  );
}
