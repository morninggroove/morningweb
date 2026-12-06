import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

// Automated accessibility check (axe-core, WCAG 2.2 A and AA) on every public page, at phone and
// desktop widths. Manual keyboard / screen-reader checks are listed in docs/PLAN.md.
const PAGES = [
  "/",
  "/events",
  "/events/morning-groove-sessions",
  "/music",
  "/artists",
  "/artists/artist-one",
  "/journal",
  "/journal/in-conversation-with-artist-one",
  "/merch",
  "/merch/logo-tee",
  "/cart",
  "/checkout",
  "/booking",
  "/about",
  "/partners",
  "/contact",
  "/privacy",
  "/terms",
  "/shipping-returns",
  "/ka/privacy",
  "/ka/terms",
  "/ka/shipping-returns",
  "/admin/login",
  "/does-not-exist",
];

for (const width of [375, 1440]) {
  test.describe(`${width}px`, () => {
    test.use({ viewport: { width, height: 900 } });
    for (const path of PAGES) {
      test(`${path} has no accessibility violations`, async ({ page }) => {
        await page.addInitScript(() =>
          localStorage.setItem(
            "mg_cart",
            JSON.stringify([{ id: "logo-tee", size: "M", color: "Black", qty: 1 }]),
          ),
        );
        await page.goto(path);
        await page.waitForLoadState("load");
        // Forms: wait until the spam check widget has finished (it keeps polling the network).
        const token = page.locator('[name="cf-turnstile-response"]');
        if (await token.count())
          await expect(token.first()).not.toHaveValue("", { timeout: 15_000 });
        const results = await new AxeBuilder({ page })
          .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
          // Turnstile's own iframe is Cloudflare's markup.
          .exclude("iframe[src*='challenges.cloudflare.com']")
          // Dimmed "link to be added" tiles only show while a social link is unset (demo data).
          .exclude(".ft.off")
          .analyze();
        const summary = results.violations.map(
          (v) =>
            `${v.id} (${v.impact}): ${v.help} → ${v.nodes
              .map((n) => n.target.join(" "))
              .slice(0, 5)
              .join(" | ")}`,
        );
        expect(summary, path).toEqual([]);
      });
    }
  });
}

test("keyboard: skip link jumps to the content", async ({ page }) => {
  await page.goto("/events");
  await page.keyboard.press("Tab");
  const skip = page.getByRole("link", { name: "Skip to content" });
  await expect(skip).toBeFocused();
  await expect(skip).toBeInViewport();
  await page.keyboard.press("Enter");
  await expect(page.locator("main#app")).toBeFocused();
  await page.keyboard.press("Tab");
  // The next stop is inside the page content, not the header.
  expect(await page.evaluate(() => !!document.activeElement?.closest("main"))).toBe(true);
});

test("keyboard: the menu opens with Enter and Escape returns focus to its button", async ({
  page,
}) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto("/");
  const button = page.getByRole("button", { name: "Menu +" });
  await button.focus();
  await page.keyboard.press("Enter");
  const menu = page.getByRole("dialog", { name: "Menu" });
  await expect(menu).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(menu).toBeHidden();
  await expect(button).toBeFocused();
});
