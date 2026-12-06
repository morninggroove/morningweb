import fs from "node:fs";
import path from "node:path";
import { expect, test, type Page } from "@playwright/test";
import { WIDTHS, openLegacySeeded, openNew } from "./helpers";

// Shop pages against the prototype with the same demo products (supabase/seed.sql). The cart
// lives in localStorage under the same key on both sides; only the product ids differ (the
// prototype's demo ids vs the real slugs).
const CART = { legacy: "demo-tee", site: "logo-tee" };

async function withCart(page: Page) {
  await page.addInitScript((ids) => {
    const id = location.protocol === "file:" ? ids.legacy : ids.site;
    localStorage.setItem("mg_cart", JSON.stringify([{ id, size: "M", color: "Black", qty: 2 }]));
  }, CART);
}

// The site's checkout note also links to the Georgian terms (required by consumer law); the
// prototype gets the same link so the rest of the page is compared as before.
async function addGeorgianTermsLink(page: Page) {
  await page.evaluate(() => {
    const note = document.querySelector("form p.m.mu");
    if (!note?.firstChild) return;
    note.firstChild.textContent += " ";
    const a = document.createElement("a");
    a.href = "#";
    a.lang = "ka";
    a.style.textTransform = "none";
    a.style.letterSpacing = "0.02em";
    a.textContent = "პირობები ქართულად";
    note.append(a);
  });
}

const PAGES = [
  { name: "merch", route: "/merch", hash: "merch", cart: false },
  { name: "product", route: "/merch/logo-tee", hash: "product-demo-tee", cart: false },
  { name: "cart-empty", route: "/cart", hash: "cart", cart: false },
  { name: "cart", route: "/cart", hash: "cart", cart: true },
  { name: "checkout", route: "/checkout", hash: "checkout", cart: true },
] as const;

for (const vp of WIDTHS) {
  test.describe(`${vp.name} ${vp.width}px`, () => {
    test.use({ viewport: { width: vp.width, height: vp.height } });

    for (const p of PAGES) {
      test(`${p.name} page matches prototype`, async ({ page }, testInfo) => {
        if (p.cart) await withCart(page);
        const name = `shop-${p.name}-${vp.name}.png`;
        await openLegacySeeded(page, p.hash);
        if (p.name === "checkout") await addGeorgianTermsLink(page);
        const baseline = await page.screenshot({ fullPage: true, animations: "disabled" });
        const file = testInfo.snapshotPath(name, { kind: "screenshot" });
        fs.mkdirSync(path.dirname(file), { recursive: true });
        fs.writeFileSync(file, baseline);

        await openNew(page, p.route);
        // The cart is read from the browser after the page loads.
        await expect(page.locator("#cb")).toHaveText(p.cart ? "Cart (2)" : "Cart (0)");
        await page.waitForLoadState("networkidle"); // spam check widget settled
        await expect(page).toHaveScreenshot(name, {
          fullPage: true,
          animations: "disabled",
          maxDiffPixels: 0,
        });
      });
    }
  });
}

test("product options, quantity and add to cart", async ({ page }) => {
  await page.goto("/merch/logo-tee");
  await page.getByRole("button", { name: "L", exact: true }).click();
  await page.getByRole("button", { name: "Orange" }).click();
  await page.getByRole("button", { name: "+", exact: true }).click();
  await page.getByRole("button", { name: "+", exact: true }).click();
  await page.getByRole("button", { name: "Add to cart" }).click();
  await expect(page.getByRole("status")).toHaveText("Added");
  await expect(page.locator("#cb")).toHaveText("Cart (3)");
  await page.getByRole("link", { name: "View cart" }).click();
  await expect(page).toHaveURL(/\/cart$/);
  await expect(page.locator(".cr").first()).toContainText("Logo Tee");
  await expect(page.locator(".cr").first()).toContainText("L / Orange · 60 ₾");
  await expect(page.locator(".cr").first()).toContainText("180 ₾");
});

test("sold-out products can't be added", async ({ page }) => {
  await page.goto("/merch/limited-tee");
  await expect(page.getByText("Sold out ·")).toBeVisible();
  await expect(page.getByRole("button", { name: "Add to cart" })).toBeDisabled();
});

test("category chips filter the shop", async ({ page }) => {
  await page.goto("/merch");
  await expect(page.locator(".pg2 .ptl")).toHaveCount(6);
  await page.getByRole("button", { name: "Caps" }).click();
  await expect(page.locator(".pg2 .ptl")).toHaveCount(1);
  await expect(page.locator(".pg2 .ptl h3")).toHaveText("Cap");
});

test("cart changes quantities, removes lines and drops unknown products", async ({ page }) => {
  await page.addInitScript(() => {
    if (sessionStorage.getItem("seeded")) return;
    sessionStorage.setItem("seeded", "1");
    localStorage.setItem(
      "mg_cart",
      JSON.stringify([
        { id: "cap", size: "", color: "Black", qty: 1 },
        { id: "gone", size: "", color: "", qty: 1 },
      ]),
    );
  });
  await page.goto("/cart");
  const rows = page.locator(".cr");
  await expect(rows.nth(0)).toContainText("Cap");
  await expect(rows.nth(1)).toContainText("Product unavailable");
  await rows.nth(0).getByRole("button", { name: "+", exact: true }).click();
  await expect(rows.nth(0)).toContainText("90 ₾");
  await rows.nth(1).getByRole("button", { name: "Remove" }).click();
  await expect(page.getByText("Product unavailable")).toBeHidden();
  await expect(page.locator("#cb")).toHaveText("Cart (2)");
  await page.reload();
  await expect(page.locator("#cb")).toHaveText("Cart (2)");
});

test("unknown product shows the not-found page", async ({ page }) => {
  await page.goto("/merch/does-not-exist");
  await expect(page.locator("main h1")).toHaveText("404");
});
