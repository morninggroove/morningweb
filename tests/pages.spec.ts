import fs from "node:fs";
import path from "node:path";
import { expect, test } from "@playwright/test";
import { WIDTHS, openLegacySeeded, openNew } from "./helpers";

// Full-page comparison of every content page against the prototype showing the same demo data.
// Requires the local database with the seed (npm run db:reset).
const PAGES = [
  { name: "home", route: "/", hash: "home" },
  { name: "events", route: "/events", hash: "events" },
  { name: "music", route: "/music", hash: "music" },
  { name: "artists", route: "/artists", hash: "artists" },
  { name: "journal", route: "/journal", hash: "journal" },
  { name: "event", route: "/events/morning-groove-sessions", hash: "event-demo-sessions" },
  { name: "artist", route: "/artists/artist-one", hash: "artist-demo-one" },
  { name: "story", route: "/journal/in-conversation-with-artist-one", hash: "story-demo-a1" },
  { name: "booking", route: "/booking", hash: "booking" },
  { name: "partners", route: "/partners", hash: "partners" },
  { name: "contact", route: "/contact", hash: "contact" },
] as const;

for (const vp of WIDTHS) {
  test.describe(`${vp.name} ${vp.width}px`, () => {
    test.use({ viewport: { width: vp.width, height: vp.height } });

    for (const p of PAGES) {
      test(`${p.name} page matches prototype`, async ({ page }, testInfo) => {
        const name = `page-${p.name}-${vp.name}.png`;
        await openLegacySeeded(page, p.hash);
        const baseline = await page.screenshot({ fullPage: true, animations: "disabled" });
        const file = testInfo.snapshotPath(name, { kind: "screenshot" });
        fs.mkdirSync(path.dirname(file), { recursive: true });
        fs.writeFileSync(file, baseline);

        await openNew(page, p.route);
        await expect(page).toHaveScreenshot(name, {
          fullPage: true,
          animations: "disabled",
          maxDiffPixels: 0,
        });
      });
    }
  });
}
