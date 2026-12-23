"use client";
import { useEffect, useReducer, useRef, useState } from "react";
import { jobs, priceOf, start, step, type Phase } from "@/lib/booking";
import { live } from "@/lib/live";

const rupees = (n: number) => `₹${Math.round(n).toLocaleString("en-IN")}`;
const stages = ["Booked", "On the way", "Started", "Finished", "Paid"];
const reached: Record<Phase, number> = { choose: 0, finding: 1, coming: 2, door: 2, working: 3, leaving: 3, paid: 5 };
const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Counts from the old value to the new one, so money and time are seen to move. */
function Count({ to, show, ms = 900 }: { to: number; show: (n: number) => string; ms?: number }) {
  const [now, set] = useState(to), from = useRef(to);
  useEffect(() => {
    const a = from.current; from.current = to; if (a === to) return; if (calm()) { set(to); return; }
    let id = 0; const t0 = performance.now(), f = (t: number) => { const k = Math.min(1, (t - t0) / ms); set(a + (to - a) * (1 - (1 - k) ** 3)); if (k < 1) id = requestAnimationFrame(f); };
    id = requestAnimationFrame(f); return () => cancelAnimationFrame(id);
  }, [to, ms]);
  return <>{show(now)}</>;
}

export default function Booking() {
  const [b, go] = useReducer(step, start), [k, setK] = useState(0), title = useRef<HTMLHeadingElement>(null), moved = useRef(false);
  const job = jobs.find((j) => j.id === b.job)!, price = priceOf(b), short = price > b.wallet;

  // The parts that run by themselves. Hours pass in seconds.
  useEffect(() => {
    const ms = b.phase === "finding" ? 1800 : b.phase === "coming" ? 13000 : b.phase === "working" ? 5200 : 0;
    live.trip.shown = b.phase !== "choose"; setK(0);
    if (b.phase === "choose" || b.phase === "finding") live.trip.done = 0; else if (b.phase !== "coming") live.trip.done = 1;
    if (!ms) return;
    let id = 0, last = performance.now(), run = 0;
    const f = (t: number) => { run += Math.min(100, t - last); last = t; const v = Math.min(1, run / ms); setK(Math.floor(v * 120) / 120); if (b.phase === "coming") live.trip.done = v; if (v < 1) id = requestAnimationFrame(f); else go({ type: "tick", from: b.phase }); };
    id = requestAnimationFrame(f); return () => cancelAnimationFrame(id);
  }, [b.phase]);

  // After someone presses a button that replaces the view, keep keyboard and screen readers in the panel.
  useEffect(() => { if (moved.current) { moved.current = false; title.current?.focus({ preventScroll: true }); } }, [b.phase]);
  const act = (a: Parameters<typeof go>[0]) => {
    moved.current = true; go(a);
    // On phones the panel is taller than the space under the map. Bring the map back so the trip can be watched.
    if (a.type === "book" && innerWidth < 900) document.querySelector("dialog[open]")?.scrollTo({ top: 0, behavior: calm() ? "auto" : "smooth" });
  };

  const mins = Math.max(1, Math.ceil(9 * (1 - k))), left = Math.round(b.hours * 60 * (1 - k)), at = reached[b.phase], ask = b.phase === "door" || b.phase === "leaving";
  const heading = { choose: "What do you need help with?", finding: "Finding someone nearby", coming: `Ravi is ${mins} min away`, door: "Ravi is at the door", working: `${job.name} in progress`, leaving: "The work is done", paid: `Paid ${rupees(price)}` }[b.phase];

  return (
    <section className="app" data-phase={b.phase} aria-label="Booking demo">
      <div className="app-top"><span>Demo, made-up data</span><span className="purse">Wallet <b><Count to={b.wallet} show={rupees} /></b></span></div>
      <ol className="track" aria-label="Progress">{stages.map((s, i) => <li key={s} className={i < at ? "done" : ""} aria-current={i === at - 1 ? "step" : undefined}><i />{s}</li>)}</ol>
      <div className="view" key={b.phase + b.round}>
        <h3 ref={title} tabIndex={-1}>{heading}</h3>
        {b.phase === "choose" && (
          <form onSubmit={(e) => { e.preventDefault(); act({ type: "book" }); }}>
            <fieldset className="jobs"><legend className="sr">Kind of work</legend>{jobs.map((j) => (
              <label key={j.id} className={j.id === b.job ? "on" : ""}><input type="radio" name="job" checked={j.id === b.job} onChange={() => go({ type: "job", id: j.id })} /><span>{j.name}</span><small>{rupees(j.rate)} an hour</small></label>))}</fieldset>
            <div className="hours"><span id="hrs">For how long?</span>
              <div role="group" aria-labelledby="hrs"><button type="button" aria-label="One hour less" disabled={b.hours === 1} onClick={() => go({ type: "hours", to: b.hours - 1 })}>−</button><output aria-live="polite">{b.hours} {b.hours === 1 ? "hour" : "hours"}</output><button type="button" aria-label="One hour more" disabled={b.hours === 4} onClick={() => go({ type: "hours", to: b.hours + 1 })}>+</button></div></div>
            {short ? <><p className="note">There isn’t enough in the wallet for this booking.</p><button className="main" type="button" onClick={() => go({ type: "topup" })}>Add {rupees(2000)} of demo money</button></>
              : <button className="main" type="submit">Book for <Count to={price} show={rupees} ms={350} /></button>}
          </form>
        )}
        {b.phase === "finding" && <><p>Sending an alert to people close to you.</p><Bar k={k} /><button className="quiet" onClick={() => act({ type: "cancel" })}>Cancel booking</button></>}
        {b.phase === "coming" && <><p>Follow the route on the map.</p><Bar k={k} /><p className="card"><b>Start code {b.codes[0]}</b> You’ll need this when Ravi arrives.</p><button className="quiet" onClick={() => act({ type: "cancel" })}>Cancel booking</button></>}
        {ask && (
          <form onSubmit={(e) => { e.preventDefault(); act({ type: "check" }); }}>
            <p>{b.phase === "door" ? <>Type the start code <b>{b.codes[0]}</b> to begin the job.</> : <>Type the end code <b>{b.codes[1]}</b> to finish and pay.</>}</p>
            <label className="code"><span className="sr">{b.phase === "door" ? "Start code" : "End code"}</span>
              <input inputMode="numeric" autoComplete="off" value={b.entry} aria-invalid={b.wrong} aria-describedby="code-help" onChange={(e) => go({ type: "key", value: e.target.value })} />
              {[0, 1, 2, 3].map((i) => <i key={i} aria-hidden="true" className={i === b.entry.length ? "next" : b.entry[i] ? "full" : ""}>{b.entry[i]}</i>)}</label>
            <p id="code-help" className="note" role="alert">{b.wrong ? `That code doesn’t match. Try ${b.codes[b.phase === "door" ? 0 : 1]}.` : ""}</p>
            <button className="main" type="submit">{b.phase === "door" ? "Start the job" : `Finish and pay ${rupees(price)}`}</button>
          </form>
        )}
        {b.phase === "working" && <><p className="clock">{Math.floor(left / 60)}:{String(left % 60).padStart(2, "0")}</p><p>left of {b.hours} {b.hours === 1 ? "hour" : "hours"}. Time is sped up here.</p><Bar k={k} /></>}
        {b.phase === "paid" && <><dl className="bill"><div><dt>{job.name}, {b.hours} {b.hours === 1 ? "hour" : "hours"}</dt><dd>{rupees(price)}</dd></div><div><dt>Paid from</dt><dd>Wallet</dd></div><div><dt>Left in the wallet</dt><dd>{rupees(b.wallet)}</dd></div></dl><button className="main" onClick={() => act({ type: "again" })}>Book someone else</button></>}
      </div>
      <p className="sr" role="status">{b.phase === "choose" ? "" : b.phase === "coming" ? "Ravi is on the way" : heading}</p>
    </section>
  );
}
const Bar = ({ k }: { k: number }) => <div className="bar" aria-hidden="true"><i style={{ transform: `scaleX(${k})` }} /></div>;
