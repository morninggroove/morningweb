// What each admin section edits. Plain data, shared by the forms (browser) and the save action
// (server). Mirrors the prototype's admin field list (`SC`), English only.

export type Option = readonly [value: string, label: string];

export type Field = {
  name: string; // form field and database column
  label: string;
  kind:
    | "text"
    | "textarea"
    | "url"
    | "number"
    | "date"
    | "datetime" // Tbilisi time
    | "select"
    | "checkbox"
    | "slug" // created from the title when left empty
    | "duration" // h:mm:ss, stored as seconds
    | "tags" // comma separated, stored as an array
    | "image" // media id, uploaded in the form
    | "artist" // optional artist
    | "event" // optional event
    | "lineup" // ordered artists (events only)
    | "productImages" // up to 3 images (products only)
    | "variants"; // size / colour / stock rows (products only)
  required?: boolean;
  max?: number;
  options?: readonly Option[];
  hint?: string;
  rows?: number;
};

export type SectionKey = "events" | "artists" | "music" | "journal" | "partners" | "products";

export type Section = {
  key: SectionKey;
  label: string;
  singular: string;
  table: "events" | "artists" | "tracks" | "articles" | "partners" | "products";
  titleField: string;
  hasStatus: boolean; // draft / scheduled / published
  tags: string[]; // cache tags refreshed on save (lib/content.ts)
  publicPath?: (slug: string) => string;
  fields: Field[];
};

const status: Field[] = []; // status + publish date are rendered by the form for hasStatus sections

const SLUG_HINT = "Web address part. Leave empty to create it from the title.";

export const SECTIONS: Record<SectionKey, Section> = {
  events: {
    key: "events",
    label: "Events",
    singular: "event",
    table: "events",
    titleField: "title",
    hasStatus: true,
    tags: ["events"],
    publicPath: (slug) => `/events/${slug}`,
    fields: [
      { name: "title", label: "Title", kind: "text", required: true, max: 200 },
      { name: "slug", label: "Slug", kind: "slug", hint: SLUG_HINT },
      {
        name: "starts_at",
        label: "Starts (Tbilisi time)",
        kind: "datetime",
        hint: "Leave empty while the date is to be announced (shown as TBA). Events move to Past by themselves after the date.",
      },
      { name: "ends_at", label: "Ends (optional)", kind: "datetime" },
      { name: "venue", label: "Venue / place", kind: "text", max: 200 },
      { name: "venue_url", label: "Venue link", kind: "url" },
      { name: "lineup", label: "Lineup", kind: "lineup" },
      { name: "description", label: "Description", kind: "textarea", max: 20000, rows: 8 },
      { name: "poster_id", label: "Poster", kind: "image" },
      { name: "ticket_url", label: "Ticket link", kind: "url" },
      { name: "video_url", label: "Video link", kind: "url" },
      ...status,
    ],
  },
  artists: {
    key: "artists",
    label: "Artists",
    singular: "artist",
    table: "artists",
    titleField: "name",
    hasStatus: true,
    tags: ["artists"],
    publicPath: (slug) => `/artists/${slug}`,
    fields: [
      { name: "name", label: "Name", kind: "text", required: true, max: 120 },
      { name: "slug", label: "Slug", kind: "slug", hint: SLUG_HINT },
      { name: "origin", label: "Origin", kind: "text", max: 120 },
      {
        name: "genres",
        label: "Genres",
        kind: "tags",
        hint: "Separate with commas, e.g. House, Garage",
      },
      { name: "bio", label: "Biography", kind: "textarea", max: 10000, rows: 8 },
      { name: "bio_short", label: "Short bio (optional)", kind: "textarea", max: 300, rows: 3 },
      { name: "portrait_id", label: "Portrait", kind: "image" },
      { name: "soundcloud_url", label: "SoundCloud", kind: "url" },
      { name: "youtube_url", label: "YouTube", kind: "url" },
      { name: "instagram_url", label: "Instagram", kind: "url" },
      { name: "position", label: "Order", kind: "number", hint: "Lower numbers are shown first." },
    ],
  },
  music: {
    key: "music",
    label: "Music",
    singular: "track",
    table: "tracks",
    titleField: "title",
    hasStatus: true,
    tags: ["tracks"],
    fields: [
      { name: "title", label: "Title", kind: "text", required: true, max: 200 },
      { name: "slug", label: "Slug", kind: "slug", hint: SLUG_HINT },
      {
        name: "kind",
        label: "Type",
        kind: "select",
        options: [
          ["session", "Session"],
          ["set", "DJ set"],
          ["live", "Live"],
          ["guest", "Guest mix"],
        ],
      },
      { name: "artist_id", label: "Artist", kind: "artist" },
      {
        name: "artist_name",
        label: "Credit",
        kind: "text",
        max: 120,
        hint: "Name shown on the track. Leave empty to use the artist above; fill in for guests without a profile.",
      },
      { name: "event_id", label: "Recorded at event (optional)", kind: "event" },
      { name: "genre", label: "Genre", kind: "text", max: 80 },
      {
        name: "duration_seconds",
        label: "Duration",
        kind: "duration",
        hint: "h:mm:ss, e.g. 1:12:40",
      },
      {
        name: "youtube_url",
        label: "YouTube link",
        kind: "url",
        hint: "A YouTube or SoundCloud link is needed to publish.",
      },
      { name: "soundcloud_url", label: "SoundCloud link", kind: "url" },
      { name: "cover_id", label: "Cover", kind: "image" },
      { name: "description", label: "Description", kind: "textarea", max: 10000, rows: 4 },
      { name: "recorded_on", label: "Recorded on", kind: "date" },
    ],
  },
  journal: {
    key: "journal",
    label: "Journal",
    singular: "story",
    table: "articles",
    titleField: "title",
    hasStatus: true,
    tags: ["articles"],
    publicPath: (slug) => `/journal/${slug}`,
    fields: [
      { name: "title", label: "Title", kind: "text", required: true, max: 200 },
      { name: "slug", label: "Slug", kind: "slug", hint: SLUG_HINT },
      {
        name: "category",
        label: "Category",
        kind: "select",
        options: [
          ["interview", "Interview"],
          ["artist_story", "Artist story"],
          ["culture", "Culture"],
          ["photography", "Photography"],
          ["locations", "Locations"],
          ["report", "Report"],
          ["opinion", "Opinion"],
        ],
      },
      { name: "subtitle", label: "Subtitle", kind: "text", max: 300 },
      {
        name: "author",
        label: "Author",
        kind: "text",
        max: 120,
        hint: "Defaults to Morning Groove.",
      },
      { name: "published_on", label: "Date shown", kind: "date", hint: "Defaults to today." },
      { name: "hero_id", label: "Main image", kind: "image" },
      { name: "artist_id", label: "About artist (optional)", kind: "artist" },
      { name: "body", label: "Text", kind: "textarea", max: 100000, rows: 16 },
    ],
  },
  partners: {
    key: "partners",
    label: "Partners",
    singular: "partner",
    table: "partners",
    titleField: "name",
    hasStatus: false,
    tags: ["partners"],
    fields: [
      { name: "name", label: "Name", kind: "text", required: true, max: 120 },
      { name: "url", label: "Website", kind: "url" },
      { name: "logo_id", label: "Logo", kind: "image" },
      { name: "visible", label: "Show on the Partners page", kind: "checkbox" },
      { name: "position", label: "Order", kind: "number", hint: "Lower numbers are shown first." },
    ],
  },
  products: {
    key: "products",
    label: "Products",
    singular: "product",
    table: "products",
    titleField: "title",
    hasStatus: true,
    tags: ["products"],
    fields: [
      { name: "title", label: "Name", kind: "text", required: true, max: 160 },
      { name: "slug", label: "Slug", kind: "slug", hint: SLUG_HINT },
      {
        name: "category",
        label: "Category",
        kind: "select",
        options: [
          ["tshirts", "T-Shirts"],
          ["hoodies", "Hoodies"],
          ["caps", "Caps"],
          ["totes", "Tote Bags"],
          ["limited", "Limited Editions"],
          ["acc", "Accessories"],
        ],
      },
      { name: "price_gel", label: "Price (₾)", kind: "number", required: true },
      { name: "body", label: "Description", kind: "textarea", max: 10000, rows: 6 },
      { name: "images", label: "Photos (up to 3, first is the main one)", kind: "productImages" },
      { name: "variants", label: "Sizes, colours and stock", kind: "variants" },
      { name: "position", label: "Order", kind: "number", hint: "Lower numbers are shown first." },
    ],
  },
};

export const SECTION_KEYS = Object.keys(SECTIONS) as SectionKey[];
export const isSection = (s: string): s is SectionKey => s in SECTIONS;

export const STATUS_OPTIONS: readonly Option[] = [
  ["draft", "Draft (hidden)"],
  ["scheduled", "Scheduled (goes live at the publish time)"],
  ["published", "Published"],
];

export type Variant = { id?: string; size: string; color: string; stock: number; sku: string };
