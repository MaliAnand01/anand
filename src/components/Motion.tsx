"use client";
import { useEffect } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
/** Browsers without scroll timelines in CSS get the same home page scrolling from here. */
export default function Motion() {
  useEffect(() => {
    if (CSS.supports("animation-timeline: view()") || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    gsap.registerPlugin(ScrollTrigger);
    const c = gsap.context(() => { for (const s of gsap.utils.toArray<HTMLElement>(".page")) for (const i of s.querySelectorAll<HTMLElement>(".pane > div")) gsap.to(i, { y: () => i.parentElement!.clientHeight - i.offsetHeight, ease: "none", scrollTrigger: { trigger: s, start: "top top", end: "bottom bottom", scrub: true, invalidateOnRefresh: true } }); });
    return () => c.revert();
  }, []);
  return null;
}
