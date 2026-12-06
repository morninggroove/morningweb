import type { MetadataRoute } from "next";
import { getArticles, getArtists, getCatalog, getEvents } from "@/lib/content";
import { siteUrl } from "@/lib/seo";

const PAGES = [
  "/",
  "/events",
  "/music",
  "/artists",
  "/journal",
  "/merch",
  "/booking",
  "/about",
  "/partners",
  "/contact",
  "/privacy",
  "/terms",
  "/shipping-returns",
  "/ka/privacy",
  "/ka/terms",
  "/ka/shipping-returns",
];

// Every public page, including each published event, artist, story and product.
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = siteUrl();
  const [events, artists, articles, products] = await Promise.all([
    getEvents(),
    getArtists(),
    getArticles(),
    getCatalog(),
  ]);
  const url = (path: string) => ({ url: `${base}${path}` });
  return [
    ...PAGES.map(url),
    ...events.map((e) => url(`/events/${e.slug}`)),
    ...artists.map((a) => url(`/artists/${a.slug}`)),
    ...articles.map((a) => ({ ...url(`/journal/${a.slug}`), lastModified: a.date })),
    ...products.map((p) => url(`/merch/${p.slug}`)),
  ];
}
