/** The booking demo as one state machine. Every person, price and code in it is made up. */
export const jobs = [
  { id: "clean", name: "Home cleaning", rate: 180 },
  { id: "plumb", name: "Plumbing", rate: 250 },
  { id: "wire", name: "Electrical work", rate: 250 },
  { id: "move", name: "Help with moving", rate: 200 },
];
export type Phase = "choose" | "finding" | "coming" | "door" | "working" | "leaving" | "paid";
export type Booking = { phase: Phase; job: string; hours: number; wallet: number; codes: [string, string]; entry: string; wrong: boolean; round: number };
export type Act = { type: "job"; id: string } | { type: "hours"; to: number } | { type: "book" } | { type: "cancel" } | { type: "tick"; from: Phase } | { type: "key"; value: string } | { type: "check" } | { type: "again" } | { type: "topup" };
export const start: Booking = { phase: "choose", job: "clean", hours: 2, wallet: 2000, codes: ["4827", "6150"], entry: "", wrong: false, round: 0 };
const pairs: [string, string][] = [["4827", "6150"], ["3096", "7741"], ["5218", "2963"]];
export const priceOf = (b: Booking) => jobs.find((j) => j.id === b.job)!.rate * b.hours;
/** What happens by itself, and after which phase. */
const onward: Partial<Record<Phase, Phase>> = { finding: "coming", coming: "door", working: "leaving" };

export function step(b: Booking, a: Act): Booking {
  switch (a.type) {
    case "job": return b.phase === "choose" ? { ...b, job: a.id } : b;
    case "hours": return b.phase === "choose" ? { ...b, hours: Math.min(4, Math.max(1, a.to)) } : b;
    case "book": return b.phase === "choose" && priceOf(b) <= b.wallet ? { ...b, phase: "finding" } : b;
    case "cancel": return b.phase === "finding" || b.phase === "coming" ? { ...b, phase: "choose" } : b;
    case "tick": { const to = onward[b.phase]; return a.from === b.phase && to ? { ...b, phase: to, entry: "", wrong: false } : b; }
    case "key": return { ...b, entry: a.value.replace(/\D/g, "").slice(0, 4), wrong: false };
    case "check": {
      if (b.phase !== "door" && b.phase !== "leaving") return b;
      if (b.entry !== b.codes[b.phase === "door" ? 0 : 1]) return { ...b, wrong: true };
      return b.phase === "door" ? { ...b, phase: "working", entry: "", wrong: false } : { ...b, phase: "paid", wallet: b.wallet - priceOf(b), entry: "", wrong: false };
    }
    case "again": return { ...start, wallet: b.wallet, round: b.round + 1, codes: pairs[(b.round + 1) % pairs.length] };
    case "topup": return { ...b, wallet: b.wallet + 2000 };
  }
}
