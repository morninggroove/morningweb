import { Analytics } from "@vercel/analytics/next";
import { SpeedInsights } from "@vercel/speed-insights/next";
import type { Metadata, Viewport } from "next";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { MotionEffects } from "@/components/MotionEffects";
import { DEFAULT_IMAGE, SITE_NAME, siteUrl } from "@/lib/seo";
import { fontVariables } from "./fonts";
import "./globals.css";

const title = "Morning Groove · A new day. A new energy.";
const description =
  "Morning Groove is an independent musical movement turned cultural platform: electronic music, people, places and contemporary culture, from Georgia.";

// Defaults for every page; pages add their own title, description and canonical (lib/seo.ts).
export const metadata: Metadata = {
  metadataBase: new URL(siteUrl()),
  title: { default: title, template: `%s · ${SITE_NAME}` },
  description,
  applicationName: SITE_NAME,
  openGraph: {
    title,
    description,
    siteName: SITE_NAME,
    type: "website",
    locale: "en_US",
    images: [DEFAULT_IMAGE],
  },
  twitter: { card: "summary_large_image", title, description, images: [DEFAULT_IMAGE.url] },
};

const EARLY_REVEAL = `document.querySelectorAll(".rv").forEach(function(e){if(e.getBoundingClientRect().top<innerHeight)e.classList.add("in")})`;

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
        <a className="skip m" href="#app">
          Skip to content
        </a>
        <Header />
        <main id="app" tabIndex={-1}>
          {children}
        </main>
        <Footer />
        {process.env.NODE_ENV === "production" ? (
          // Shows reveal-on-scroll blocks that are already on screen before the page's scripts
          // load (MotionEffects takes over after). Production only: during development React
          // would report the added class as a hydration difference.
          <script dangerouslySetInnerHTML={{ __html: EARLY_REVEAL }} />
        ) : null}
        <MotionEffects />
        {/* Cookieless visitor statistics and real-user speed data; only on Vercel. */}
        {process.env.VERCEL ? (
          <>
            <Analytics />
            <SpeedInsights />
          </>
        ) : null}
      </body>
    </html>
  );
}
