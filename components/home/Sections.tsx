import Link from "next/link";
import { t, type CopyKey } from "@/content/copy";
import type { Article, Artist, EventItem, Product, Settings, Track } from "@/lib/content";
import { Glyph } from "../content/Glyph";
import { Headline } from "../content/Headline";
import { NewsletterForm } from "../content/NewsletterForm";
import { Poster } from "../content/Poster";
import { ArtistTile, JournalTile, MusicTile, ProductTile } from "../content/Tiles";
import { Turntable } from "../content/Turntable";
import { Ring } from "../Ring";
import { SocialLink } from "../SocialLink";

const AllLink = ({ href, label = t("all") }: { href: string; label?: string }) => (
  <p className="m">
    <Link className="ul" href={href}>
      {`${label} →`}
    </Link>
  </p>
);

const Empty = () => (
  <p className="m mu" style={{ gridColumn: "1/-1" }}>
    {t("none")}
  </p>
);

export function Story() {
  return (
    <section className="or story" id="story">
      <div className="w">
        <h2 className="d hx rv">
          <Headline text={t("hl_story")} />
        </h2>
        <div className="sg">
          <div className="sa rv">
            <p className="art s0">{t("sp1")}</p>
            <p className="art s1">{t("sp2")}</p>
          </div>
          <div className="sb rv">
            <div className="ph3">
              <span className="m">{t("phs2")}</span>
            </div>
            <p className="art s2">{t("sp3")}</p>
            <p className="b2">{t("sp4")}</p>
          </div>
          <div className="sc rv">
            <p className="b2">{t("sp5")}</p>
            <p className="b2">{t("sp6")}</p>
          </div>
          <p className="art s3 rv">{t("sp7")}</p>
        </div>
        <div className="d sl rv">
          <span data-px="-.04">{t("s1")}</span>{" "}
          <span className="ol" data-px=".06">
            {t("s2")}
          </span>
        </div>
      </div>
    </section>
  );
}

const PILLARS = [
  ["mu", "m1"],
  ["pe", "m2"],
  ["pl", "m3"],
  ["en", "m4"],
] as const;

export function World() {
  return (
    <section className="world">
      <div className="w">
        <h2 className="d hx rv">
          <Headline text={t("hl_world")} />
        </h2>
      </div>
      {PILLARS.map(([key, glyph], i) => (
        <div key={key} className={`pil ${glyph} rv`}>
          <div className="w pw">
            <span className="m mu">{`0${i + 1}`}</span>
            <h3 className={`d wd${i % 2 ? " ol" : ""}`}>{t(`w_${key}` as CopyKey)}</h3>
            <p>{t(`d_${key}` as CopyKey)}</p>
            <Glyph kind={glyph} />
          </div>
        </div>
      ))}
    </section>
  );
}

export function EventsHome({ events }: { events: EventItem[] }) {
  const upcoming = events.filter((e) => e.phase === "upcoming").slice(0, 3);
  const past = events.filter((e) => e.phase === "past").slice(0, 3);
  return (
    <section id="events-home">
      <div className="w">
        <h2 className="d hx rv">
          <Headline text={t("hl_events")} />
        </h2>
        <div className="m sub">{t("up")}</div>
        <div className="eg rv">
          {upcoming.length ? (
            upcoming.map((e, i) => <Poster key={e.slug} event={e} size={i ? "sm" : "big"} />)
          ) : (
            <Empty />
          )}
        </div>
        <div className="m sub">{t("past")}</div>
        <div className="eg rv">
          {past.length ? past.map((e) => <Poster key={e.slug} event={e} size="sm3" />) : <Empty />}
        </div>
        <AllLink href="/events" />
      </div>
    </section>
  );
}

export function MusicHome({ tracks }: { tracks: Track[] }) {
  return (
    <section>
      <div className="w">
        <h2 className="d hx rv">
          <Headline text={t("hl_music")} />
        </h2>
        <Turntable tracks={tracks} />
        <div className="mg2 rv">
          {tracks.slice(0, 5).map((track, i) => (
            <MusicTile key={track.slug} track={track} k={i} />
          ))}
        </div>
        <AllLink href="/music" />
      </div>
    </section>
  );
}

export function ArtistsHome({ artists }: { artists: Artist[] }) {
  return (
    <section>
      <div className="w">
        <h2 className="d hx rv">
          <Headline text={t("hl_artists")} />
        </h2>
        <div className="ag rv">
          {artists.slice(0, 4).map((a) => (
            <ArtistTile key={a.slug} artist={a} bioLength={96} />
          ))}
        </div>
        <AllLink href="/artists" />
      </div>
    </section>
  );
}

export function JournalHome({ articles }: { articles: Article[] }) {
  const more = articles.slice(3, 8);
  return (
    <section>
      <div className="w">
        <h2 className="d hx rv">
          <Headline text={t("hl_journal")} />
        </h2>
        <div className="jm rv">
          {articles.slice(0, 3).map((a, i) => (
            <JournalTile key={a.slug} article={a} i={i} />
          ))}
        </div>
        {more.length ? (
          <>
            <div className="m sub">{t("more")}</div>
            {more.map((a) => (
              <Link key={a.slug} className="ar" href={`/journal/${a.slug}`}>
                <h3 className="d" style={{ fontSize: "clamp(28px,5vw,56px)" }}>
                  {a.title}
                </h3>
                <span className="m mu">{a.category}</span>
              </Link>
            ))}
          </>
        ) : null}
        <AllLink href="/journal" />
      </div>
    </section>
  );
}

export function MerchHome({ products }: { products: Product[] }) {
  return (
    <section>
      <div className="w">
        <h2 className="d hx rv">
          <Headline text={t("hl_merch")} />
        </h2>
        <div className="pg2 rv">
          {products.slice(0, 4).map((p) => (
            <ProductTile key={p.slug} product={p} />
          ))}
        </div>
        <AllLink href="/merch" label={t("visit")} />
      </div>
    </section>
  );
}

export function BookingHome({ artists }: { artists: Artist[] }) {
  return (
    <section>
      <div className="w">
        <h2 className="d hx rv">
          <Headline text={t("hl_book")} />
        </h2>
        <p className="art k rv" style={{ maxWidth: 620 }}>
          {t("book_sub")}
        </p>
        <div className="chips rv" style={{ margin: "26px 0" }}>
          {([1, 2, 3, 4, 5] as const).map((i) => (
            <span key={i} className="chip">
              {t(`sv${i}`)}
            </span>
          ))}
        </div>
        <div className="ag rv">
          {artists.slice(0, 3).map((a) => (
            <ArtistTile key={a.slug} artist={a} />
          ))}
        </div>
        <p style={{ marginTop: 30 }}>
          <Link className="btn p" href="/booking">
            {`${t("booking")} →`}
          </Link>
        </p>
      </div>
    </section>
  );
}

export function Community({ settings }: { settings: Settings }) {
  const slogan = `${t("s1")} • ${t("s2")} • `;
  return (
    <section className="or cm">
      <div className="w">
        <Ring id="rb" text={slogan + slogan} className="r2" />
        <h2 className="d hx rv">
          <Headline text={t("hl_comm")} />
        </h2>
        <p className="art cs rv">{t("cs")}</p>
        <div className="rv">
          <NewsletterForm onOrange />
        </div>
        <div className="soc m rv">
          <SocialLink name="Instagram" url={settings.instagram} />
          <SocialLink name="YouTube" url={settings.youtube} />
          <Link href="/partners">{`${t("partn")} →`}</Link>
          <Link href="/contact">{`${t("contact")} →`}</Link>
        </div>
      </div>
    </section>
  );
}
