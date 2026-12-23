"use client";
import Image from "next/image";
import { useState } from "react";
import type { Part } from "@/lib/content";
import { Bar } from "./Window";
/** A project's main features. Beside a picture on a wide screen, a row to swipe on a phone. */
export default function Features({ name, parts }: { name: string; parts: Part[] }) {
  const [on, setOn] = useState(0);
  return (
    <div className="glass feats"><Bar><span className="address">What {name} does</span></Bar>
      <ul>{parts.map((p, i) => (
        <li key={p.title} className={i === on ? "on" : ""}>
          <h3><button type="button" aria-expanded={i === on} onClick={() => setOn(i)}>{p.title}</button></h3><p>{p.text}</p>
          <figure><Image className="wide" src={p.shot!.wide} alt={p.shot!.alt} sizes="(min-width: 900px) 58vw, 1px" /><Image className="tall" src={p.shot!.tall} alt={p.shot!.alt} sizes="(min-width: 900px) 1px, 80vw" /></figure>
        </li>
      ))}</ul>
    </div>
  );
}
