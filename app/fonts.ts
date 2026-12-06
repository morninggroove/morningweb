import { Anton, IBM_Plex_Mono, Instrument_Serif, Inter_Tight } from "next/font/google";

// Same families and weights the prototype loaded from Google Fonts, now self-hosted.
// The CSS variables are consumed by the tokens in styles/prototype.css (--fd, --fm, --fb, --fs).
const anton = Anton({ weight: "400", subsets: ["latin"], variable: "--font-anton" });
const plexMono = IBM_Plex_Mono({
  weight: ["400", "500"],
  subsets: ["latin"],
  variable: "--font-plex-mono",
});
const interTight = Inter_Tight({
  weight: ["400", "500", "600"],
  subsets: ["latin"],
  variable: "--font-inter-tight",
});
const instrumentSerif = Instrument_Serif({
  weight: "400",
  style: ["normal", "italic"],
  subsets: ["latin"],
  variable: "--font-instrument-serif",
});

export const fontVariables = [anton, plexMono, interTight, instrumentSerif]
  .map((f) => f.variable)
  .join(" ");
