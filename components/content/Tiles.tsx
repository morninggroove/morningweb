import Link from "next/link";
import { t, type CopyKey } from "@/content/copy";
import type { Article, Artist, Product, Track } from "@/lib/content";
import { bg, external, money } from "./util";

const initial = (name: string) => (name || "?").charAt(0);
const excerpt = (text: string, n: number) => {
  const s = text.slice(0, n);
  return s ? `${s}…` : "";
};

// Artist portrait tile (homepage, booking). `bioLength` 0 hides the bio and profile link.
export function ArtistTile({ artist, bioLength = 0 }: { artist: Artist; bioLength?: number }) {
  return (
    <Link className="pc" href={`/artists/${artist.slug}`}>
      <div className="pt2" {...bg(artist.portraitUrl)}>
        <span className="in2 d">{initial(artist.name)}</span>
      </div>
      <h3 className="d">{artist.name}</h3>
      <div className="m mu">{artist.genres}</div>
      {bioLength ? (
        <>
          <p>{excerpt(artist.bio, bioLength)}</p>
          <div className="m ac">{`${t("prof")} →`}</div>
        </>
      ) : null}
    </Link>
  );
}

// Artist list row (prototype `arRow()`).
export function ArtistRow({ artist }: { artist: Artist }) {
  return (
    <Link className="ar" href={`/artists/${artist.slug}`}>
      <h3 className="d">{artist.name}</h3>
      <span className="m mu">{artist.genres}</span>
    </Link>
  );
}

export const trackLink = (track: Track) => track.youtubeUrl || track.soundcloudUrl;

// Homepage music tile with the vinyl sliding out (`k` is the layout slot 0–4).
export function MusicTile({ track, k }: { track: Track; k: number }) {
  const href = trackLink(track);
  const inner = (
    <>
      <div className="sl2">
        <i className="rec" />
        <div className="cv2" {...bg(track.coverUrl)}>
          <span className="m">{track.genre}</span>
          <b className="pr">▶</b>
        </div>
      </div>
      <div className="mi">
        <h3 className="d">{track.title}</h3>
        <div className="m mu">{`${track.artistName} · ${track.duration}`}</div>
        <div className="m ac">{`${t("watch")} ↗`}</div>
      </div>
    </>
  );
  return href ? (
    <a className={`mt2 k${k}`} href={href} {...external(href)}>
      {inner}
    </a>
  ) : (
    <Link className={`mt2 k${k}`} href="/music">
      {inner}
    </Link>
  );
}

// Music card (prototype `mcCard()`), used on the music and artist pages.
export function MusicCard({ track }: { track: Track }) {
  const links = (
    [
      ["YouTube", track.youtubeUrl],
      ["SoundCloud", track.soundcloudUrl],
    ] as const
  ).filter(([, url]) => url);
  return (
    <div className="mc">
      <div className="cv" {...bg(track.coverUrl)} />
      <h3 className="d">{track.title}</h3>
      <div className="m mu">{`${track.artistName} · ${track.genre}`}</div>
      <div className="bars" />
      <div className="m mu">{track.duration}</div>
      <div className="pl m">
        {links.length ? (
          links.map(([name, url]) => (
            <a key={name} href={url} target="_blank" rel="noopener">
              {name}
            </a>
          ))
        ) : (
          <span className="mu">—</span>
        )}
      </div>
    </div>
  );
}

// Homepage journal tile; the first one shows the subtitle.
export function JournalTile({ article, i }: { article: Article; i: number }) {
  return (
    <Link className={`jx j${i}`} href={`/journal/${article.slug}`} {...bg(article.heroUrl)}>
      <span className="m ac">{article.category}</span>
      <h3 className="d">{article.title}</h3>
      {i === 0 && article.subtitle ? <p className="art">{article.subtitle}</p> : null}
      <span className="m">{`${t("read")} →`}</span>
    </Link>
  );
}

// Journal grid card (prototype `jcCard()`); the first one is large.
export function JournalCard({ article, big }: { article: Article; big?: boolean }) {
  return (
    <Link
      className={`jc${big ? " big2" : ""}`}
      href={`/journal/${article.slug}`}
      {...bg(article.heroUrl)}
    >
      <span className="m">{article.category}</span>
      <h3 className="d">{article.title}</h3>
    </Link>
  );
}

// Product tile (prototype `ptile()`).
export function ProductTile({ product }: { product: Product }) {
  return (
    <Link className="ptl" href={`/merch/${product.slug}`}>
      <div className="pim" {...bg(product.imageUrl)}>
        {product.imageUrl ? null : <span className="m mu">{t("phs")}</span>}
        {product.soldOut ? <span className="bd2 m">{t("sold")}</span> : null}
      </div>
      <h3 className="d">{product.title}</h3>
      <div className="m mu">
        {`${money(product.price)} · ${t(`cat_${product.category}` as CopyKey)}`}
      </div>
    </Link>
  );
}

// Artist profile links (prototype `lks()`).
export function ProfileLinks({ artist }: { artist: Artist }) {
  const links = (
    [
      ["SoundCloud", artist.soundcloudUrl],
      ["YouTube", artist.youtubeUrl],
      ["Instagram", artist.instagramUrl],
    ] as const
  ).filter(([, url]) => url);
  return (
    <div className="lks m">
      {links.map(([name, url]) => (
        <a key={name} href={url} target="_blank" rel="noopener">
          {name}
        </a>
      ))}
    </div>
  );
}
