// The familiar full-colour tech logos, from the "logos" set by Gil Barbara (CC0). Razorpay comes from Simple Icons (CC0).
// public/logos/express.svg is from Devicon (MIT) and was added by hand.
// Run again after changing the list: node scripts/logos.mjs
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { siRazorpay } from "simple-icons";
const set = JSON.parse(readFileSync("node_modules/@iconify-json/logos/icons.json", "utf8"));
const list = { react: "react", next: "nextjs-icon", ts: "typescript-icon", js: "javascript", tailwind: "tailwindcss-icon", astro: "astro-icon", gsap: "gsap", motion: "framer", three: "threejs", java: "java", spring: "spring-icon", node: "nodejs-icon", go: "go", docker: "docker-icon", postgres: "postgresql", mysql: "mysql", mongo: "mongodb-icon", supabase: "supabase-icon", firebase: "firebase-icon", maps: "google-maps", meta: "meta-icon" };
mkdirSync("public/logos", { recursive: true });
for (const [id, n] of Object.entries(list)) {
  const i = set.icons[n], w = i.width ?? set.width, h = i.height ?? set.height, s = Math.max(w, h);
  let body = i.body;
  if (id === "motion") body = `<g fill="#fff">${body.replaceAll(/fill="#?[0-9a-z]+"/gi, "")}</g>`;
  if (id === "gsap") body = `<g fill="#0ae448">${body.replaceAll(/fill="#?[0-9a-z]+"/gi, "")}</g>`;
  writeFileSync(`public/logos/${id}.svg`, `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="${(w - s) / 2} ${(h - s) / 2} ${s} ${s}">${body}</svg>`);
}
writeFileSync("public/logos/razorpay.svg", `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path fill="#3395ff" d="${siRazorpay.path}"/></svg>`);
