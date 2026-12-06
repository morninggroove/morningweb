import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { BackLink } from "@/components/content/BackLink";
import { EventRow } from "@/components/content/Poster";
import { MusicCard, ProfileLinks } from "@/components/content/Tiles";
import { bg } from "@/components/content/util";
import { t } from "@/content/copy";
import { getArtist, getArtists, getEvents, getTracks } from "@/lib/content";
import { atLeastOne } from "@/lib/static-params";

// The whole page depends on the slug, and the prototype had no loading states, so navigation
// waits for the (prerendered) page instead of showing a placeholder first.
export const instant = false;

export async function generateStaticParams() {
  return atLeastOne((await getArtists()).map((a) => a.slug));
}

export async function generateMetadata({
  params,
}: PageProps<"/artists/[slug]">): Promise<Metadata> {
  const artist = await getArtist((await params).slug);
  return artist ? { title: artist.name, description: artist.bio.slice(0, 160) || undefined } : {};
}

export default async function ArtistPage({ params }: PageProps<"/artists/[slug]">) {
  const { slug } = await params;
  const [artist, tracks, events] = await Promise.all([getArtist(slug), getTracks(), getEvents()]);
  if (!artist) notFound();
  const sessions = tracks.filter((m) => m.artistSlug === slug);
  const appearances = events.filter((e) => e.lineup.some((a) => a.slug === slug));
  return (
    <section>
      <div className="w">
        <BackLink href="/artists" />
        <div className="hd" {...bg(artist.portraitUrl)} />
        <h1 className="d" style={{ fontSize: "clamp(50px,12vw,150px)" }}>
          {artist.name}
        </h1>
        <p className="m mu">{`${artist.genres} · ${t("origin")}: ${artist.origin}`}</p>
        <p className="art" style={{ margin: "24px 0" }}>
          {artist.bio}
        </p>
        <ProfileLinks artist={artist} />
        <p style={{ marginTop: 24 }}>
          <Link className="btn p" href={`/booking?artist=${artist.slug}`}>
            {t("reqb")}
          </Link>
        </p>
        {sessions.length ? (
          <>
            <h2 className="d" style={{ fontSize: 40, margin: "40px 0 16px" }}>
              {t("sessions")}
            </h2>
            <div className="mg">
              {sessions.map((m) => (
                <MusicCard key={m.slug} track={m} />
              ))}
            </div>
          </>
        ) : null}
        {appearances.length ? (
          <>
            <h2 className="d" style={{ fontSize: 40, margin: "40px 0 0" }}>
              {t("appear")}
            </h2>
            <div className="dk">
              {appearances.map((e) => (
                <EventRow key={e.slug} event={e} />
              ))}
            </div>
          </>
        ) : null}
      </div>
    </section>
  );
}
