import type { StaticImageData } from "next/image";
import kaam from "@/assets/kaam.webp";
import aurelia from "@/assets/aurelia.webp";
import { atmosHome, aureliaHome, kaamHome } from "./homes";
import adsshala from "@/assets/adsshala.webp";
import arso from "@/assets/arso.webp";
import bizmart from "@/assets/bizmart.webp";
import clicks from "@/assets/clicks.webp";
import diallo from "@/assets/diallo.webp";
import luvia from "@/assets/luvia.webp";
import site from "@/assets/site.webp";
import crm from "@/assets/crm.webp";
import pawly from "@/assets/pawly.webp";
import reverb from "@/assets/reverb.webp";
import shopease from "@/assets/shopease.webp";
import tzar from "@/assets/tzar.webp";

import atmos1 from "@/assets/tour/atmos-1.webp";
import atmos1m from "@/assets/tour/atmos-1-m.webp";
import atmos2 from "@/assets/tour/atmos-2.webp";
import atmos2m from "@/assets/tour/atmos-2-m.webp";
import atmos3 from "@/assets/tour/atmos-3.webp";
import atmos3m from "@/assets/tour/atmos-3-m.webp";
import kaam1 from "@/assets/tour/kaam-1.webp";
import kaam1m from "@/assets/tour/kaam-1-m.webp";
import kaam2 from "@/assets/tour/kaam-2.webp";
import kaam2m from "@/assets/tour/kaam-2-m.webp";
import kaam3 from "@/assets/tour/kaam-3.webp";
import kaam3m from "@/assets/tour/kaam-3-m.webp";
import aurelia1 from "@/assets/tour/aurelia-1.webp";
import aurelia1m from "@/assets/tour/aurelia-1-m.webp";
import aurelia2 from "@/assets/tour/aurelia-2.webp";
import aurelia2m from "@/assets/tour/aurelia-2-m.webp";
import aurelia3 from "@/assets/tour/aurelia-3.webp";
import aurelia3m from "@/assets/tour/aurelia-3-m.webp";

import atmos4 from "@/assets/tour/atmos-4.webp";
import atmos4m from "@/assets/tour/atmos-4-m.webp";
import atmos5 from "@/assets/tour/atmos-5.webp";
import atmos5m from "@/assets/tour/atmos-5-m.webp";
import kaam4 from "@/assets/tour/kaam-4.webp";
import kaam4m from "@/assets/tour/kaam-4-m.webp";
import aurelia4 from "@/assets/tour/aurelia-4.webp";
import aurelia4m from "@/assets/tour/aurelia-4-m.webp";

export const person = {
  name: "Anand Sundesha",
  open: "Open to full stack roles in Mumbai or remote.",
  email: "anandsundesha@gmail.com",
  linkedin: "https://www.linkedin.com/in/anand-sundesha",
  github: "https://github.com/MaliAnand01",
  /** The version without a phone number. Never put the other one in public/. */
  resume: "/Anand-Sundesha-Resume.pdf",
  certificate: "https://wingz.itvedant.com/site/verify-certificate?id=MzIwNDQ%3D",
};

export const tech = {
  next: "Next.js", react: "React", ts: "TypeScript", js: "JavaScript", tailwind: "Tailwind CSS", gsap: "GSAP", motion: "Framer Motion", three: "Three.js",
  java: "Java", spring: "Spring Boot", node: "Node.js", express: "Express", go: "Go",
  postgres: "PostgreSQL", mysql: "MySQL", mongo: "MongoDB", supabase: "Supabase", firebase: "Firebase",
  docker: "Docker", razorpay: "Razorpay", maps: "Google Maps", meta: "Meta Graph API", astro: "Astro",
};
export type Tech = keyof typeof tech;
/** The launcher: each tool's icon background, in the order shown. The pictures are in public/logos. */
export const apps: Record<Tech, string> = {
  react: "#1c2330", next: "#000", ts: "#3178c6", js: "#f7df1e", tailwind: "#fff", astro: "#fff",
  gsap: "#0e100f", motion: "#1459ff", three: "#fff", java: "#fff", spring: "#fff", node: "#fff",
  express: "#fff", go: "#fff", docker: "#fff", postgres: "#fff", mysql: "#fff", mongo: "#fff",
  supabase: "#1b1f1d", firebase: "#fff", razorpay: "#fff", maps: "#fff", meta: "#fff",
};

export type Part = { title: string; text: string; shot?: { wide: StaticImageData; tall: StaticImageData; alt: string } };
/** Short answers in Anand’s own words. */
export type Story = { title: string; text: string }[];
export type Lead = { id: "atmos" | "kaammilega" | "crm" | "aurelia"; name: string; line: string; credit: string; uses: Tech[]; image: StaticImageData; parts: Part[]; story?: Story; home?: { wide: StaticImageData[]; tall: StaticImageData[]; site: string }; links: { label: string; url: string }[] };
export const leads: Lead[] = [
  {
    id: "atmos", name: "Atmos", line: "Find an event by how you feel tonight, not by its category.",
    image: atmos1, home: { ...atmosHome, site: "theatmos.vercel.app" },
    credit: "My final project at ITVedant. I designed and built all of it.",
    uses: ["java", "spring", "mysql", "react", "tailwind", "gsap", "motion", "razorpay", "js"],
    parts: [
      { title: "Search by energy", text: "Slide from a quiet morning chai to techno till 4 AM, and the events change with you.", shot: { wide: atmos1, tall: atmos1m, alt: "Atmos home page with an energy slider at 5 and three matching events" } },
      { title: "Look around first", text: "Search by event, venue or DJ, or go through techno, jazz, comedy and more.", shot: { wide: atmos5, tall: atmos5m, alt: "The Discover page in Atmos with categories and event cards" } },
      { title: "Know before you go", text: "Every event page has the venue, time, price and capacity, with the dress code and door policy too.", shot: { wide: atmos4, tall: atmos4m, alt: "An Atmos event page for Indie Rock Night" } },
      { title: "From booking to the door", text: "Seats are counted on the server, payments go through Razorpay, and every ticket gets a QR code.", shot: { wide: atmos2, tall: atmos2m, alt: "Two booked tickets in Atmos" } },
      { title: "Three kinds of people", text: "Guests keep their tickets, organisers publish events, and admins look after users and venues. Each one signs in to their own space.", shot: { wide: atmos3, tall: atmos3m, alt: "The organiser’s dashboard in Atmos" } },
    ],
    story: [
      { title: "Why I made it", text: "I wanted my final project to stand out from the usual booking site. So Atmos doesn’t ask what kind of event you want. It asks how much energy you have tonight." },
      { title: "The hard part", text: "Turning a feeling into a search. Every event has a level from 1 to 10, and the slider shows everything within two levels of yours. Pick 5 and you see 3 to 7, so you get real choices and not just one exact match." },
      { title: "What I’d change", text: "Seats are held as soon as you start booking. If you never pay, they stay held. Next time I’d give them back after a few minutes." },
    ],
    links: [{ label: "Visit Atmos", url: "https://theatmos.vercel.app" }],
  },
  {
    id: "kaammilega", name: "KaamMilega", line: "Find a job, learn a skill, or book someone for a few hours of work.",
    image: kaam, home: { ...kaamHome, site: "kaammilega.com" },
    credit: "I built most of it, with the team at Tzar Digital Agency. That includes rebuilding the wallet, so payments sit in PostgreSQL and every change can be traced.",
    uses: ["next", "go", "postgres", "mongo", "firebase", "maps"],
    parts: [
      { title: "Straight to the employer", text: "People search by job, city or area, then chat with whoever is hiring. No broker in between.", shot: { wide: kaam1, tall: kaam1m, alt: "The KaamMilega jobs page" } },
      { title: "Help by the hour", text: "The worker gets an alert, the customer follows them on a map, and two codes mark when the job started and ended. The screen here is a small rebuild you can try.", shot: { wide: kaam2, tall: kaam2m, alt: "A sample booking, with a worker on the way across a street map" } },
      { title: "Advice from someone who knows", text: "Book a one-to-one session with a mentor for interviews, resumes or a new skill.", shot: { wide: kaam4, tall: kaam4m, alt: "The KaamMilega mentors page" } },
      { title: "Five languages", text: "English, Hindi, Marathi, Gujarati and Bengali, because not everyone who needs work reads English.", shot: { wide: kaam3, tall: kaam3m, alt: "The same KaamMilega home page in Hindi" } },
    ],
    story: [
      { title: "What was needed", text: "The client wanted every way to earn under one name: full-time jobs, work by the hour, courses and mentors." },
      { title: "The hard part", text: "Those are really four products. Each has its own people, rules and payments, but it had to feel like one place, with one account and one wallet for everything." },
      { title: "What I learned", text: "How a whole job platform works from the inside: hiring, finding work nearby in minutes, and helping people earn from what they know." },
    ],
    links: [{ label: "Visit kaammilega.com", url: "https://kaammilega.com" }],
  },
  {
    id: "crm", name: "Tzar CRM", line: "Four brands, one place for their leads, messages, invoices and accounts.",
    image: crm,
    credit: "I built most of it, at Tzar Digital Agency. It’s an internal tool, so this board uses made-up leads.",
    uses: ["next", "ts", "mongo", "meta"],
    parts: [
      { title: "Leads arrive by themselves", text: "Someone fills in a form on a Facebook or Instagram ad, and it shows up here through Meta’s Graph API." },
      { title: "Replies on WhatsApp", text: "The team answers from the same screen, with approved templates and attachments." },
      { title: "Invoices to accounts", text: "GST invoices, ledgers and expenses, ready to export to Tally." },
    ],
    links: [{ label: "Read the case study", url: "https://www.tzar.co/portfolio/tzar-crm" }],
  },
  {
    id: "aurelia", name: "Aurelia", line: "A jewellery shop that stays quiet, so you look at the ring and not the website.",
    credit: "My own project. It’s the front end only, so the bag and orders are saved in your browser.", image: aurelia,
    home: { ...aureliaHome, site: "aureliaj.vercel.app" },
    uses: ["react", "tailwind", "motion", "js"],
    parts: [
      { title: "Find it by what it’s made of", text: "Filter by price, metal and purity, because that’s how people shop for jewellery.", shot: { wide: aurelia1, tall: aurelia1m, alt: "Aurelia’s shop page, filtered to gold pieces" } },
      { title: "Lean in for a closer look", text: "Move over the photo and it zooms in right where you point, down to the links in the chain.", shot: { wide: aurelia2, tall: aurelia2m, alt: "A ring in Aurelia, zoomed in under the pointer" } },
      { title: "Keep the ones you love", text: "Save pieces to a wishlist and move them to the bag when you’re ready.", shot: { wide: aurelia4, tall: aurelia4m, alt: "Three saved pieces in Aurelia’s wishlist" } },
      { title: "Made for giving", text: "Add gift wrap and a handwritten note at checkout. Type a PIN code and the city and state fill themselves in.", shot: { wide: aurelia3, tall: aurelia3m, alt: "Aurelia’s checkout with gift wrap and a note added" } },
    ],
    links: [{ label: "Visit Aurelia", url: "https://aureliaj.vercel.app" }, { label: "See the code", url: "https://github.com/MaliAnand01/AURELIA_JEWELS" }],
  },
];

export type More = { id: string; name: string; kind: string; text: string; uses: Tech[]; url: string; code?: string; image: StaticImageData };
const mine = "https://github.com/MaliAnand01/";
export const more: More[] = [
  { id: "reverb", name: "Reverb", kind: "My own project", text: "A music player with an equaliser, synced lyrics and colours that follow the album cover.", uses: ["react", "tailwind", "motion", "supabase", "js"], url: "https://reverbmusic.vercel.app", image: reverb },
  { id: "shopease", name: "ShopEase", kind: "My own project", text: "A full shop: cart, checkout, PDF invoices and an admin side for products and orders.", uses: ["react", "tailwind", "motion", "supabase", "js"], url: "https://itsshopease.vercel.app", code: mine + "Shopease_Pro", image: shopease },
  { id: "bizmart", name: "BizMart", kind: "Client work at Tzar", text: "A wholesale marketplace where buyers browse products and ask for a quote. I built it alone.", uses: ["next", "ts"], url: "https://bizmartv1.vercel.app", image: bizmart },
  { id: "arso", name: "ARSO Events", kind: "Client work at Tzar", text: "The website of an event company in Navi Mumbai. I built it alone.", uses: ["astro", "tailwind"], url: "https://arsoeventsv2.vercel.app", image: arso },
  { id: "diallo", name: "Diallo", kind: "Prototype", text: "What a call centre’s CRM could look like. Front end only, with made-up customers.", uses: ["next", "react", "ts", "tailwind"], url: "https://crm-with-dialer.vercel.app", code: mine + "CRM-with-dialer", image: diallo },
  { id: "adsshala", name: "Adsshala", kind: "Team project at Tzar", text: "A training institute’s site, where students read about a course, register and pay.", uses: ["next", "ts", "mongo", "razorpay"], url: "https://www.adshalaa.com", image: adsshala },
  { id: "tzar", name: "tzar.co", kind: "Team project at Tzar", text: "Our agency’s own site. I rebuilt service pages with new illustrations and motion.", uses: ["next", "ts", "gsap"], url: "https://www.tzar.co", image: tzar },
  { id: "luvia", name: "Luvia Beauty", kind: "My own project", text: "A skincare shop in soft pinks, with search as you type, checkout, invoices and a dark mode.", uses: ["react", "tailwind", "motion", "js"], url: "https://luviabeauty.vercel.app", image: luvia },
  { id: "clicks", name: "Clicks4Coupon", kind: "Client work at Tzar", text: "Click tracking for affiliate campaigns, with rotating links and a dashboard. The public page stops at the sign-in. I built it alone.", uses: ["react", "node", "express", "docker"], url: "https://clicks4coupon.xyz", image: clicks },
  { id: "pawly", name: "Pawly", kind: "My own project", text: "A pet adoption site with a loud, comic-book look.", uses: ["java", "spring", "mysql", "react", "tailwind", "gsap", "js"], url: "https://pawlyps.vercel.app", image: pawly },
];
/** Everything the logo picker can point at, in the order it is shown. */
export const work: { id: string; name: string; uses: Tech[]; image: StaticImageData }[] = [
  ...[...leads, ...more].map(({ id, name, uses, image }) => ({ id, name, uses, image })),
  { id: "top", name: "This website", uses: ["next", "react", "ts", "three", "gsap"], image: site },
];

export const path = [
  { when: "October 2026 to now", what: "Full Stack Developer", where: "Tzar Digital Agency, Mumbai" },
  { when: "June to October 2026", what: "Intern", where: "Tzar Digital Agency, Mumbai" },
  { when: "2024 to 2026", what: "Master of Computer Applications", where: "Lovely Professional University, online" },
  { when: "April 2026", what: "Full Stack Web Development with Java, grade A+", where: "ITVedant", link: person.certificate },
  { when: "2024", what: "Bachelor of Arts", where: "" },
];
