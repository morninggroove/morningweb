import fs from "node:fs";
import path from "node:path";
import { expect, test } from "@playwright/test";
import { WIDTHS, openLegacy, openNew } from "./helpers";

// Pixel-compares the new header, menu overlay and footer against the prototype at three widths.
// The prototype screenshot is taken fresh each run and used as the baseline, so nothing is stored.
for (const vp of WIDTHS) {
  test.describe(`${vp.name} ${vp.width}px`, () => {
    test.use({ viewport: { width: vp.width, height: vp.height } });

    for (const part of ["header", "footer", "menu"] as const) {
      test(`${part} matches prototype`, async ({ page }, testInfo) => {
        const name = `${part}-${vp.name}.png`;
        const pick = () => (part === "menu" ? page.locator("#ov") : page.locator(part));

        await openLegacy(page, "about");
        if (part === "menu") await page.locator("[data-a=menu]").click();
        const baseline = await pick().screenshot({ animations: "disabled" });
        const file = testInfo.snapshotPath(name, { kind: "screenshot" });
        fs.mkdirSync(path.dirname(file), { recursive: true });
        fs.writeFileSync(file, baseline);

        await openNew(page, "/about");
        if (part === "menu") await page.getByRole("button", { name: "Menu +" }).click();
        await expect(pick()).toHaveScreenshot(name, {
          animations: "disabled",
          maxDiffPixelRatio: 0.002,
        });
      });
    }

    test("about page matches prototype", async ({ page }, testInfo) => {
      const name = `about-${vp.name}.png`;
      await openLegacy(page, "about");
      const baseline = await page.screenshot({ fullPage: true, animations: "disabled" });
      const file = testInfo.snapshotPath(name, { kind: "screenshot" });
      fs.mkdirSync(path.dirname(file), { recursive: true });
      fs.writeFileSync(file, baseline);

      await openNew(page, "/about");
      await expect(page).toHaveScreenshot(name, {
        fullPage: true,
        animations: "disabled",
        maxDiffPixelRatio: 0.002,
      });
    });
  });
}

// Homepage first screen: hero with sun, ring, square, half-circle and headline.
for (const vp of WIDTHS) {
  test(`home hero matches prototype at ${vp.width}px`, async ({ page }, testInfo) => {
    await page.setViewportSize({ width: vp.width, height: vp.height });
    const name = `hero-${vp.name}.png`;
    await openLegacy(page, "home");
    const baseline = await page.screenshot({ animations: "disabled" });
    const file = testInfo.snapshotPath(name, { kind: "screenshot" });
    fs.mkdirSync(path.dirname(file), { recursive: true });
    fs.writeFileSync(file, baseline);

    await openNew(page, "/");
    await expect(page).toHaveScreenshot(name, { animations: "disabled", maxDiffPixelRatio: 0.002 });
  });
}
