import type { Metadata } from "next";
import { Hero } from "@/components/Hero";
import { JsonLd } from "@/components/JsonLd";
import { FollowBand } from "@/components/content/FollowBand";
import {
  ArtistsHome,
  BookingHome,
  Community,
  EventsHome,
  JournalHome,
  MerchHome,
  MusicHome,
  Story,
  World,
} from "@/components/home/Sections";
import {
  getArticles,
  getArtists,
  getEvents,
  getProducts,
  getSettings,
  getTracks,
} from "@/lib/content";
import { SITE_NAME, organization, pageMeta, siteUrl } from "@/lib/seo";

export const metadata: Metadata = pageMeta({ path: "/" });

export default async function HomePage() {
  const [events, tracks, artists, articles, products, settings] = await Promise.all([
    getEvents(),
    getTracks(),
    getArtists(),
    getArticles(),
    getProducts(),
    getSettings(),
  ]);
  return (
    <>
      <Hero />
      <Story />
      <World />
      <EventsHome events={events} />
      <MusicHome tracks={tracks} />
      <FollowBand settings={settings} />
      <ArtistsHome artists={artists} />
      <JournalHome articles={articles} />
      <MerchHome products={products} />
      <BookingHome artists={artists} />
      <Community settings={settings} />
      <JsonLd
        data={{
          "@graph": [
            {
              ...organization(),
              sameAs: [settings.instagram, settings.youtube, settings.soundcloud].filter((u) =>
                /^https:\/\//.test(u),
              ),
              ...(settings.email ? { email: settings.email } : {}),
            },
            { "@type": "WebSite", name: SITE_NAME, url: siteUrl(), inLanguage: "en" },
          ],
        }}
      />
    </>
  );
}
