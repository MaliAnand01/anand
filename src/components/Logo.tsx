import { apps, tech, type Tech } from "@/lib/content";
/** A tool's logo on an app icon, so every logo stays readable on any background. */
export default function Logo({ id }: { id: Tech }) {
  // eslint-disable-next-line @next/next/no-img-element -- small SVGs, nothing to resize
  return <i className="app-icon" style={{ background: apps[id] }}><img src={`/logos/${id}.svg`} alt="" width={48} height={48} data-logo={id} /></i>;
}
export function Logos({ ids }: { ids: Tech[] }) { return <ul className="logos" aria-label="Made with">{ids.map((t) => <li key={t}><Logo id={t} />{tech[t]}</li>)}</ul>; }
