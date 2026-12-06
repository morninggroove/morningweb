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
