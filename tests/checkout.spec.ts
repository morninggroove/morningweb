import { expect, test, type Page } from "@playwright/test";
import { db, refreshSite, signInAsEditor } from "./admin-helpers";
import { dbRows, mailText, mailsTo, mailsWithSubject, uniqueEmail } from "./mail";

// End-to-end order requests: checkout → order + stock in the database → emails → admin.
// Each test removes its order and puts the stock back.

type Line = { id: string; size: string; color: string; qty: number };

async function openCheckout(page: Page, lines: Line[]) {
  await page.addInitScript((cart) => {
    if (sessionStorage.getItem("seeded")) return;
    sessionStorage.setItem("seeded", "1");
    localStorage.setItem("mg_cart", JSON.stringify(cart));
  }, lines);
  await page.goto("/checkout");
  await expect(page.locator('form [name="cf-turnstile-response"]')).not.toHaveValue("", {
    timeout: 15_000,
  });
}

async function fillCustomer(page: Page, email: string, name: string) {
  await page.getByLabel("Name").fill(name);
  await page.getByLabel("Email").fill(email);
  await page.getByLabel("Phone").fill("+995 555 000 000");
  await page.getByLabel("Delivery address").fill("1 Rustaveli Ave");
  await page.getByLabel("City").fill("Tbilisi");
  await page.getByLabel("Country").fill("Georgia");
}

async function stock(slug: string, size: string, color: string): Promise<number> {
  const { data } = await db()
    .from("product_variants")
    .select("stock, products!inner(slug)")
    .eq("products.slug", slug)
    .eq("size", size)
    .eq("color", color)
    .single()
    .throwOnError();
  return data.stock;
}

// Cancelling returns the stock (database trigger); then the order itself is removed.
async function removeOrder(email: string) {
  const admin = db();
  const { data } = await admin.from("orders").select("id, status").eq("email", email);
  for (const o of data ?? []) {
    if (o.status !== "cancelled" && o.status !== "fulfilled") {
      await admin.from("orders").update({ status: "cancelled" }).eq("id", o.id).throwOnError();
    }
    await admin.from("orders").delete().eq("id", o.id).throwOnError();
  }
  await refreshSite();
}

test("checkout saves the order, reserves stock and emails shop and customer", async ({ page }) => {
  const email = uniqueEmail("order");
  const name = `Nino ${Date.now()}`;
  const before = await stock("logo-tee", "M", "Black");
  try {
    await openCheckout(page, [
      { id: "logo-tee", size: "M", color: "Black", qty: 2 },
      { id: "sticker-pack", size: "", color: "", qty: 1 },
    ]);
    await expect(page.locator(".cr").last()).toContainText("140 ₾");
    await fillCustomer(page, email, name);
    await page.getByRole("button", { name: "Send order request" }).click();
    const status = page.getByRole("status");
    await expect(status).toHaveText(
      /^Order request MG-\d+ received\. We will email you to confirm payment and delivery\.$/,
    );
    const ref = (await status.textContent())!.match(/MG-\d+/)![0];
    await expect(page.locator("#cb")).toHaveText("Cart (0)");

    const [order] = await dbRows<{
      number: number;
      status: string;
      subtotal_gel: number;
      order_items: { product_title: string; qty: number; unit_price_gel: number }[];
    }>(
      "orders",
      `email=eq.${email}&select=number,status,subtotal_gel,order_items(product_title,qty,unit_price_gel)`,
    );
    expect(`MG-${order.number}`).toBe(ref);
    expect(order.status).toBe("requested");
    expect(order.subtotal_gel).toBe(140);
    expect(order.order_items).toEqual(
      expect.arrayContaining([
        { product_title: "Logo Tee", qty: 2, unit_price_gel: 60 },
        { product_title: "Sticker Pack", qty: 1, unit_price_gel: 20 },
      ]),
    );
    expect(await stock("logo-tee", "M", "Black")).toBe(before - 2);

    const [confirmation] = await mailsTo(email, 1);
    expect(confirmation.Subject).toBe(`Morning Groove order request ${ref}`);
    const text = await mailText(confirmation.ID);
    expect(text).toContain("2 × Logo Tee (M / Black): 120 ₾");
    expect(text).toContain("Total: 140 ₾");
    expect(text).not.toContain("Rustaveli"); // nothing the customer typed goes to their address
    const [shop] = await mailsWithSubject(`Order request ${ref} from ${name}`, 1);
    expect(shop.To[0].Address).toBe(process.env.SHOP_NOTIFY_EMAIL || process.env.TEAM_NOTIFY_EMAIL);
    expect(shop.ReplyTo[0].Address).toBe(email);
    expect(await mailText(shop.ID)).toContain("1 Rustaveli Ave");
  } finally {
    await removeOrder(email);
  }
  expect(await stock("logo-tee", "M", "Black")).toBe(before);
});

test("checkout refuses quantities beyond stock and keeps the form", async ({ page }) => {
  const email = uniqueEmail("short");
  // Sold out in the seed: the server refuses it even though the browser sent it.
  await openCheckout(page, [{ id: "limited-tee", size: "M", color: "Orange", qty: 1 }]);
  await fillCustomer(page, email, "Giorgi");
  await page.getByRole("button", { name: "Send order request" }).click();
  await expect(page.getByRole("status")).toHaveText(
    "Sorry, Limited Tee is no longer available in that quantity. Lower the quantity and try again.",
  );
  await expect(page.getByLabel("City")).toHaveValue("Tbilisi");
  await expect(page.locator("#cb")).toHaveText("Cart (1)");
  expect(await dbRows("orders", `email=eq.${email}`)).toEqual([]);
});

test("checkout explains missing fields", async ({ page }) => {
  await openCheckout(page, [{ id: "cap", size: "", color: "Black", qty: 1 }]);
  await page.getByLabel("Name").fill("Ana");
  await page.getByLabel("Email").fill("bad");
  await page.getByRole("button", { name: "Send order request" }).click();
  await expect(page.locator('[data-for="email"]')).toHaveText("Please enter a valid email.");
  await expect(page.locator('[data-for="address"]')).toHaveText("This field is required.");
  await expect(page.getByLabel("Name")).toHaveValue("Ana");
});

test("editor moves an order forward and cancels it; stock comes back", async ({ page }) => {
  const email = uniqueEmail("admin-order");
  const before = await stock("hoodie", "L", "Black");
  try {
    await openCheckout(page, [{ id: "hoodie", size: "L", color: "Black", qty: 1 }]);
    await fillCustomer(page, email, "Order Editor Test");
    await page.getByRole("button", { name: "Send order request" }).click();
    await expect(page.getByRole("status")).toContainText("received");
    expect(await stock("hoodie", "L", "Black")).toBe(before - 1);
    const [{ number }] = await dbRows<{ number: number }>(
      "orders",
      `email=eq.${email}&select=number`,
    );

    await signInAsEditor(page);
    await page.goto("/admin/inbox/orders");
    const row = page.locator(".ar2", { hasText: `MG-${number}` });
    await expect(row).toContainText("1 × Hoodie (L / Black) · 140 ₾");
    await expect(row).toContainText("1 Rustaveli Ave");
    const select = row.getByLabel("Status");
    // Only the allowed next steps are offered.
    await expect(select.locator("option")).toHaveText(["requested", "confirmed", "cancelled"]);
    await expect(row.getByRole("button", { name: "Delete" })).toHaveCount(0);

    await select.selectOption("confirmed");
    await expect(row).toContainText("· confirmed");
    await expect(select.locator("option")).toHaveText(["confirmed", "paid", "cancelled"]);

    page.once("dialog", (d) => d.accept());
    await select.selectOption("cancelled");
    await expect(row).toContainText("· cancelled");
    expect(await stock("hoodie", "L", "Black")).toBe(before);
    const events = await dbRows<{ to_status: string }>(
      "order_events",
      `order_id=eq.${(await dbRows<{ id: string }>("orders", `email=eq.${email}&select=id`))[0].id}&order=created_at`,
    );
    expect(events.map((e) => e.to_status)).toEqual(["requested", "confirmed", "cancelled"]);

    const csv = await (await page.request.get("/admin/export/orders")).text();
    expect(csv).toContain("1 × Hoodie (L / Black) @ 140");
  } finally {
    await removeOrder(email);
  }
});
