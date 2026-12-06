"use server";

import { requireEditor } from "@/lib/admin/auth";
import { refreshTags } from "@/lib/admin/refresh";
import { slugify } from "@/lib/admin/time";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const YOUTUBE =
  /^https:\/\/(www\.)?(youtube\.com\/(watch\?v=|playlist\?list=|live\/)|youtu\.be\/)[\w-]+/i;
const suffix = () => Math.random().toString(36).slice(2, 6);

// Bulk poster upload: one DRAFT event per poster, titled from the file name. Drafts stay hidden
// until an editor adds the date and publishes them (a date is what makes an event "past").
export async function createEventFromPoster(title: string, posterId: string) {
  const { supabase } = await requireEditor();
  if (!UUID.test(posterId)) throw new Error("Invalid poster");
  const clean = title.trim().slice(0, 200) || "Untitled event";
  await supabase
    .from("events")
    .insert({
      title: clean,
      slug: `${slugify(clean).slice(0, 70).replace(/-+$/, "") || "event"}-${suffix()}`,
      poster_id: posterId,
      status: "draft",
    })
    .throwOnError();
  refreshTags(["events", "media"]);
}

// YouTube import, one per line: URL | Title | Artist | Genre (prototype format). Creates
// published DJ sets. Returns how many were added and which lines were skipped.
export async function importYouTube(text: string): Promise<{ added: number; skipped: string[] }> {
  const { supabase } = await requireEditor();
  const lines = text
    .split("\n")
    .map((l) => l.trim())
    .filter(Boolean)
    .slice(0, 100);
  const skipped: string[] = [];
  const rows = [];
  const { data: artists } = await supabase.from("artists").select("id, name").throwOnError();
  for (const [i, line] of lines.entries()) {
    const [url = "", title = "", artist = "", genre = ""] = line.split("|").map((x) => x.trim());
    if (!YOUTUBE.test(url)) {
      skipped.push(line);
      continue;
    }
    const name = (title || `Set ${i + 1}`).slice(0, 200);
    const match = artists.find((a) => a.name.toLowerCase() === artist.toLowerCase());
    rows.push({
      title: name,
      slug: `${slugify(name).slice(0, 70).replace(/-+$/, "") || "set"}-${suffix()}`,
      kind: "set" as const,
      artist_id: match?.id ?? null,
      artist_name: (match?.name ?? artist).slice(0, 120),
      genre: genre.slice(0, 80),
      youtube_url: url,
      status: "published" as const,
    });
  }
  if (rows.length) await supabase.from("tracks").insert(rows).throwOnError();
  refreshTags(["tracks"]);
  return { added: rows.length, skipped };
}
