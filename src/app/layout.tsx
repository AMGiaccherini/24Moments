import { SpeedInsights } from "@vercel/speed-insights/next"
import type { Metadata } from "next";
import { Fraunces, Great_Vibes, Nunito_Sans, Playfair_Display } from "next/font/google";
import "./globals.css";

const base = Nunito_Sans({ subsets: ["latin"], variable: "--font-base", display: "swap" });
const display = Playfair_Display({ subsets: ["latin"], variable: "--font-display", display: "swap" });
const script = Great_Vibes({ subsets: ["latin"], weight: "400", variable: "--font-script", display: "swap" });
const fraunces = Fraunces({ subsets: ["latin"], variable: "--font-fraunces", display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000"),
  title: "Un piccolo regalo — Calendario dell'Avvento",
  description: "Un calendario dell'Avvento fatto con amore.",
  openGraph: {
    title: "Un piccolo regalo — Calendario dell'Avvento",
    description: "Un calendario dell'Avvento fatto con amore.",
    images: ["/icon.png"],
  },
};

export default function RootLayout({children}:{children:React.ReactNode}) {
  return <html lang="it" className={`${base.variable} ${display.variable} ${script.variable} ${fraunces.variable}`}><body>{children}</body></html>;
}
