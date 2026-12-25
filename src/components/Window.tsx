import Image, { type StaticImageData } from "next/image";
import type { CSSProperties, ReactNode } from "react";
export const Bar = ({ children }: { children?: ReactNode }) => <div className="bar-top"><span className="dots" aria-hidden="true"><i /><i /><i /></span>{children}</div>;

/** A project's home page in a window. The window stays put and the page inside moves as you scroll, a little slower than you do. */
const ratio = (all: StaticImageData[]) => all.reduce((h, i) => h + i.height / i.width, 0);
export function HomePage({ wide, tall, name, site }: { wide: StaticImageData[]; tall: StaticImageData[]; name: string; site: string }) {
  return (
    <div className="page" style={{ "--wide": ratio(wide), "--tall": ratio(tall) } as CSSProperties}>
      <div className="hold"><div className="glass window"><Bar><span className="address">{site}</span></Bar><div className="pane">
        <div className="wide">{wide.map((s, i) => <Image key={i} src={s} alt={i ? "" : `The ${name} home page, top to bottom`} sizes="(min-width: 900px) 80vw, (max-height: 520px) and (orientation: landscape) 60vw, 1px" />)}</div>
        <div className="tall">{tall.map((s, i) => <Image key={i} src={s} alt={i ? "" : `The ${name} home page on a phone, top to bottom`} sizes="(min-width: 900px) 1px, (max-height: 520px) and (orientation: landscape) 1px, 92vw" />)}</div>
      </div></div></div>
    </div>
  );
}
