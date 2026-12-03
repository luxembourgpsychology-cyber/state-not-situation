import type { Metadata, Viewport } from "next";
import { Source_Sans_3, IBM_Plex_Mono, Instrument_Serif, Barlow_Semi_Condensed } from "next/font/google";
import { siteConfig } from "@/site.config";
import "../globals.css";
import "./studio.css";
import "./experience.css";
import "./experiences-everyday.css";
import "./experiences-systems.css";
import "./experiences-handover.css";

const source = Source_Sans_3({ weight: ["400", "600"], style: ["normal", "italic"], subsets: ["latin", "latin-ext"], variable: "--font-source", display: "swap" });
const plex = IBM_Plex_Mono({ weight: ["400", "500"], subsets: ["latin"], variable: "--font-plex", display: "swap" });
const instrument = Instrument_Serif({ weight: "400", style: ["normal", "italic"], subsets: ["latin"], variable: "--font-instrument", display: "swap" });
const barlow = Barlow_Semi_Condensed({ weight: ["600", "700"], subsets: ["latin"], variable: "--font-barlow", display: "swap" });

export const metadata: Metadata = {
  title: "Psychology Studio | State. Not Situation.",
  description: "Workshop development.",
  robots: { index: false, follow: false, nocache: true },
  referrer: "same-origin",
};
export const viewport: Viewport = { themeColor: "#f7f3ec", width: "device-width", initialScale: 1 };

export default function IdeasLayout({ children }: { children: React.ReactNode }) {
  const kit = siteConfig.fonts.adobeFontsKitId;
  return <html lang="en" className={`${source.variable} ${plex.variable} ${instrument.variable} ${barlow.variable}`}>
    <head>{kit ? <link rel="stylesheet" href={`https://use.typekit.net/${kit}.css`} /> : null}</head>
    <body className="ideas-studio">{children}</body>
  </html>;
}
