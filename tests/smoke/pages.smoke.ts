import { expect, test } from "@playwright/test";

// Every public page opens, has its heading, loads without errors or blocked resources.
const PAGES = [
  "/",
  "/events",
  "/music",
  "/artists",
  "/journal",
  "/merch",
  "/cart",
  "/checkout",
  "/booking",
  "/about",
  "/partners",
  "/contact",
  "/privacy",
  "/terms",
  "/shipping-returns",
];

for (const path of PAGES) {
  test(`${path} works`, async ({ page }) => {
    const problems: string[] = [];
    page.on("console", (m) => m.type() === "error" && problems.push(`console: ${m.text()}`));
    page.on("pageerror", (e) => problems.push(`error: ${e.message}`));
    page.on("response", (r) => r.status() >= 400 && problems.push(`${r.status()} ${r.url()}`));
    await page.addInitScript(() =>
      document.addEventListener("securitypolicyviolation", (e) =>
        console.error(`CSP blocked ${e.violatedDirective} ${e.blockedURI}`),
      ),
    );
    const res = await page.goto(path);
    expect(res?.status()).toBe(200);
    await expect(page.locator("main h1").first()).toBeVisible();
    await page.waitForLoadState("load");
    expect(problems).toEqual([]);
  });
}

test("detail pages from the sitemap open", async ({ page, request }) => {
  const xml = await (await request.get("/sitemap.xml")).text();
  const urls = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
  // One of each kind is enough for a smoke test.
  for (const kind of ["/events/", "/artists/", "/journal/", "/merch/"]) {
    const url = urls.find((u) => new URL(u).pathname.startsWith(kind));
    if (!url) continue; // nothing published of that kind yet
    const res = await page.goto(new URL(url).pathname);
    expect(res?.status(), url).toBe(200);
    await expect(page.locator("main h1").first()).toBeVisible();
  }
});
