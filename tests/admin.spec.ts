import { expect, test } from "@playwright/test";
import {
  db,
  editorEmail,
  ensureUser,
  eventuallyOnPage,
  png,
  refreshSite,
  removeWhere,
  signIn,
  signInAsEditor,
  unique,
} from "./admin-helpers";

// The admin, end to end on the production build: sign-in rules, editing content with uploads,
// and that saved changes appear on the public site straight away.

test("signed-out visitors are sent to sign in", async ({ page }) => {
  await page.goto("/admin/music");
  await expect(page).toHaveURL(/\/admin\/login$/);
  await expect(page.getByRole("button", { name: "Email me a sign-in link" })).toBeVisible();
});

test("the sign-in form gives the same answer for unknown addresses", async ({ page }) => {
  await page.goto("/admin/login");
  await expect(page.locator('[name="cf-turnstile-response"]')).not.toHaveValue("", {
    timeout: 15_000,
  });
  await page.getByLabel("Editor email").fill(`nobody-${Date.now()}@example.com`);
  await page.getByRole("button", { name: "Email me a sign-in link" }).click();
  await expect(page.getByRole("status")).toHaveText(
    "If this address belongs to an editor, a sign-in link is on its way. Check your inbox.",
  );
});

test("signed-in accounts that are not editors are refused", async ({ page }) => {
  await ensureUser("e2e-visitor@example.com", false);
  await signIn(page, "e2e-visitor@example.com");
  await expect(page).toHaveURL(/\/admin\/login\?denied=1$/);
  await expect(page.getByText("This account is not an editor.")).toBeVisible();
  await page.goto("/admin/inbox/messages");
  await expect(page).toHaveURL(/\/admin\/login\?denied=1$/);
});

test("a used sign-in link doesn't work twice", async ({ page }) => {
  await ensureUser(editorEmail(), true);
  const { data } = await db().auth.admin.generateLink({
    type: "magiclink",
    email: editorEmail(),
  });
  const link = `/admin/auth/confirm?token_hash=${data.properties!.hashed_token}&type=email`;
  await page.goto(link);
  await page.getByRole("button", { name: "Sign in" }).click();
  await expect(page).toHaveURL(/\/admin\/events$/);
  await page.context().clearCookies();
  await page.goto(link);
  await page.getByRole("button", { name: "Sign in" }).click();
  await expect(page.getByRole("status")).toHaveText(
    "This sign-in link is invalid or has expired. Request a new one.",
  );
});

test("an artist: draft with portrait, hidden, then published and live at once", async ({
  page,
}) => {
  const name = unique("E2E Artist");
  try {
    await signInAsEditor(page);
    await page.goto("/admin/artists/new");
    await page.getByLabel("Name *").fill(name);
    await page.getByLabel("Genres").fill("House, Disco");
    await page.getByLabel("Biography").fill("Made by a test.");
    await page.getByLabel("Upload image").setInputFiles(png());
    await expect(page.getByText("✓ poster.png")).toBeVisible();
    await page.getByLabel("Image description (for screen readers)").fill("Orange test portrait");
    await page.getByRole("button", { name: "Save" }).click();
    await expect(page.getByText(`Saved: “${name}”.`)).toBeVisible();

    await page.goto("/artists");
    await expect(page.getByText(name)).toHaveCount(0);

    await page.goto("/admin/artists");
    const row = page.locator(".ar2", { hasText: name });
    await row.getByRole("button", { name: "Publish" }).click();
    await expect(row.getByRole("button", { name: "Unpublish" })).toBeVisible();

    await eventuallyOnPage(page, "/artists", () =>
      expect(page.locator("a.ar", { hasText: name })).toBeVisible({ timeout: 1000 }),
    );
    const { data } = await db()
      .from("artists")
      .select("slug, portrait:media!artists_portrait_id_fkey(alt)")
      .eq("name", name)
      .single();
    expect(data!.portrait).toEqual({ alt: "Orange test portrait" });
    await page.goto(`/artists/${data!.slug}`);
    await expect(page.locator("main h1")).toHaveText(name);
    expect(await page.locator(".hd").getAttribute("style")).toContain(
      "/storage/v1/object/public/media/artists/",
    );
  } finally {
    await removeWhere("artists", "name", name);
  }
});

test("an event: lineup order, Tbilisi time, scheduled in the past shows at once", async ({
  page,
}) => {
  const title = unique("E2E Event");
  try {
    await signInAsEditor(page);
    await page.goto("/admin/events/new");
    await page.getByLabel("Title *").fill(title);
    await page.getByLabel("Starts (Tbilisi time)").fill("2027-03-14T22:00");
    await page.getByLabel("Venue / place").fill("Test Hall");
    await page.getByLabel("Add artist").selectOption({ label: "Artist Two" });
    await page.getByLabel("Add artist").selectOption({ label: "Artist One" });
    await page.getByRole("button", { name: "Move Artist One up" }).click();
    await page.getByLabel("Status").selectOption("scheduled");
    await page.getByLabel("Publish at (Tbilisi time, for Scheduled)").fill("2026-01-01T10:00");
    await page.getByRole("button", { name: "Save" }).click();
    await expect(page.getByText(`Saved: “${title}”.`)).toBeVisible();

    const { data } = await db().from("events").select("starts_at").eq("title", title).single();
    expect(new Date(data!.starts_at!).toISOString()).toBe("2027-03-14T18:00:00.000Z");

    const poster = page.locator(".pst", { hasText: title });
    await eventuallyOnPage(page, "/events", () => expect(poster).toBeVisible({ timeout: 1000 }));
    await expect(poster).toContainText("2027-03-14 · 22:00 · Test Hall");
    await expect(poster).toContainText("Artist One, Artist Two");
  } finally {
    await removeWhere("events", "title", title);
  }
});

test("the editor explains what's missing", async ({ page }) => {
  await signInAsEditor(page);
  await page.goto("/admin/events/new");
  await page.getByLabel("Status").selectOption("scheduled");
  await page.getByRole("button", { name: "Save" }).click();
  await expect(page.locator("#aer")).toHaveText("Check the highlighted fields.");
  await expect(page.getByText("Required.")).toBeVisible();
  await expect(page.getByText("Scheduled needs a publish time.")).toBeVisible();
});

test("a product with a sold-out variant shows as sold out on the homepage", async ({ page }) => {
  const title = unique("E2E Tee");
  try {
    await signInAsEditor(page);
    await page.goto("/admin/products/new");
    await page.getByLabel("Name *").fill(title);
    await page.getByLabel("Price (₾) *").fill("55");
    await page.getByLabel("Size", { exact: true }).fill("M");
    await page.getByLabel("Colour", { exact: true }).fill("Black");
    await page.getByLabel("Stock", { exact: true }).fill("0");
    await page.getByLabel("Order").fill("0");
    await page.getByLabel("Status").selectOption("published");
    await page.getByRole("button", { name: "Save" }).click();
    await expect(page.getByText(`Saved: “${title}”.`)).toBeVisible();

    const tile = page.locator(".ptl", { hasText: title });
    await eventuallyOnPage(page, "/", () => expect(tile).toBeVisible({ timeout: 1000 }));
    await expect(tile).toContainText("Sold out");
    await expect(tile).toContainText("55 ₾ · T-Shirts");
  } finally {
    await removeWhere("products", "title", title);
  }
});

test("settings: a new Instagram link appears in the footer", async ({ page }) => {
  const url = `https://instagram.com/e2e-${Date.now()}`;
  const { data: before } = await db()
    .from("site_settings")
    .select("value")
    .eq("key", "social")
    .single();
  try {
    await signInAsEditor(page);
    await page.goto("/admin/settings");
    await page.getByLabel("Instagram link").fill(url);
    await page.getByRole("button", { name: "Save" }).click();
    await expect(page.getByRole("status")).toHaveText("Saved. The site shows the new links now.");
    await eventuallyOnPage(page, "/about", () =>
      expect(page.locator(`footer a[href="${url}"]`)).toHaveText("Instagram ↗", { timeout: 1000 }),
    );
  } finally {
    await db().from("site_settings").update({ value: before!.value }).eq("key", "social");
    await refreshSite();
  }
});

test("inbox: status, CSV export and delete", async ({ page }) => {
  const name = unique("E2E Sender");
  await db()
    .from("messages")
    .insert({ name, email: "sender@example.com", message: "=1+1 hello", purpose: "media" });
  try {
    await signInAsEditor(page);
    await page.goto("/admin/inbox/messages");
    const item = page.locator(".ar2", { hasText: name });
    await item.getByLabel("Status").selectOption("handled");
    await expect
      .poll(
        async () =>
          (await db().from("messages").select("status").eq("name", name).single()).data?.status,
      )
      .toBe("handled");

    const csv = await (await page.request.get("/admin/export/messages")).text();
    expect(csv).toContain(name);
    expect(csv).toContain("'=1+1 hello"); // formulas are neutralised for spreadsheets

    page.once("dialog", (d) => d.accept());
    await item.getByRole("button", { name: "Delete" }).click();
    await expect(page.locator(".ar2", { hasText: name })).toHaveCount(0);
  } finally {
    await removeWhere("messages", "name", name);
  }
});

test("CSV export needs an editor", async ({ request }) => {
  const res = await request.get("/admin/export/messages", { maxRedirects: 0 });
  expect(res.status()).toBe(307);
  expect(res.headers().location).toContain("/admin/login");
});

test("YouTube import adds valid links and leaves the rest", async ({ page }) => {
  const title = unique("E2E Set");
  try {
    await signInAsEditor(page);
    await page.goto("/admin/music");
    await page
      .getByLabel("Add YouTube sets, one per line: URL | Title | Artist | Genre")
      .fill(
        `https://www.youtube.com/watch?v=abc123 | ${title} | Artist Two | House\nnot a link | Nope`,
      );
    await page.getByRole("button", { name: "Import sets" }).click();
    await expect(page.getByText("Added 1. 1 line(s) skipped")).toBeVisible();
    await eventuallyOnPage(page, "/music", () =>
      expect(page.locator(".mc", { hasText: title })).toContainText("Artist Two", {
        timeout: 1000,
      }),
    );
  } finally {
    await removeWhere("tracks", "title", title);
  }
});

test("bulk posters become draft events", async ({ page }) => {
  const stamp = Date.now().toString(36);
  try {
    await signInAsEditor(page);
    await page.goto("/admin/events");
    await page.waitForLoadState("networkidle"); // the file input's handler is attached on hydration
    await page
      .getByLabel(/Add past-event posters/)
      .setInputFiles([png(40, 50, `e2e-night-${stamp}.png`), png(40, 50, `e2e-day-${stamp}.png`)]);
    await expect(page.getByText("Added 2 draft events.")).toBeVisible();
    await expect(page.locator(".ar2", { hasText: `e2e night ${stamp}` })).toContainText("Draft");
  } finally {
    await db().from("events").delete().like("title", `e2e % ${stamp}`);
    await refreshSite();
  }
});

test("the session cookie can't be read by page scripts", async ({ page, context }) => {
  await signInAsEditor(page);
  const session = (await context.cookies()).filter((c) => c.name.startsWith("sb-"));
  expect(session.length).toBeGreaterThan(0);
  for (const c of session) {
    expect(c.httpOnly, c.name).toBe(true);
    expect(c.sameSite, c.name).toBe("Lax");
  }
  expect(await page.evaluate(() => document.cookie)).not.toContain("sb-");
});

test("Supabase's sign-in API refuses requests without the spam check", async () => {
  const res = await fetch(`${process.env.NEXT_PUBLIC_SUPABASE_URL}/auth/v1/otp`, {
    method: "POST",
    headers: {
      apikey: process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ email: editorEmail(), create_user: false }),
  });
  expect(res.status).toBe(400);
  expect(((await res.json()) as { error_code?: string }).error_code).toBe("captcha_failed");
});
