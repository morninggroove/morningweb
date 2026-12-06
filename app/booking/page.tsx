import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { Headline } from "@/components/content/Headline";
import { bg } from "@/components/content/util";
import { BookingForm, BookingFormFromUrl } from "@/components/forms/BookingForm";
import { RequestBookingButton } from "@/components/forms/RequestBookingButton";
import { t } from "@/content/copy";
import { pageMeta } from "@/lib/seo";
import { getArtists, type Artist } from "@/lib/content";

export const metadata: Metadata = pageMeta({
  title: t("booking"),
  description: t("book_sub"),
  path: "/booking",
});

// Artist card with booking actions (prototype `bkCard()`).
function BookingArtistCard({ artist }: { artist: Artist }) {
  const listen = artist.soundcloudUrl || artist.youtubeUrl;
  const bio = artist.bio.slice(0, 110);
  return (
    <div className="pc">
      <Link href={`/artists/${artist.slug}`}>
        <div className="pt2" {...bg(artist.portraitUrl)}>
          <span className="in2 d">{(artist.name || "?").charAt(0)}</span>
        </div>
        <h3 className="d">{artist.name}</h3>
      </Link>
      <div className="m mu">{`${artist.origin} · ${artist.genres}`}</div>
      <p>{bio ? `${bio}…` : ""}</p>
      <div className="m lks2">
        <Link href={`/artists/${artist.slug}`}>{`${t("viewp")} →`}</Link>
        {listen ? (
          <a href={listen} target="_blank" rel="noopener">
            {`${t("listen2")} ↗`}
          </a>
        ) : null}
      </div>
      <p style={{ marginTop: 10 }}>
        <RequestBookingButton slug={artist.slug} />
      </p>
    </div>
  );
}

export default async function BookingPage() {
  const artists = await getArtists();
  const options = artists.map((a) => ({ slug: a.slug, name: a.name }));
  return (
    <>
      <section>
        <div className="w">
          <div className="m ac">Morning Groove Booking</div>
          <h1 className="d hx">
            <Headline text={t("hl_book")} />
          </h1>
          <p className="art k" style={{ maxWidth: 640 }}>
            {t("book_sub")}
          </p>
        </div>
      </section>
      <section className="or">
        <div className="w">
          <div className="m sub">{t("sv_h")}</div>
          {([1, 2, 3, 4, 5] as const).map((i) => (
            <div key={i} className="ar">
              <h3 className="d" style={{ fontSize: "clamp(30px,5vw,64px)" }}>
                {t(`sv${i}`)}
              </h3>
              <span className="m mu">{`0${i}`}</span>
            </div>
          ))}
        </div>
      </section>
      <section className="dkc">
        <div className="w">
          <h2 className="d hx">
            <Headline text={t("sel_art")} />
          </h2>
          <div className="ag">
            {artists.map((a) => (
              <BookingArtistCard key={a.slug} artist={a} />
            ))}
          </div>
        </div>
      </section>
      <section id="bform">
        <div className="w">
          <h2 className="d hx">
            <Headline text={t("b_h")} />
          </h2>
          {/* The URL (?artist=) is only known in the browser; the fallback is the same form. */}
          <Suspense fallback={<BookingForm artists={options} />}>
            <BookingFormFromUrl artists={options} />
          </Suspense>
        </div>
      </section>
    </>
  );
}
