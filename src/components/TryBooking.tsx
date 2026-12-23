"use client";
import dynamic from "next/dynamic";
import { useRef, useState } from "react";
import { live } from "@/lib/live";
const Booking = dynamic(() => import("./Booking"), { ssr: false }), FlatMap = dynamic(() => import("./FlatMap"), { ssr: false });
/** A booking you can play through, with made-up data. It only loads when someone asks for it. */
export default function TryBooking() {
  const box = useRef<HTMLDialogElement>(null), [open, setOpen] = useState(false);
  return (
    <>
      <button type="button" className="button second" onClick={() => { setOpen(true); box.current!.showModal(); }}>Try a sample booking</button>
      <dialog ref={box} aria-label="Sample KaamMilega booking" onClose={() => { setOpen(false); live.trip.shown = false; live.trip.done = 0; }} onClick={(e) => { if (e.target === box.current) box.current.close(); }}>
        {open && <div className="try"><FlatMap plain /><button type="button" className="shut" onClick={() => box.current!.close()}>Close</button><Booking /></div>}
      </dialog>
    </>
  );
}
