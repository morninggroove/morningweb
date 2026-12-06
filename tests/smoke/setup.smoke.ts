import { expect, test } from "@playwright/test";

// Domain, HTTPS, headers, search engine files and the protected routes.
const base = new URL(process.env.SMOKE_URL!);
const live = !/vercel\.app$|localhost/.test(base.hostname);

test("served over HTTPS with security headers", async ({ request }) => {
  expect(base.protocol).toBe("https:");
  const h = (await request.get("/")).headers();
  expect(h["strict-transport-security"]).toContain("max-age=");
  expect(h["content-security-policy"]).toContain("frame-ancestors 'none'");
  expect(h["content-security-policy"]).toContain("upgrade-insecure-requests");
  expect(h["x-content-type-options"]).toBe("nosniff");
});

test("http and www redirect to the main address", async ({ request }) => {
  test.skip(!live, "only on the real domain");
  const http = await request.get(`http://${base.host}/`, { maxRedirects: 0 });
  expect([301, 307, 308]).toContain(http.status());
  expect(http.headers().location).toMatch(new RegExp(`^https://${base.host}/?$`));
  const other = base.hostname.startsWith("www.") ? base.hostname.slice(4) : `www.${base.hostname}`;
  const www = await request.get(`https://${other}/`, { maxRedirects: 0 });
  expect([301, 307, 308]).toContain(www.status());
  expect(www.headers().location).toMatch(new RegExp(`^https://${base.host}/?$`));
});

test("robots.txt and sitemap.xml point at this domain", async ({ request }) => {
  const robots = await (await request.get("/robots.txt")).text();
  if (live) {
    expect(robots).toContain("Allow: /");
    expect(robots).toContain(`Sitemap: ${base.origin}/sitemap.xml`);
  } else {
    expect(robots).toContain("Disallow: /"); // previews stay out of search engines
  }
  const sitemap = await (await request.get("/sitemap.xml")).text();
  expect(sitemap).toContain(`<loc>${base.origin}/events</loc>`);
});

test("share previews use absolute addresses on this domain", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator('meta[property="og:image"]')).toHaveAttribute(
    "content",
    new RegExp(`^${base.origin}/`),
  );
  const ogImage = await page.locator('meta[property="og:image"]').getAttribute("content");
  expect((await page.request.get(ogImage!)).status()).toBe(200);
});

test("the spam check issues a token on the live domain", async ({ page }) => {
  await page.goto("/contact");
  await expect(page.locator('[name="cf-turnstile-response"]').first()).not.toHaveValue("", {
    timeout: 20_000,
  });
});

test("admin is protected", async ({ page, request }) => {
  await page.goto("/admin/events");
  await expect(page).toHaveURL(/\/admin\/login$/);
  await expect(page.getByRole("button", { name: "Email me a sign-in link" })).toBeVisible();
  expect((await request.get("/api/revalidate")).status()).toBe(401);
  expect((await request.get("/admin/export/orders", { maxRedirects: 0 })).status()).not.toBe(200);
});
