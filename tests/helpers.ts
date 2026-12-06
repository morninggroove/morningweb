import path from "node:path";
import { pathToFileURL } from "node:url";
import type { Page } from "@playwright/test";
import { copy } from "../content/copy";

export const WIDTHS = [
  { name: "mobile", width: 375, height: 812 },
  { name: "tablet", width: 768, height: 1024 },
  { name: "desktop", width: 1440, height: 900 },
] as const;

const legacyFile = pathToFileURL(path.resolve(__dirname, "../legacy/index.html")).href;

// Google Fonts returns different font files per platform (hinted files for Linux and Windows,
// unhinted for macOS). next/font downloads the macOS files at build time, so the prototype must
// request its fonts the same way or Linux CI compares two different font files.
export const FONT_USER_AGENT =
  "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36";

export async function routeFontsLikeNextFont(page: Page) {
  await page.route("https://fonts.googleapis.com/**", async (route) => {
    const response = await route.fetch({
      headers: { ...route.request().headers(), "user-agent": FONT_USER_AGENT },
    });
    await route.fulfill({ response });
  });
}

// The prototype, opened from legacy/index.html, with the removed EN / GE toggle hidden.
export async function openLegacy(page: Page, hash: string) {
  await routeFontsLikeNextFont(page);
  await page.goto(`${legacyFile}#${hash}`);
  await page.addStyleTag({ content: `.lgt{display:none!important}${SAME_TEXT_RENDERING}` });
  await addLegalLinks(page);
  await page.evaluate(() => document.fonts.ready);
}

// The site's footer adds Privacy / Terms / Shipping links (the prototype had no such pages).
async function addLegalLinks(page: Page) {
  await page.evaluate(() => {
    const row = document.getElementById("fs");
    if (!row || row.querySelector("[data-legal]")) return;
    for (const label of ["Privacy", "Terms", "Shipping & returns"]) {
      const a = document.createElement("a");
      a.href = "#";
      a.dataset.legal = "";
      a.textContent = label;
      row.append(a);
    }
  });
}

export async function openNew(page: Page, route: string) {
  await page.goto(route);
  // The spam check widget is invisible (it only shows when Cloudflare asks for a click) and takes
  // no space, but its hidden frame makes Chrome on Linux draw the page's text slightly differently.
  // The prototype has no widget, so it's left out of the comparison.
  await page.addStyleTag({ content: `${SAME_TEXT_RENDERING}.ts{display:none!important}` });
  await page.evaluate(() => document.fonts.ready);
}

// macOS Chrome may switch text between subpixel and greyscale smoothing depending on how layers
// get composited (the fixed grain overlay), which varies between runs. Screenshots of both sides
// use greyscale smoothing so only real differences show. (No effect on Linux CI.)
const SAME_TEXT_RENDERING = "*{-webkit-font-smoothing:antialiased!important}";

// The prototype with its built-in demo data aligned to supabase/seed.sql, so the same content is
// on both sides: the past event has a date and demo tracks link to YouTube. Its "demo content"
// notes are hidden (the real site shows real or no content instead).
export async function openLegacySeeded(page: Page, hash: string) {
  await openLegacy(page, hash);
  const texts = {
    b_note: copy.b_note,
    merch_intro: copy.merch_intro,
    demop: copy.demop,
    ck_note: copy.ck_note,
  };
  await page.evaluate((texts) => {
    type Legacy = {
      DEMO: { events: { date?: string }[]; music: { youtube?: string }[] };
      render: () => void;
    };
    const w = window as unknown as Legacy;
    w.DEMO.events[2].date = "2026-08-15T20:00";
    // Prototype bug: fd() replaced the first "T" anywhere, so "TBA" showed as "· BA".
    // The new site shows "TBA"; fix it here so the comparison covers everything else.
    (w as unknown as { fd: (s: string) => string }).fd = (s) =>
      String(s || "TBA").replace(/T(?=\d\d:)/, " · ");
    w.DEMO.music.forEach((m) => (m.youtube = "https://www.youtube.com/"));
    // Prototype notes rewritten for the real site (no "demo items" / "prototype" wording).
    Object.assign((w as unknown as { T: { en: Record<string, string> } }).T.en, texts);
    w.render();
  }, texts);
  await addLegalLinks(page);
  await page.addStyleTag({ content: ".note{display:none!important}" });
  await page.evaluate(() => document.fonts.ready);
}
