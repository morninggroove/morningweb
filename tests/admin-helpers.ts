import { deflateSync } from "node:zlib";
import { createClient } from "@supabase/supabase-js";
import { expect, test, type Page } from "@playwright/test";

// Direct database access with the secret key, for test setup and clean-up only.
export const db = () =>
  createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SECRET_KEY!, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

// A confirmed account; an editor when `editor` is true.
export async function ensureUser(email: string, editor: boolean): Promise<string> {
  const admin = db();
  const { data, error } = await admin.auth.admin.createUser({ email, email_confirm: true });
  let id = data.user?.id;
  if (error) {
    const { data: list } = await admin.auth.admin.listUsers({ perPage: 1000 });
    id = list.users.find((u) => u.email === email)?.id;
  }
  if (!id) throw new Error(`Could not create ${email}`);
  if (editor) await admin.from("admins").upsert({ user_id: id }).throwOnError();
  else await admin.from("admins").delete().eq("user_id", id).throwOnError();
  return id;
}

// Signs in the way an editor does, minus the inbox: a one-time link → confirm page → button.
export async function signIn(page: Page, email: string) {
  const { data, error } = await db().auth.admin.generateLink({ type: "magiclink", email });
  if (error) throw error;
  await page.goto(`/admin/auth/confirm?token_hash=${data.properties.hashed_token}&type=email`);
  await page.getByRole("button", { name: "Sign in" }).click();
}

// One editor per test worker: a new sign-in link replaces that account's previous unused one,
// so tests running in parallel must not share an account.
export const editorEmail = () => `e2e-editor-${test.info().workerIndex}@example.com`;

export async function signInAsEditor(page: Page) {
  const email = editorEmail();
  await ensureUser(email, true);
  await signIn(page, email);
  await expect(page).toHaveURL(/\/admin\/events$/);
}

// A small valid PNG (solid orange), built in code so no binary fixture is needed.
function crc32(buf: Buffer): number {
  let c = ~0;
  for (const byte of buf) {
    c ^= byte;
    for (let k = 0; k < 8; k++) c = (c >>> 1) ^ (0xedb88320 & -(c & 1));
  }
  return ~c >>> 0;
}
function chunk(type: string, data: Buffer): Buffer {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length);
  const body = Buffer.concat([Buffer.from(type, "ascii"), data]);
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(body));
  return Buffer.concat([len, body, crc]);
}
export function png(width = 40, height = 50, name = "poster.png") {
  const header = Buffer.alloc(13);
  header.writeUInt32BE(width, 0);
  header.writeUInt32BE(height, 4);
  header.set([8, 2, 0, 0, 0], 8); // 8-bit RGB
  const row = Buffer.concat([
    Buffer.from([0]),
    Buffer.alloc(width * 3, Buffer.from([255, 90, 31])),
  ]);
  const pixels = deflateSync(Buffer.concat(Array.from({ length: height }, () => row)));
  const buffer = Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    chunk("IHDR", header),
    chunk("IDAT", pixels),
    chunk("IEND", Buffer.alloc(0)),
  ]);
  return { name, mimeType: "image/png", buffer };
}

export const unique = (tag: string) =>
  `${tag} ${Date.now().toString(36)}${Math.random().toString(36).slice(2, 5)}`;

// Clean-up goes straight to the database, which the site's cache can't see; refresh it after.
export async function refreshSite() {
  const res = await fetch("http://localhost:3200/api/revalidate", {
    headers: { authorization: `Bearer ${process.env.CRON_SECRET}` },
  });
  if (!res.ok) throw new Error(`Cache refresh failed: ${res.status}`);
}

export async function removeWhere(table: string, column: string, value: string) {
  await db().from(table).delete().eq(column, value);
  await refreshSite();
}

// Saved changes are live on the next page view, or within ~3 seconds when a page was being
// re-rendered at the moment of saving (lib/admin/refresh.ts). Reload until it shows, up to 8 s.
export async function eventuallyOnPage(page: Page, path: string, check: () => Promise<void>) {
  await expect(async () => {
    await page.goto(path);
    await check();
  }).toPass({ timeout: 8_000, intervals: [500, 1000] });
}
