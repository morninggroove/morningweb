"use server";

import { redirect } from "next/navigation";
import { requireEditor } from "@/lib/admin/auth";
import { refreshTags } from "@/lib/admin/refresh";
import {
  SECTIONS,
  isSection,
  type Field,
  type SectionKey,
  type Variant,
} from "@/lib/admin/sections";
import { fromLocalInput, parseDuration, slugify } from "@/lib/admin/time";
import type { FormState } from "@/lib/forms/options";
import { reportError } from "@/lib/report";

// Saving content from the admin. Everything runs as the signed-in editor, so the database's own
// rules (RLS) apply on top of the editor check here.

type Supabase = Awaited<ReturnType<typeof requireEditor>>["supabase"];
type Row = Record<string, unknown>;

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const URL_RE = /^https?:\/\/\S+$/i;
const SLUG_RE = /^[a-z0-9]+(-[a-z0-9]+)*$/;

function refresh(section: SectionKey) {
  refreshTags([...SECTIONS[section].tags, "media"]);
}

// Reads the section's fields from the form into a database row; collects per-field errors.
function parseFields(fields: Field[], fd: FormData) {
  const row: Row = {};
  const errors: Record<string, string> = {};
  const str = (name: string) => String(fd.get(name) ?? "").trim();

  for (const f of fields) {
    const v = str(f.name);
    if (f.required && !v) {
      errors[f.name] = "Required.";
      continue;
    }
    if (f.max && v.length > f.max) {
      errors[f.name] = `At most ${f.max} characters.`;
      continue;
    }
    switch (f.kind) {
      case "text":
      case "textarea":
        row[f.name] = v;
        break;
      case "url":
        if (v && !URL_RE.test(v)) errors[f.name] = "Must start with https://";
        else row[f.name] = v || null;
        break;
      case "number": {
        const n = v === "" ? 0 : Number(v);
        if (!Number.isFinite(n) || n < 0) errors[f.name] = "Enter a number (0 or more).";
        else row[f.name] = n;
        break;
      }
      case "date":
        if (v && !/^\d{4}-\d{2}-\d{2}$/.test(v)) errors[f.name] = "Enter a date.";
        else row[f.name] = v || null;
        break;
      case "datetime":
        if (v && !fromLocalInput(v)) errors[f.name] = "Enter a date and time.";
        else row[f.name] = v ? fromLocalInput(v) : null;
        break;
      case "select":
        if (!f.options?.some(([o]) => o === v)) errors[f.name] = "Choose an option.";
        else row[f.name] = v;
        break;
      case "checkbox":
        row[f.name] = fd.get(f.name) === "on";
        break;
      case "slug":
        if (v && !SLUG_RE.test(v)) errors[f.name] = "Lowercase letters, numbers and dashes only.";
        else row[f.name] = v; // filled from the title below when empty
        break;
      case "duration":
        if (v && parseDuration(v) === null) errors[f.name] = "Use h:mm:ss, e.g. 1:12:40.";
        else row[f.name] = v ? parseDuration(v) : null;
        break;
      case "tags":
        row[f.name] = v
          .split(",")
          .map((x) => x.trim())
          .filter(Boolean)
          .slice(0, 12);
        break;
      case "image":
      case "artist":
      case "event":
        if (v && !UUID.test(v)) errors[f.name] = "Invalid choice.";
        else row[f.name] = v || null;
        break;
      // lineup, productImages and variants are saved separately after the main row
    }
  }
  return { row, errors };
}

function parseStatus(fd: FormData, row: Row, errors: Record<string, string>) {
  const status = String(fd.get("status") ?? "draft");
  if (!["draft", "scheduled", "published"].includes(status)) {
    errors.status = "Choose a status.";
    return;
  }
  const at = String(fd.get("publish_at") ?? "");
  const publishAt = at ? fromLocalInput(at) : null;
  if (status === "scheduled" && !publishAt) errors.publish_at = "Scheduled needs a publish time.";
  row.status = status;
  row.publish_at = publishAt;
}

function parseVariants(fd: FormData): Variant[] | string {
  try {
    const list = JSON.parse(String(fd.get("variants") ?? "[]")) as Variant[];
    if (!Array.isArray(list) || list.length > 60) return "Too many variants.";
    const clean = list.map((v) => ({
      id: typeof v.id === "string" && UUID.test(v.id) ? v.id : undefined,
      size: String(v.size ?? "")
        .trim()
        .slice(0, 20),
      color: String(v.color ?? "")
        .trim()
        .slice(0, 40),
      stock: Math.max(0, Math.floor(Number(v.stock) || 0)),
      sku: String(v.sku ?? "")
        .trim()
        .slice(0, 64),
    }));
    const keys = new Set(clean.map((v) => `${v.size}|${v.color}`));
    if (keys.size !== clean.length) return "Each size and colour combination can only appear once.";
    return clean;
  } catch {
    return "Variants could not be read.";
  }
}

function dbMessage(error: { code?: string; message: string }): string {
  if (error.code === "23505") return "That slug (or SKU) is already used. Choose another.";
  if (error.code === "23514") {
    if (error.message.includes("needs_link"))
      return "A published track needs a YouTube or SoundCloud link.";
    if (error.message.includes("scheduled_needs_date")) return "Scheduled needs a publish time.";
    if (error.message.includes("end_after_start")) return "The end must be after the start.";
    return "Some values are not allowed. Check the fields and try again.";
  }
  reportError("Admin save failed", error); // details stay in the server log and Sentry
  return "Could not save. Try again; if it keeps failing, contact the site developer.";
}

async function saveRelations(
  supabase: Supabase,
  section: SectionKey,
  id: string,
  fd: FormData,
  variants?: Variant[],
) {
  if (section === "events") {
    const artistIds = fd
      .getAll("lineup")
      .map(String)
      .filter((x) => UUID.test(x));
    await supabase.from("event_artists").delete().eq("event_id", id).throwOnError();
    if (artistIds.length) {
      await supabase
        .from("event_artists")
        .insert(
          [...new Set(artistIds)].map((artist_id, position) => ({
            event_id: id,
            artist_id,
            position,
          })),
        )
        .throwOnError();
    }
  }
  if (section === "products") {
    // Three photo slots, each with its own description; empty slots are skipped.
    const alts = fd.getAll("images__alt").map(String);
    const slots = fd
      .getAll("images")
      .map((x, i) => ({ id: String(x), alt: (alts[i] ?? "").trim().slice(0, 300) }));
    const filled = slots.filter((x) => UUID.test(x.id)).slice(0, 3);
    for (const x of filled)
      await supabase.from("media").update({ alt: x.alt }).eq("id", x.id).throwOnError();
    const imageIds = filled.map((x) => x.id);
    await supabase.from("product_images").delete().eq("product_id", id).throwOnError();
    if (imageIds.length) {
      await supabase
        .from("product_images")
        .insert(
          [...new Set(imageIds)].map((media_id, position) => ({
            product_id: id,
            media_id,
            position,
          })),
        )
        .throwOnError();
    }
    // Variants keep their ids, so past order lines stay linked to them.
    const list = variants ?? [];
    const { data: existing } = await supabase
      .from("product_variants")
      .select("id")
      .eq("product_id", id)
      .throwOnError();
    const keep = new Set(list.flatMap((v) => (v.id ? [v.id] : [])));
    const removed = (existing ?? []).map((x) => x.id).filter((x) => !keep.has(x));
    if (removed.length)
      await supabase.from("product_variants").delete().in("id", removed).throwOnError();
    for (const [position, v] of list.entries()) {
      const values = {
        product_id: id,
        size: v.size,
        color: v.color,
        stock: v.stock,
        sku: v.sku || null,
        position,
      };
      if (v.id)
        await supabase.from("product_variants").update(values).eq("id", v.id).throwOnError();
      else await supabase.from("product_variants").insert(values).throwOnError();
    }
  }
}

export async function saveRecord(
  sectionKey: string,
  id: string | null,
  _prev: FormState,
  fd: FormData,
): Promise<FormState> {
  if (!isSection(sectionKey) || (id !== null && !UUID.test(id))) throw new Error("Invalid request");
  const { supabase } = await requireEditor();
  const section = SECTIONS[sectionKey];
  const { row, errors } = parseFields(section.fields, fd);
  if (section.hasStatus) parseStatus(fd, row, errors);

  // Slug from the title when left empty.
  if (section.fields.some((f) => f.kind === "slug") && !row.slug) {
    row.slug = slugify(String(row[section.titleField] ?? "")) || `item-${Date.now()}`;
  }
  const variants = section.key === "products" ? parseVariants(fd) : undefined;
  if (typeof variants === "string") errors.variants = variants;

  // Image descriptions (alt text) are stored with the image.
  const altUpdates = section.fields
    .filter((f) => f.kind === "image" && row[f.name])
    .map((f) => ({
      id: row[f.name] as string,
      alt: String(fd.get(`${f.name}__alt`) ?? "")
        .trim()
        .slice(0, 300),
    }));

  if (Object.keys(errors).length) {
    return { ok: false, message: "Check the highlighted fields.", fieldErrors: errors };
  }

  // Music: the credit defaults to the chosen artist's name.
  if (section.key === "music" && !row.artist_name && row.artist_id) {
    const { data } = await supabase
      .from("artists")
      .select("name")
      .eq("id", row.artist_id as string)
      .maybeSingle();
    row.artist_name = data?.name ?? "";
  }
  if (section.key === "journal") {
    if (!row.author) row.author = "Morning Groove";
    if (!row.published_on) delete row.published_on; // database default: today
  }

  const table = supabase.from(section.table);
  const result = id
    ? await table
        .update(row as never)
        .eq("id", id)
        .select("id")
        .single()
    : await table
        .insert(row as never)
        .select("id")
        .single();
  if (result.error) return { ok: false, message: dbMessage(result.error) };
  const savedId = (result.data as { id: string }).id;

  try {
    await saveRelations(supabase, section.key, savedId, fd, variants as Variant[] | undefined);
    for (const a of altUpdates)
      await supabase.from("media").update({ alt: a.alt }).eq("id", a.id).throwOnError();
  } catch (error) {
    refresh(section.key);
    return { ok: false, message: dbMessage(error as { code?: string; message: string }) };
  }

  refresh(section.key);
  redirect(
    `/admin/${section.key}?saved=${encodeURIComponent(String(row[section.titleField] ?? ""))}`,
  );
}

export async function deleteRecord(sectionKey: string, id: string) {
  if (!isSection(sectionKey) || !UUID.test(id)) throw new Error("Invalid request");
  const { supabase } = await requireEditor();
  await supabase.from(SECTIONS[sectionKey].table).delete().eq("id", id).throwOnError();
  refresh(sectionKey);
}

// List shortcut: publish now, or take back to draft.
export async function setPublished(sectionKey: string, id: string, published: boolean) {
  if (!isSection(sectionKey) || !UUID.test(id) || !SECTIONS[sectionKey].hasStatus)
    throw new Error("Invalid request");
  const { supabase } = await requireEditor();
  await supabase
    .from(SECTIONS[sectionKey].table)
    .update({ status: published ? "published" : "draft", publish_at: null } as never)
    .eq("id", id)
    .throwOnError();
  refresh(sectionKey);
}

const UPLOAD_FOLDERS = ["events", "artists", "music", "journal", "partners", "products"];
const UPLOAD_TYPES: Record<string, string> = { webp: "image/webp", gif: "image/gif" };

// Step 1 of an image upload: a one-time upload link for a fresh path. The browser uploads with
// it directly (no session needed there), so the session cookie can stay out of reach of scripts.
export async function createUploadUrl(folder: string, ext: string) {
  if (!UPLOAD_FOLDERS.includes(folder) || !UPLOAD_TYPES[ext]) throw new Error("Invalid upload");
  const { supabase } = await requireEditor();
  const path = `${folder}/${crypto.randomUUID()}.${ext}`;
  const { data, error } = await supabase.storage.from("media").createSignedUploadUrl(path);
  if (error) throw new Error("Could not prepare the upload.");
  return { path: data.path, token: data.token, contentType: UPLOAD_TYPES[ext] };
}

// Step 2: record the uploaded file, once it's really there.
export async function createMedia(input: {
  path: string;
  alt: string;
  width: number;
  height: number;
}) {
  const { supabase } = await requireEditor();
  if (!/^[a-z]+\/[0-9a-f-]{36}\.(webp|gif)$/.test(input.path)) throw new Error("Invalid path");
  const { data: exists } = await supabase.storage.from("media").exists(input.path);
  if (!exists) throw new Error("The upload didn't arrive. Try again.");
  const { data } = await supabase
    .from("media")
    .insert({
      path: input.path,
      alt: String(input.alt).slice(0, 300),
      width: Math.round(input.width) || null,
      height: Math.round(input.height) || null,
    })
    .select("id")
    .single()
    .throwOnError();
  return data.id;
}
