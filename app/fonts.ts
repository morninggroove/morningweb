import { Anton, IBM_Plex_Mono, Instrument_Serif, Inter_Tight } from "next/font/google";

// Same families and weights the prototype loaded from Google Fonts, now self-hosted.
// The CSS variables are consumed by the tokens in styles/prototype.css (--fd, --fm, --fb, --fs).
// adjustFontFallback is off so characters these fonts lack (→ ↗ ● ₾ ✕ ▶) fall back to the
// font stacks in the tokens, exactly as in the prototype, instead of a metric-adjusted Arial.
const anton = Anton({
  weight: "400",
  subsets: ["latin"],
  variable: "--font-anton",
  adjustFontFallback: false,
});
const plexMono = IBM_Plex_Mono({
  weight: ["400", "500"],
  subsets: ["latin"],
  variable: "--font-plex-mono",
  adjustFontFallback: false,
});
const interTight = Inter_Tight({
  weight: ["400", "500", "600"],
  subsets: ["latin"],
  variable: "--font-inter-tight",
  adjustFontFallback: false,
});
const instrumentSerif = Instrument_Serif({
  weight: "400",
  style: ["normal", "italic"],
  subsets: ["latin"],
  variable: "--font-instrument-serif",
  adjustFontFallback: false,
});

export const fontVariables = [anton, plexMono, interTight, instrumentSerif]
  .map((f) => f.variable)
  .join(" ");
