// Captures full-page reference screenshots of every prototype page (legacy/index.html)
// at mobile, tablet and desktop widths into tests/golden/. Used as the visual target in Phase 3+.
// Reproducible from the repo, so the images are not committed.
import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { chromium } from "@playwright/test";

const pages = [
  "home",
  "events",
  "music",
  "artists",
  "journal",
  "merch",
  "cart",
  "checkout",
  "booking",
  "about",
  "partners",
  "contact",
];
const widths = [
  ["mobile", 375, 812],
  ["tablet", 768, 1024],
  ["desktop", 1440, 900],
];
const FONT_USER_AGENT =
  "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36";
const out = path.resolve("tests/golden");
const file = pathToFileURL(path.resolve("legacy/index.html")).href;

fs.mkdirSync(out, { recursive: true });
const browser = await chromium.launch();
for (const [name, width, height] of widths) {
  const ctx = await browser.newContext({ viewport: { width, height }, reducedMotion: "reduce" });
  const page = await ctx.newPage();
  // Same font files next/font bundles (see tests/helpers.ts).
  await page.route("https://fonts.googleapis.com/**", async (route) => {
    const response = await route.fetch({
      headers: { ...route.request().headers(), "user-agent": FONT_USER_AGENT },
    });
    await route.fulfill({ response });
  });
  for (const p of pages) {
    await page.goto(`${file}#${p}`);
    await page.addStyleTag({ content: ".lgt{display:none!important}" });
    await page.evaluate(() => document.fonts.ready);
    await page.screenshot({
      path: path.join(out, `${p}-${name}.png`),
      fullPage: true,
      animations: "disabled",
    });
  }
  await ctx.close();
}
await browser.close();
console.log(
  `Saved ${pages.length * widths.length} screenshots to ${path.relative(process.cwd(), out)}/`,
);
