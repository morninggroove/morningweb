import Link from "next/link";
import { t } from "@/content/copy";
import type { EventItem } from "@/lib/content";
import { bg, fd } from "./util";

// Event poster card (prototype `poster()`). `size`: big / sm on the homepage, sm3 in grids.
export function Poster({ event, size }: { event: EventItem; size: "big" | "sm" | "sm3" }) {
  const up = event.phase === "upcoming";
  return (
    <article className={`pst ${size}`} {...bg(event.posterUrl)}>
      {event.posterUrl ? null : <div className="ph2 m">{t("phs")}</div>}
      <div className="pi">
        <span className={`bd2 m${up ? " on" : ""}`}>{up ? t("up") : t("past")}</span>
        <div className="m">{`${fd(event.date)} · ${event.venue || "TBA"}`}</div>
        <h3 className="d">{event.title}</h3>
        <div className="m mu">{event.lineup.map((a) => a.name).join(", ")}</div>
        <div className="m lks2">
          <Link href={`/events/${event.slug}`}>{`${t("det")} →`}</Link>
          {up && event.ticketUrl ? (
            <a href={event.ticketUrl} target="_blank" rel="noopener">
              {`${t("tix")} ↗`}
            </a>
          ) : null}
        </div>
      </div>
    </article>
  );
}

// Compact event row (prototype `evRow()`), used on artist pages.
export function EventRow({ event }: { event: EventItem }) {
  return (
    <Link className="ev" href={`/events/${event.slug}`}>
      <div className="m">
        <span className="bd">{event.phase === "upcoming" ? "●" : "·"}</span>
        {fd(event.date)}
      </div>
      <h3 className="d">{event.title}</h3>
      <div className="tk m">
        <span>{`${t("tix")} →`}</span>
      </div>
    </Link>
  );
}
