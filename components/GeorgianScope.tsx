import { Noto_Sans_Georgian } from "next/font/google";
import type { ReactNode } from "react";

// Georgian pages (prototype: html[lang=ka] switched the display font to Noto Sans Georgian, bold,
// without uppercase). Only the /ka pages import this, so only they load the font.
const notoGeorgian = Noto_Sans_Georgian({
  weight: ["400", "700"],
  subsets: ["georgian", "latin"],
  variable: "--font-noto-georgian",
  adjustFontFallback: false,
});

export function GeorgianScope({ children }: { children: ReactNode }) {
  return (
    <div lang="ka" className={`ka ${notoGeorgian.variable}`}>
      {children}
    </div>
  );
}
