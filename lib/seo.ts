import type { Metadata } from "next";

// Public address of the site, for canonical links, the sitemap and share previews.
// Vercel preview deployments fall back to their own address.
export function siteUrl(): string {
  const url =
    process.env.NEXT_PUBLIC_SITE_URL ||
    (process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : "http://localhost:3100");
  return url.replace(/\/$/, "");
}

export const SITE_NAME = "Morning Groove";
export const DEFAULT_IMAGE = { url: "/og.png", width: 1200, height: 630, alt: SITE_NAME };

// Plain text for meta descriptions: one line, at most ~160 characters, cut at a word.
export function summary(text: string, max = 160): string | undefined {
  const flat = text.replace(/\s+/g, " ").trim();
  if (!flat) return undefined;
  if (flat.length <= max) return flat;
  return `${flat.slice(0, max - 1).replace(/\s+\S*$/, "")}…`;
}

// Title, description, canonical address and share previews (Open Graph, X/Twitter) for a page.
export function pageMeta(p: {
  title?: string;
  description?: string;
  path: string;
  image?: string; // content image (poster, portrait, product photo); the site card otherwise
  imageAlt?: string;
  type?: "website" | "article" | "profile";
  noindex?: boolean;
  languages?: Record<string, string>; // the same page in other languages (hreflang)
  locale?: string;
}): Metadata {
  const images = p.image
    ? [{ url: p.image, alt: p.imageAlt ?? p.title ?? SITE_NAME }]
    : [DEFAULT_IMAGE];
  // Share previews show the title alone, so they carry the site name too.
  const shareTitle = p.title ? `${p.title} · ${SITE_NAME}` : undefined;
  return {
    ...(p.title ? { title: p.title } : {}),
    ...(p.description ? { description: p.description } : {}),
    alternates: { canonical: p.path, ...(p.languages ? { languages: p.languages } : {}) },
    openGraph: {
      ...(shareTitle ? { title: shareTitle } : {}),
      ...(p.description ? { description: p.description } : {}),
      url: p.path,
      siteName: SITE_NAME,
      type: p.type ?? "website",
      locale: p.locale ?? "en_US",
      images,
    },
    twitter: {
      card: "summary_large_image",
      ...(shareTitle ? { title: shareTitle } : {}),
      ...(p.description ? { description: p.description } : {}),
      images: images.map((i) => i.url),
    },
    ...(p.noindex ? { robots: { index: false, follow: true } } : {}),
  };
}

// The organisation behind the site, referenced from events, articles and products.
export const organization = () => ({
  "@type": "Organization",
  "@id": `${siteUrl()}/#organization`,
  name: SITE_NAME,
  url: siteUrl(),
  logo: `${siteUrl()}/icon.svg`,
});
