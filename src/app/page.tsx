import Image from "next/image";
import { Out } from "@/components/Out";
import Board from "@/components/Board";
import City from "@/components/City";
import { Logos } from "@/components/Logo";
import LiveRequest from "@/components/LiveRequest";
import Motion from "@/components/Motion";
import Features from "@/components/Features";
import Showcase from "@/components/Showcase";
import Skills from "@/components/Skills";
import TryBooking from "@/components/TryBooking";
import { Bar, HomePage } from "@/components/Window";
import { leads, more, path, person } from "@/lib/content";

export default function Page() {
  return (
    <>
      <a className="skip" href="#work">Skip to the work</a>
      <link rel="preload" as="image" href="/bay-long.webp" media="(min-aspect-ratio: 18/10)" /><link rel="preload" as="image" href="/bay-wide.webp" media="(min-aspect-ratio: 95/100) and (max-aspect-ratio: 17999/10000)" /><link rel="preload" as="image" href="/bay-mid.webp" media="(min-aspect-ratio: 47/100) and (max-aspect-ratio: 9499/10000)" /><link rel="preload" as="image" href="/bay-tall.webp" media="(max-aspect-ratio: 4699/10000)" />
      <header><div className="glass"><a className="name" href="#top">Anand Sundesha</a><nav aria-label="Main"><a href="#stack">Skills</a><a href="#work">Work</a><a href="#about">About</a><a href="#contact">Contact</a></nav></div></header>
      <main id="top">
        <div className="world">
          <City />
          <div className="over">
            <section className="hero">
              <h1>Anand<br />Sundesha</h1>
              <div className="intro"><p>I’m a full stack developer in Mumbai. I build web apps, from the database to the screen you tap.</p><p className="open">{person.open}</p><div className="do"><a className="button" href="#work">See my work</a><LiveRequest /></div></div>
            </section>
            <section className="flight"><p>Look how many lights are still on. Somebody up there is fixing one last bug. Here’s what I use to fix mine.</p></section>
            <section className="stack" id="stack" aria-labelledby="st"><h2 id="st">What I build with</h2><p className="hint">Open one to see where I used it.</p><Skills /></section>
          </div>
        </div>
        <div id="work">
          {leads.map((l) => (
            <section className={`show ${l.id}`} id={l.id} key={l.id} aria-labelledby={`h-${l.id}`}>
              {l.home && <div className="wall" />}
              <div className="about-it"><h2 id={`h-${l.id}`}>{l.name}</h2><p className="line">{l.line}</p><p className="credit">{l.credit}</p>
                {(l.links.length > 0 || l.id === "kaammilega") && <div className="links">{l.links.map((k) => <Out className="button" key={k.url} href={k.url}>{k.label}</Out>)}{l.id === "kaammilega" && <TryBooking />}</div>}
              </div>
              {l.id === "crm"
                ? <><Board /><div className="parts">{l.parts.map((p) => <div key={p.title}><h3>{p.title}</h3><p>{p.text}</p></div>)}</div></>
                : <><HomePage {...l.home!} name={l.name} /><Features name={l.name} parts={l.parts} /></>}
              {l.story && <div className="story"><h3>How I built it</h3><dl>{l.story.map((q) => <div key={q.title}><dt>{q.title}</dt><dd>{q.text}</dd></div>)}</dl></div>}
              <Logos ids={l.uses} />
            </section>
          ))}
        </div>
        <section className="more" id="more" aria-labelledby="mo"><div className="wall" />
          <h2 id="mo">More things I’ve built</h2>
          <p className="hint">Open one for a closer look.</p>
          <Showcase />
        </section>
        <section className="me" id="about" aria-labelledby="ab"><div className="wall" />
          <div><h2 id="ab">Next.js by day, Spring Boot for fun</h2>
            <p>I work at Tzar Digital Agency in Mumbai. I joined as an intern in June 2026 and became a full stack developer there in October. Most days I’m writing Next.js and TypeScript on the front, with Go or Node.js behind it.</p>
            <p>In my own projects I like Java and Spring Boot. Atmos and Pawly both run on it.</p>
            <p>I also have an MCA and a full stack Java certificate, and I built one small site after another while I was studying.</p>
            <p>My certificate says Anand Mali. That’s me too.</p>
            <Out className="button" href={person.resume}>Read my resume</Out></div>
          <ol className="glass">{path.map((s) => <li key={s.what}><b>{s.link ? <Out href={s.link}>{s.what}</Out> : s.what}</b><span>{s.where}</span><span className="when">{s.when}</span></li>)}</ol>
        </section>
      </main>
      <footer id="contact"><h2>Come and say hello</h2><p className="open">{person.open}</p><a className="mail" href={`mailto:${person.email}`}>{person.email}</a><p><Out href={person.linkedin}>LinkedIn</Out><Out href={person.github}>GitHub</Out><Out href={person.resume}>Resume</Out></p></footer>
      <Motion />
    </>
  );
}
