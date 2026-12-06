import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { BackLink } from "@/components/content/BackLink";
import { bg, fd } from "@/components/content/util";
import { t } from "@/content/copy";
import { getEvent, getEvents } from "@/lib/content";
import { atLeastOne } from "@/lib/static-params";
import { JsonLd } from "@/components/JsonLd";
import { organization, pageMeta, siteUrl, summary } from "@/lib/seo";

// The whole page depends on the slug, and the prototype had no loading states, so navigation
// waits for the (prerendered) page instead of showing a placeholder first.
export const instant = false;

export async function generateStaticParams() {
  return atLeastOne((await getEvents()).map((e) => e.slug));
}

export async function generateMetadata({ params }: PageProps<"/events/[slug]">): Promise<Metadata> {
  const event = await getEvent((await params).slug);
  return event
    ? pageMeta({
        title: event.title,
        description:
          summary(event.description) ??
          summary(`${event.title} · ${fd(event.date)} · ${event.venue}`),
        path: `/events/${event.slug}`,
        image: event.posterUrl,
        imageAlt: `${event.title} poster`,
      })
    : {};
}

export default async function EventPage({ params }: PageProps<"/events/[slug]">) {
  const event = await getEvent((await params).slug);
  if (!event) notFound();
  const upcoming = event.phase === "upcoming";
  const lineupStyle = { fontSize: 38 };
  return (
    <section>
      <div className="w">
        <BackLink href="/events" />
        <div className="hd" {...bg(event.posterUrl)} />
        <div className="m">
          <span className="dot" />
          {`${event.phase} · ${fd(event.date)}`}
        </div>
        <h1 className="d" style={{ fontSize: "clamp(46px,10vw,110px)", margin: "12px 0" }}>
          {event.title}
        </h1>
        <p className="m mu">{event.venue}</p>
        <div className="two">
          <div>
            <p className="body">{event.description}</p>
            {event.ticketUrl && upcoming ? (
              <a className="btn p" href={event.ticketUrl} target="_blank" rel="noopener">
                {t("tix")}
              </a>
            ) : null}
          </div>
          <div>
            <div className="m mu">{t("lineup")}</div>
            {event.lineup.map((a) => (
              <Link key={a.slug} className="ar" href={`/artists/${a.slug}`}>
                <h3 className="d" style={lineupStyle}>
                  {a.name}
                </h3>
              </Link>
            ))}
          </div>
        </div>
      </div>
      {event.startsAt ? <JsonLd data={eventLd(event)} /> : null}
    </section>
  );
}

// schema.org MusicEvent (only for dated events: search engines require a start date).
function eventLd(event: NonNullable<Awaited<ReturnType<typeof getEvent>>>) {
  const url = `${siteUrl()}/events/${event.slug}`;
  return {
    "@type": "MusicEvent",
    name: event.title,
    url,
    startDate: event.startsAt,
    ...(event.endsAt ? { endDate: event.endsAt } : {}),
    eventStatus: "https://schema.org/EventScheduled",
    eventAttendanceMode: "https://schema.org/OfflineEventAttendanceMode",
    location: {
      "@type": "Place",
      name: event.venue || "TBA",
      address: { "@type": "PostalAddress", addressCountry: "GE" },
      ...(event.venueUrl ? { url: event.venueUrl } : {}),
    },
    ...(event.posterUrl ? { image: [event.posterUrl] } : {}),
    ...(event.description ? { description: summary(event.description, 500) } : {}),
    performer: event.lineup.map((a) => ({
      "@type": "MusicGroup",
      name: a.name,
      url: `${siteUrl()}/artists/${a.slug}`,
    })),
    organizer: organization(),
    ...(event.ticketUrl && event.phase === "upcoming"
      ? {
          offers: {
            "@type": "Offer",
            url: event.ticketUrl,
            availability: "https://schema.org/InStock",
          },
        }
      : {}),
  };
}
