import "server-only";
import type { RecordFormProps, RecordValues } from "@/components/admin/RecordForm";
import type { MediaRef } from "@/components/admin/ImageField";
import { mediaUrl } from "../media-url";
import { requireEditor } from "./auth";
import { SECTIONS, type SectionKey, type Variant } from "./sections";
import { formatDuration, toLocalInput } from "./time";

type Supabase = Awaited<ReturnType<typeof requireEditor>>["supabase"];
type Media = { id: string; path: string; alt: string } | null;
const ref = (m: Media): MediaRef | null =>
  m ? { id: m.id, url: mediaUrl(m.path), alt: m.alt } : null;

// Extra columns to load per section: image fields (with their files) and related rows.
const EXTRA: Record<SectionKey, string> = {
  events:
    ", poster_id_media:media!events_poster_id_fkey(id, path, alt), event_artists(artist_id, position)",
  artists: ", portrait_id_media:media!artists_portrait_id_fkey(id, path, alt)",
  music: ", cover_id_media:media!tracks_cover_id_fkey(id, path, alt)",
  journal: ", hero_id_media:media!articles_hero_id_fkey(id, path, alt)",
  partners: ", logo_id_media:media!partners_logo_id_fkey(id, path, alt)",
  products:
    ", product_images(position, media(id, path, alt)), product_variants(id, size, color, stock, sku, position)",
};

const DEFAULTS: Partial<Record<SectionKey, RecordValues>> = {
  partners: { visible: true },
  music: { kind: "session" },
  journal: { category: "interview" },
  products: { category: "tshirts", price_gel: "0" },
};

async function choices(supabase: Supabase) {
  const [artists, events] = await Promise.all([
    supabase.from("artists").select("id, name, status").order("name").throwOnError(),
    supabase
      .from("events")
      .select("id, title, starts_at")
      .order("starts_at", { ascending: false })
      .throwOnError(),
  ]);
  return {
    artists: artists.data.map((a) => ({
      id: a.id,
      label: a.status === "draft" ? `${a.name} (draft)` : a.name,
    })),
    events: events.data.map((e) => ({
      id: e.id,
      label: `${e.title}${e.starts_at ? ` · ${toLocalInput(e.starts_at).slice(0, 10)}` : ""}`,
    })),
  };
}

// Everything the edit form needs for one record (or a new one when id is null).
// Returns null when the record doesn't exist.
export async function loadRecord(
  section: SectionKey,
  id: string | null,
): Promise<RecordFormProps | null> {
  const { supabase } = await requireEditor();
  const def = SECTIONS[section];
  const { artists, events } = await choices(supabase);
  const base = { section, id, artists, events, images: {}, productImages: [], variants: [] };
  if (!id) return { ...base, values: { status: "draft", ...DEFAULTS[section] } };

  const { data, error } = await supabase
    .from(def.table)
    .select(`*${EXTRA[section]}`)
    .eq("id", id)
    .maybeSingle();
  if (error) throw new Error(error.message);
  if (!data) return null;
  const row = data as unknown as Record<string, unknown>;

  const values: RecordValues = {};
  const images: Record<string, MediaRef | null> = {};
  for (const f of def.fields) {
    const raw = row[f.name];
    switch (f.kind) {
      case "datetime":
        values[f.name] = toLocalInput(raw as string | null);
        break;
      case "duration":
        values[f.name] = formatDuration(raw as number | null);
        break;
      case "tags":
        values[f.name] = ((raw as string[]) ?? []).join(", ");
        break;
      case "checkbox":
        values[f.name] = raw === true;
        break;
      case "image":
        images[f.name] = ref(row[`${f.name}_media`] as Media);
        values[f.name] = String(raw ?? "");
        break;
      case "lineup":
        values.lineup = ((row.event_artists as { artist_id: string; position: number }[]) ?? [])
          .sort((a, b) => a.position - b.position)
          .map((x) => x.artist_id);
        break;
      case "productImages":
      case "variants":
        break;
      default:
        values[f.name] = raw === null || raw === undefined ? "" : String(raw);
    }
  }
  if (def.hasStatus) {
    values.status = String(row.status ?? "draft");
    values.publish_at = toLocalInput(row.publish_at as string | null);
  }
  const productImages = ((row.product_images as { position: number; media: Media }[]) ?? [])
    .sort((a, b) => a.position - b.position)
    .flatMap((x) => (x.media ? [ref(x.media)!] : []));
  const variants: Variant[] = (
    (row.product_variants as (Variant & { position: number; sku: string | null })[]) ?? []
  )
    .sort((a, b) => a.position - b.position)
    .map((x) => ({ id: x.id, size: x.size, color: x.color, stock: x.stock, sku: x.sku ?? "" }));

  return { ...base, values, images, productImages, variants };
}

export type ListRow = {
  id: string;
  title: string;
  slug: string;
  status: string;
  when: string;
  live: boolean;
};

export async function loadList(section: SectionKey): Promise<ListRow[]> {
  const { supabase } = await requireEditor();
  const def = SECTIONS[section];
  const cols = [
    "id",
    def.titleField,
    def.key === "partners" ? "visible" : "status, publish_at, slug",
  ];
  if (section === "events") cols.push("starts_at");
  const { data, error } = await supabase
    .from(def.table)
    .select(cols.join(", "))
    .order(section === "events" ? "starts_at" : "created_at", {
      ascending: false,
      nullsFirst: true,
    });
  if (error) throw new Error(error.message);
  return (data as unknown as Record<string, unknown>[]).map((r) => {
    const status = def.hasStatus ? String(r.status) : r.visible ? "visible" : "hidden";
    // Scheduled items show their go-live time instead (no clock reads while rendering).
    const live = status === "published" || status === "visible";
    const when =
      section === "events"
        ? r.starts_at
          ? toLocalInput(String(r.starts_at)).replace("T", " · ")
          : "TBA"
        : status === "scheduled" && r.publish_at
          ? `goes live ${toLocalInput(String(r.publish_at)).replace("T", " · ")}`
          : "";
    return {
      id: String(r.id),
      title: String(r[def.titleField] ?? ""),
      slug: String(r.slug ?? ""),
      status,
      when,
      live,
    };
  });
}
