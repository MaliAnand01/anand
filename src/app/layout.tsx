import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import "./style.css";
const anek = localFont({ src: "../../node_modules/@fontsource-variable/anek-latin/files/anek-latin-latin-wght-normal.woff2", weight: "100 800", display: "swap", variable: "--anek" });
const funnel = localFont({ src: "../../node_modules/@fontsource/funnel-display/files/funnel-display-latin-700-normal.woff2", weight: "700", display: "swap", variable: "--funnel" });
const title = "Anand Sundesha, full stack developer in Mumbai", description = "Anand Sundesha is a full stack developer in Mumbai who builds web apps, from the database to the screen.";
export const metadata: Metadata = {
  metadataBase: new URL("https://anandsundesha.vercel.app"), title, description, alternates: { canonical: "/" },
  openGraph: { title, description, url: "/", siteName: "Anand Sundesha", locale: "en_IN", type: "website", images: [{ url: "/share.jpg", width: 1200, height: 630, alt: "Marine Drive at night with Anand Sundesha’s name lit up over the water" }] },
  twitter: { card: "summary_large_image", title, description, images: ["/share.jpg"] },
};
export const viewport: Viewport = { themeColor: "#07121c" };
export default function Layout({ children }: { children: React.ReactNode }) { return <html lang="en-IN" className={`${anek.variable} ${funnel.variable}`} suppressHydrationWarning><body>{children}</body></html>; }
