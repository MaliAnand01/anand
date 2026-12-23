"use client";
import { useRef, useState } from "react";
import { live } from "@/lib/live";

type Answer = { database: boolean; ms: number; region: string };
/** Sends a real request and lets the city act it out: screen, server, database and back. */
export default function LiveRequest() {
  const [busy, setBusy] = useState(false), [said, setSaid] = useState(""), turn = useRef(0);
  const send = async () => {
    if (busy) return;
    const me = ++turn.current, start = performance.now(), call = live.call; setBusy(true); setSaid("On its way…");
    const back = new Promise<void>((done) => { call.done = done; }); call.answered = false; call.reached = true; call.start = true;
    let line: string, reached = true;
    try {
      const r = await fetch("/api/request", { cache: "no-store" }), a = (await r.json()) as Answer, all = Math.round(performance.now() - start);
      if (!r.ok) throw new Error();
      const where = a.region === "bom1" ? "a server in Mumbai" : "my server"; reached = a.database;
      line = a.database ? `Back in ${all} ms, by way of ${where} and my ShopEase database.` : `${where[0].toUpperCase()}${where.slice(1)} answered in ${all} ms, but the ShopEase database didn’t.`;
    } catch { reached = false; line = "That one got lost. Check your connection and try again."; }
    call.reached = reached; call.answered = true;
    // Wait for the light to come home, but never keep the answer from anyone who cannot see it.
    if (live.seen && live.flight < 0.2) await Promise.race([back, new Promise((r) => setTimeout(r, 3500))]);
    if (me === turn.current) { setSaid(line); setBusy(false); }
  };
  return <><button type="button" className="send" aria-disabled={busy} onClick={send}>Send a live request</button><p className="said" role="status">{said}</p></>;
}
