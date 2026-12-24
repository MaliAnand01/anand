"use client";
import dynamic from "next/dynamic";
import { useCallback, useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { live } from "@/lib/live";
import FlatMap from "./FlatMap";
const Stage = dynamic(() => import("@/scene/Stage"), { ssr: false });

/** The view behind the first screen, the flight and the booking. It stays put while the page scrolls over it. */
export default function City() {
  const [mode, setMode] = useState<"wait" | "3d" | "flat">("wait"), [lit, setLit] = useState(false), [on, setOn] = useState(true), box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const c = document.createElement("canvas"), gl = c.getContext("webgl2"), save = (navigator as { connection?: { saveData?: boolean } }).connection?.saveData;
    gl?.getExtension("WEBGL_lose_context")?.loseContext();
    const three = gl && !save; setMode(three ? "3d" : "flat");
    // Draw the skills window once over the still picture, nearly invisible, so its first real appearance is smooth.
    // It is only moved with a transform, so the layout never changes, and it goes back at the first sign of a visitor.
    const root = document.documentElement, desk = document.querySelector<HTMLElement>(".desk"), signs = ["scroll", "keydown", "pointerdown"];
    const cool = () => { delete root.dataset.warm; signs.forEach((e) => removeEventListener(e, cool)); };
    if (three && desk && scrollY < 10 && !location.hash) { desk.style.setProperty("--lift", `${100 - desk.getBoundingClientRect().top}px`); root.dataset.warm = "1"; signs.forEach((e) => addEventListener(e, cool, { passive: true })); }
    gsap.registerPlugin(ScrollTrigger);
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const st = ScrollTrigger.create({ trigger: ".city", start: "top top", endTrigger: "#stack", end: "top top", onUpdate: (s) => { live.flight = still ? Math.round(s.progress) : s.progress; }, onRefresh: (s) => { live.flight = still ? Math.round(s.progress) : s.progress; } });
    const melt = ScrollTrigger.create({ trigger: "#atmos", start: "top 115%", end: "top 62%", onUpdate: (s) => { live.mood = s.progress; }, onRefresh: (s) => { live.mood = s.progress; } });
    const shade = ScrollTrigger.create({ trigger: ".flight p", start: "top 88%", end: "top 10%", toggleClass: { targets: ".shade", className: "on" } });
    const leave = still ? [] : [
      gsap.to(".intro", { opacity: 0, ease: "none", scrollTrigger: { trigger: ".hero", start: "18% top", end: "52% top", scrub: true } }),
      gsap.fromTo(".flight p", { opacity: 0, y: 60 }, { opacity: 1, y: 0, ease: "power1.out", scrollTrigger: { trigger: ".flight p", start: "top 96%", end: "top 62%", scrub: true } }),
      gsap.fromTo(".flight p", { opacity: 1 }, { opacity: 0, ease: "none", immediateRender: false, scrollTrigger: { trigger: ".flight p", start: "top 26%", end: "top 6%", scrub: true } }),
    ];
    const io = new IntersectionObserver(([e]) => setOn(e.isIntersecting)); io.observe(box.current!);
    return () => { cool(); st.kill(); shade.kill(); melt.kill(); leave.forEach((t) => { t.scrollTrigger?.kill(); t.kill(); }); io.disconnect(); };
  }, []);
  const ready = useCallback(() => { setLit(true); delete document.documentElement.dataset.warm; document.documentElement.dataset.lit = "1"; }, []);
  const fail = useCallback(() => { setMode("flat"); setLit(false); delete document.documentElement.dataset.warm; delete document.documentElement.dataset.lit; }, []);
  return (
    <div className="city" ref={box} aria-hidden="true">
      <div className="poster" />
      {mode === "flat" && <FlatMap />}
      {mode === "3d" && <div className={lit ? "canvas lit" : "canvas"}><Stage onReady={ready} onFail={fail} run={on} /><b className="tower" ref={(e) => { live.pins.server = e; }}>Server</b><b className="tower" ref={(e) => { live.pins.store = e; }}>Database</b></div>}
      <div className="shade" />
    </div>
  );
}
