import type { Metadata, Viewport } from "next";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { MotionEffects } from "@/components/MotionEffects";
import { fontVariables } from "./fonts";
import "./globals.css";

const title = "Morning Groove · A new day. A new energy.";
const description =
  "Morning Groove is an independent musical movement turned cultural platform: electronic music, people, places and contemporary culture, from Georgia.";

export const metadata: Metadata = {
  title: { default: title, template: "%s · Morning Groove" },
  description,
  openGraph: {
    title,
    description: "Music, people, places and energy. A cultural platform from Georgia.",
    siteName: "Morning Groove",
    type: "website",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#080808",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={fontVariables}>
      <body>
        <Header />
        <main id="app">{children}</main>
        <Footer />
        <MotionEffects />
      </body>
    </html>
  );
}
