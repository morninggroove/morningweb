import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { publicClient } from "./supabase/public";
import { mediaUrl } from "./media-url";

export { mediaUrl };

// Cached reads of published content. Row level security decides what is visible.
// Each query is tagged by table so the admin (Phase 5) can refresh pages instantly with
// revalidateTag(); otherwise pages refresh hourly, which also picks up scheduled publishing.

export type Phase = "upcoming" | "past";
export type LineupArtist = { slug: string; name: string };

export type EventItem = {
  slug: string;
  title: string;
  date: string | null; // as the prototype shows it: "2026-08-15 · 20:00", null = TBA
  startsAt: string | null; // ISO, for search engines
  endsAt: string | null;
  venue: string;
  venueUrl: string;
  lineup: LineupArtist[];
  phase: Phase;
  ticketUrl: string;
  videoUrl: string;
  posterUrl: string;
  description: string;
};

export type Track = {
  slug: string;
  title: string;
  kind: "session" | "set" | "live" | "guest";
  artistName: string;
  artistSlug: string;
  genre: string;
  duration: string; // "1:12:40"
  youtubeUrl: string;
  soundcloudUrl: string;
  coverUrl: string;
};

export type Artist = {
  slug: string;
  name: string;
  genres: string; // "House, Garage"
  origin: string;
  bio: string;
  portraitUrl: string;
  soundcloudUrl: string;
  youtubeUrl: string;
  instagramUrl: string;
};

export type Article = {
  slug: string;
  category: string;
  title: string;
  subtitle: string;
  author: string;
  date: string; // "2026-01-01"
  body: string;
  heroUrl: string;
};

export type Product = {
  slug: string;
  title: string;
  category: string;
  price: number;
  soldOut: boolean;
  imageUrl: string;
};

export type Settings = { instagram: string; youtube: string; soundcloud: string; email: string };

// ───────── helpers ─────────

// The site is in Georgia, so times are shown in Tbilisi time whatever the server's timezone.
const dateParts = new Intl.DateTimeFormat("en-CA", {
  timeZone: "Asia/Tbilisi",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
  hour: "2-digit",
  minute: "2-digit",
  hourCycle: "h23",
});

export function formatEventDate(iso: string | null): string | null {
  if (!iso) return null;
  const p = Object.fromEntries(
    dateParts.formatToParts(new Date(iso)).map((x) => [x.type, x.value]),
  );
  return `${p.year}-${p.month}-${p.day} · ${p.hour}:${p.minute}`;
}

export function formatDuration(seconds: number | null): string {
  if (!seconds) return "";
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = seconds % 60;
  const mm = h ? String(m).padStart(2, "0") : String(m);
  return `${h ? `${h}:` : ""}${mm}:${String(s).padStart(2, "0")}`;
}

function fail(what: string, error: { message: string } | null): never {
  throw new Error(`Could not load ${what}: ${error?.message ?? "unknown error"}`);
}

type Media = { path: string } | null;

// ───────── events ─────────

const EVENT_COLUMNS =
  "slug, title, starts_at, ends_at, venue, venue_url, phase, ticket_url, video_url, description, created_at," +
  " poster:media!events_poster_id_fkey(path), event_artists(position, artists(slug, name))";

type EventRow = {
  slug: string;
  title: string;
  starts_at: string | null;
  ends_at: string | null;
  venue: string;
  venue_url: string | null;
  phase: string;
  ticket_url: string | null;
  video_url: string | null;
  description: string;
  created_at: string;
  poster: Media;
  event_artists: { position: number; artists: LineupArtist | null }[];
};

function toEvent(row: EventRow): EventItem {
  return {
    slug: row.slug,
    title: row.title,
    date: formatEventDate(row.starts_at),
    startsAt: row.starts_at,
    endsAt: row.ends_at,
    venue: row.venue,
    venueUrl: row.venue_url ?? "",
    lineup: [...row.event_artists]
      .sort((a, b) => a.position - b.position)
      .flatMap((x) => (x.artists ? [x.artists] : [])),
    phase: row.phase === "past" ? "past" : "upcoming",
    ticketUrl: row.ticket_url ?? "",
    videoUrl: row.video_url ?? "",
    posterUrl: mediaUrl(row.poster?.path),
    description: row.description,
  };
}

// Upcoming first (soonest first, undated last), then past (most recent first).
function eventOrder(a: EventRow, b: EventRow): number {
  if (a.phase !== b.phase) return a.phase === "upcoming" ? -1 : 1;
  const ta = a.starts_at ? Date.parse(a.starts_at) : Infinity;
  const tb = b.starts_at ? Date.parse(b.starts_at) : Infinity;
  if (ta !== tb) return a.phase === "upcoming" ? ta - tb : tb - ta;
  return a.created_at.localeCompare(b.created_at);
}

export async function getEvents(): Promise<EventItem[]> {
  "use cache";
  cacheLife("hours");
  cacheTag("events", "artists", "media");
  const { data, error } = await publicClient().from("event_listing").select(EVENT_COLUMNS);
  if (error) fail("events", error);
  return (data as unknown as EventRow[]).sort(eventOrder).map(toEvent);
}

export async function getEvent(slug: string): Promise<EventItem | null> {
  "use cache";
  cacheLife("hours");
  cacheTag("events", "artists", "media");
  const { data, error } = await publicClient()
    .from("event_listing")
    .select(EVENT_COLUMNS)
    .eq("slug", slug)
    .maybeSingle();
  if (error) fail(`event ${slug}`, error);
  return data ? toEvent(data as unknown as EventRow) : null;
}

// ───────── tracks ─────────

const TRACK_COLUMNS =
  "slug, title, kind, artist_name, genre, duration_seconds, youtube_url, soundcloud_url," +
  " artist:artists(slug), cover:media!tracks_cover_id_fkey(path)";

type TrackRow = {
  slug: string;
  title: string;
  kind: Track["kind"];
  artist_name: string;
  genre: string;
  duration_seconds: number | null;
  youtube_url: string | null;
  soundcloud_url: string | null;
  artist: { slug: string } | null;
  cover: Media;
};

function toTrack(row: TrackRow): Track {
  return {
    slug: row.slug,
    title: row.title,
    kind: row.kind,
    artistName: row.artist_name,
    artistSlug: row.artist?.slug ?? "",
    genre: row.genre,
    duration: formatDuration(row.duration_seconds),
    youtubeUrl: row.youtube_url ?? "",
    soundcloudUrl: row.soundcloud_url ?? "",
    coverUrl: mediaUrl(row.cover?.path),
  };
}

export async function getTracks(): Promise<Track[]> {
  "use cache";
  cacheLife("hours");
  cacheTag("tracks", "artists", "media");
  const { data, error } = await publicClient()
    .from("tracks")
    .select(TRACK_COLUMNS)
    .order("recorded_on", { ascending: false, nullsFirst: false })
    .order("created_at", { ascending: false });
  if (error) fail("tracks", error);
  return (data as unknown as TrackRow[]).map(toTrack);
}

// ───────── artists ─────────

const ARTIST_COLUMNS =
  "slug, name, genres, origin, bio, soundcloud_url, youtube_url, instagram_url," +
  " portrait:media!artists_portrait_id_fkey(path)";

type ArtistRow = {
  slug: string;
  name: string;
  genres: string[];
  origin: string;
  bio: string;
  soundcloud_url: string | null;
  youtube_url: string | null;
  instagram_url: string | null;
  portrait: Media;
};

function toArtist(row: ArtistRow): Artist {
  return {
    slug: row.slug,
    name: row.name,
    genres: row.genres.join(", "),
    origin: row.origin,
    bio: row.bio,
    portraitUrl: mediaUrl(row.portrait?.path),
    soundcloudUrl: row.soundcloud_url ?? "",
    youtubeUrl: row.youtube_url ?? "",
    instagramUrl: row.instagram_url ?? "",
  };
}

export async function getArtists(): Promise<Artist[]> {
  "use cache";
  cacheLife("hours");
  cacheTag("artists", "media");
  const { data, error } = await publicClient()
    .from("artists")
    .select(ARTIST_COLUMNS)
    .order("position")
    .order("name");
  if (error) fail("artists", error);
  return (data as unknown as ArtistRow[]).map(toArtist);
}

export async function getArtist(slug: string): Promise<Artist | null> {
  "use cache";
  cacheLife("hours");
  cacheTag("artists", "media");
  const { data, error } = await publicClient()
    .from("artists")
    .select(ARTIST_COLUMNS)
    .eq("slug", slug)
    .maybeSingle();
  if (error) fail(`artist ${slug}`, error);
  return data ? toArtist(data as unknown as ArtistRow) : null;
}

// ───────── journal ─────────

const ARTICLE_COLUMNS =
  "slug, category, title, subtitle, author, published_on, body, hero:media!articles_hero_id_fkey(path)";

type ArticleRow = {
  slug: string;
  category: string;
  title: string;
  subtitle: string;
  author: string;
  published_on: string;
  body: string;
  hero: Media;
};

function toArticle(row: ArticleRow): Article {
  return {
    slug: row.slug,
    category: row.category,
    title: row.title,
    subtitle: row.subtitle,
    author: row.author,
    date: row.published_on,
    body: row.body,
    heroUrl: mediaUrl(row.hero?.path),
  };
}

export async function getArticles(): Promise<Article[]> {
  "use cache";
  cacheLife("hours");
  cacheTag("articles", "media");
  const { data, error } = await publicClient()
    .from("articles")
    .select(ARTICLE_COLUMNS)
    .order("published_on", { ascending: false })
    .order("created_at", { ascending: false });
  if (error) fail("articles", error);
  return (data as unknown as ArticleRow[]).map(toArticle);
}

// ───────── merch ─────────

type ProductRow = {
  slug: string;
  title: string;
  category: string;
  price_gel: number;
  product_variants: { in_stock: boolean }[];
  product_images: { position: number; media: Media }[];
};

export async function getProducts(): Promise<Product[]> {
  "use cache";
  cacheLife("hours");
  cacheTag("products", "media");
  // Visitors may only read these variant columns (stock counts are private).
  const { data, error } = await publicClient()
    .from("products")
    .select(
      "slug, title, category, price_gel, product_variants(in_stock), product_images(position, media(path))",
    )
    .order("position")
    .order("title");
  if (error) fail("products", error);
  return (data as unknown as ProductRow[]).map((row) => {
    const first = [...row.product_images].sort((a, b) => a.position - b.position)[0];
    return {
      slug: row.slug,
      title: row.title,
      category: row.category,
      price: Number(row.price_gel),
      soldOut: row.product_variants.length > 0 && !row.product_variants.some((v) => v.in_stock),
      imageUrl: mediaUrl(first?.media?.path),
    };
  });
}

// ───────── settings ─────────

export async function getSettings(): Promise<Settings> {
  "use cache";
  cacheLife("hours");
  cacheTag("settings");
  const { data, error } = await publicClient().from("site_settings").select("key, value");
  if (error) fail("settings", error);
  const byKey = Object.fromEntries(data.map((r) => [r.key, r.value as Record<string, unknown>]));
  const str = (v: unknown) => (typeof v === "string" ? v : "");
  return {
    instagram: str(byKey.social?.instagram),
    youtube: str(byKey.social?.youtube),
    soundcloud: str(byKey.social?.soundcloud),
    email: str(byKey.contact?.email),
  };
}

// ───────── partners ─────────

export type Partner = { name: string; url: string };

export async function getPartners(): Promise<Partner[]> {
  "use cache";
  cacheLife("hours");
  cacheTag("partners");
  const { data, error } = await publicClient()
    .from("partners")
    .select("name, url")
    .order("position")
    .order("name");
  if (error) fail("partners", error);
  return data.map((p) => ({ name: p.name, url: p.url ?? "" }));
}

// ───────── shop ─────────

export type VariantOption = { size: string; color: string; inStock: boolean };
export type ProductDetail = Product & { body: string; images: string[]; variants: VariantOption[] };

type CatalogRow = ProductRow & {
  body: string;
  product_variants: { size: string; color: string; in_stock: boolean; position: number }[];
};

// The whole published catalogue (small), used by the shop, product, cart and checkout pages.
export async function getCatalog(): Promise<ProductDetail[]> {
  "use cache";
  cacheLife("hours");
  cacheTag("products", "media");
  const { data, error } = await publicClient()
    .from("products")
    .select(
      "slug, title, category, price_gel, body, product_variants(size, color, in_stock, position), product_images(position, media(path))",
    )
    .order("position")
    .order("title");
  if (error) fail("catalog", error);
  return (data as unknown as CatalogRow[]).map((row) => {
    const variants = [...row.product_variants]
      .sort((a, b) => a.position - b.position)
      .map((v) => ({ size: v.size, color: v.color, inStock: v.in_stock }));
    const images = [...row.product_images]
      .sort((a, b) => a.position - b.position)
      .flatMap((x) => (x.media ? [mediaUrl(x.media.path)] : []));
    return {
      slug: row.slug,
      title: row.title,
      category: row.category,
      price: Number(row.price_gel),
      soldOut: !variants.some((v) => v.inStock),
      imageUrl: images[0] ?? "",
      body: row.body,
      images,
      variants,
    };
  });
}
