"use client";
import { useState } from "react";
const steps = ["New", "Talking", "Quoted", "Paid"], note = ["Came in from an Instagram ad", "WhatsApp reply sent", "GST invoice sent", "In the ledger, ready for Tally"], next = ["Reply", "Send invoice", "Mark paid"];
const start = [{ id: 1, who: "Meera’s Bakery", wants: "A new website", at: 0 }, { id: 2, who: "Sai Travels", wants: "Google Ads", at: 0 }, { id: 3, who: "Khan Interiors", wants: "Online shop", at: 1 }, { id: 4, who: "Studio Neem", wants: "Brand film", at: 2 }];
/** A small sample of how a lead moves through the CRM. Everything in it is made up. */
export default function Board() {
  const [cards, set] = useState(start), [last, setLast] = useState(0);
  const move = (id: number) => { setLast(id); set((c) => c.map((x) => (x.id === id ? { ...x, at: Math.min(3, x.at + 1) } : x))); };
  const done = cards.every((c) => c.at === 3);
  return (
    <div className="board" role="group" aria-label="Sample lead board, made-up data">
      <div className="board-top"><b>Leads</b><span>Sample data</span>{done && <button type="button" onClick={() => { setLast(0); set(start); }}>Start again</button>}</div>
      <div className="lanes">{steps.map((s, i) => (
        <section key={s}><h3>{s} <i>{cards.filter((c) => c.at === i).length}</i></h3>
          {cards.filter((c) => c.at === i).map((c) => <article key={c.id + s} className={c.id === last ? "moved" : ""}><b>{c.who}</b><span>{c.wants}</span><small>{note[i]}</small>{i < 3 && <button type="button" onClick={() => move(c.id)} aria-label={`${next[i]}: ${c.who}`}>{next[i]}</button>}</article>)}
        </section>
      ))}</div>
    </div>
  );
}
