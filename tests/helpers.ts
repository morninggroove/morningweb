import path from "node:path";
import { pathToFileURL } from "node:url";
import type { Page } from "@playwright/test";

export const WIDTHS = [
  { name: "mobile", width: 375, height: 812 },
  { name: "tablet", width: 768, height: 1024 },
  { name: "desktop", width: 1440, height: 900 },
] as const;

const legacyFile = pathToFileURL(path.resolve(__dirname, "../legacy/index.html")).href;

// The prototype, opened from legacy/index.html, with the removed EN / GE toggle hidden.
export async function openLegacy(page: Page, hash: string) {
  await page.goto(`${legacyFile}#${hash}`);
  await page.addStyleTag({ content: ".lgt{display:none!important}" });
  await page.evaluate(() => document.fonts.ready);
}

export async function openNew(page: Page, route: string) {
  await page.goto(route);
  await page.evaluate(() => document.fonts.ready);
}
