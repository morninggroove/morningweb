import { expect, test } from "@playwright/test";
import { NAV } from "../lib/nav";

test("every nav page responds and has a title", async ({ page }) => {
  for (const item of NAV) {
    const res = await page.goto(item.href);
    expect(res?.status(), item.href).toBe(200);
    await expect(page.locator("main h1")).toBeVisible();
  }
});

test("menu opens, navigates and closes", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto("/");
  const menu = page.getByRole("dialog", { name: "Menu" });
  await expect(menu).toBeHidden();
  await page.getByRole("button", { name: "Menu +" }).click();
  await expect(menu).toBeVisible();
  await menu.getByRole("link", { name: "Events" }).click();
  await expect(page).toHaveURL(/\/events$/);
  await expect(menu).toBeHidden();
});

test("Escape closes the menu", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Menu +" }).click();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog", { name: "Menu" })).toBeHidden();
});

test("cart badge reads the saved cart", async ({ page }) => {
  await page.goto("/");
  await page.evaluate(() =>
    localStorage.setItem("mg_cart", JSON.stringify([{ id: "x", size: "M", color: "", qty: 2 }])),
  );
  await page.reload();
  await expect(page.locator("#cb")).toHaveText("Cart (2)");
});

test("unknown page shows 404", async ({ page }) => {
  const res = await page.goto("/does-not-exist");
  expect(res?.status()).toBe(404);
  await expect(page.locator("main h1")).toHaveText("404");
});

test("security headers are sent on every page", async ({ request }) => {
  for (const path of ["/", "/admin/login"]) {
    const h = (await request.get(path)).headers();
    expect(h["x-content-type-options"], path).toBe("nosniff");
    expect(h["x-frame-options"], path).toBe("DENY");
    expect(h["content-security-policy"], path).toContain("frame-ancestors 'none'");
    expect(h["referrer-policy"], path).toBeTruthy();
  }
  const confirm = (await request.get("/admin/auth/confirm?token_hash=x")).headers();
  expect(confirm["referrer-policy"]).toBe("no-referrer");
  expect(confirm["cache-control"]).toContain("no-store");
});

test("the Content-Security-Policy blocks nothing the site uses", async ({ page }) => {
  await page.addInitScript(() => {
    (window as unknown as { cspViolations: string[] }).cspViolations = [];
    document.addEventListener("securitypolicyviolation", (e) =>
      (window as unknown as { cspViolations: string[] }).cspViolations.push(
        `${e.violatedDirective} ${e.blockedURI}`,
      ),
    );
  });
  for (const path of ["/", "/music", "/merch/logo-tee", "/contact", "/checkout", "/admin/login"]) {
    await page.goto(path);
    const token = page.locator('[name="cf-turnstile-response"]');
    if (await token.count()) await expect(token.first()).not.toHaveValue("", { timeout: 15_000 });
    expect(
      await page.evaluate(() => (window as unknown as { cspViolations: string[] }).cspViolations),
      path,
    ).toEqual([]);
  }
});

test("search engines get a sitemap, robots rules and structured data", async ({
  page,
  request,
}) => {
  const robots = await (await request.get("/robots.txt")).text();
  expect(robots).toContain("Disallow: /admin");
  expect(robots).toMatch(/Sitemap: .*\/sitemap\.xml/);
  const sitemap = await (await request.get("/sitemap.xml")).text();
  for (const path of [
    "/events/morning-groove-sessions",
    "/artists/artist-one",
    "/merch/logo-tee",
    "/privacy",
  ]) {
    expect(sitemap, path).toContain(`${path}</loc>`);
  }

  await page.goto("/merch/logo-tee");
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", /\/merch\/logo-tee$/);
  await expect(page.locator('meta[property="og:title"]')).toHaveAttribute(
    "content",
    "Logo Tee · Morning Groove",
  );
  await expect(page.locator('meta[property="og:image"]')).toHaveAttribute("content", /\/og\.png$/);
  const ld = JSON.parse((await page.locator('script[type="application/ld+json"]').textContent())!);
  expect(ld).toMatchObject({
    "@type": "Product",
    name: "Logo Tee",
    offers: { price: "60.00", priceCurrency: "GEL", availability: "https://schema.org/InStock" },
  });

  await page.goto("/events/island-session");
  const event = JSON.parse(
    (await page.locator('script[type="application/ld+json"]').textContent())!,
  );
  expect(event).toMatchObject({ "@type": "MusicEvent", name: "Island Session" });
  expect(Date.parse(event.startDate)).toBe(Date.parse("2026-08-15T20:00:00+04:00"));
  // Undated (TBA) events have no structured data: search engines require a start date.
  await page.goto("/events/morning-groove-sessions");
  await expect(page.locator('script[type="application/ld+json"]')).toHaveCount(0);
});

test("legal pages exist in English and Georgian, linked both ways", async ({ page }) => {
  await page.goto("/terms");
  await expect(page.getByText("4 Mtkvari Street, Mtskheta 3300, Georgia").first()).toBeVisible();
  await expect(page.locator('link[rel="alternate"][hreflang="ka"]')).toHaveAttribute(
    "href",
    /\/ka\/terms$/,
  );
  await page.getByRole("link", { name: "ქართულად" }).click();
  await expect(page).toHaveURL(/\/ka\/terms$/);
  const heading = page.getByRole("heading", { level: 1, name: "წესები და პირობები" });
  await expect(heading).toBeVisible();
  await expect(page.getByText("საქართველო, მცხეთა 3300, მტკვრის ქუჩა 4").first()).toBeVisible();
  // Georgian is never uppercased (that would switch to Mtavruli capitals).
  expect(await heading.evaluate((h) => getComputedStyle(h).textTransform)).toBe("none");
  expect(await heading.evaluate((h) => h.closest("[lang]")?.getAttribute("lang"))).toBe("ka");
  await page.getByRole("link", { name: "In English" }).click();
  await expect(page).toHaveURL(/\/terms$/);

  for (const path of ["/ka/privacy", "/ka/shipping-returns"]) {
    expect((await page.goto(path))?.status(), path).toBe(200);
  }
});
