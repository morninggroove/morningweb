"use server";

import { t } from "@/content/copy";
import { money } from "@/components/content/util";
import { parseCart } from "@/lib/cart";
import { config } from "@/lib/config";
import { orderEmails } from "@/lib/forms/emails";
import type { FormState } from "@/lib/forms/options";
import { checkoutSchema, fieldErrors } from "@/lib/forms/schemas";
import { fail, guard, readForm, sendWithConfirmation } from "@/lib/forms/submit";
import { adminClient } from "@/lib/supabase/admin";
import { refreshTags } from "@/lib/admin/refresh";
import { reportError } from "@/lib/report";

const FIELDS = ["name", "email", "phone", "address", "city", "country"];

// Checkout (Release 1): saves an order request. No payment is taken; the team confirms by email.
// Prices, stock and availability are checked and reserved by the database (place_order), never
// taken from the browser.
export async function placeOrder(_prev: FormState, formData: FormData): Promise<FormState> {
  const values = readForm(formData, FIELDS);
  const parsed = checkoutSchema.safeParse(values);
  if (!parsed.success) return fail("bad", values, fieldErrors(parsed.error));
  const rawCart = String(formData.get("cart") ?? "");
  const lines = parseCart(rawCart);
  if (!lines.length || rawCart.length > 8000) return fail("ck_unavail", values);
  const shopEmail = config.shopEmail();
  const blocked = await guard("checkout", formData, values);
  if (blocked) return blocked;

  const customer = parsed.data;
  const db = adminClient();
  const { data, error } = await db.rpc("place_order", {
    p_customer: customer,
    p_lines: lines.map((l) => ({ slug: l.id, size: l.size, color: l.color, qty: l.qty })),
  });
  if (error) {
    if (error.code === "P0002") {
      const item = error.message.replace(/^insufficient:/, "");
      return { ...fail("ck_short", values), message: t("ck_short").replace("{item}", item) };
    }
    if (error.code === "P0003") return fail("ck_many", values);
    if (error.code === "P0001" || error.code === "22023") return fail("ck_unavail", values);
    reportError("Placing order failed", error);
    return fail("b_err", values);
  }
  const order = data[0];
  const ref = `MG-${order.order_number}`;

  // Stock changed: product pages and the shop grid show it on the next visit.
  refreshTags(["products"]);

  const { data: items } = await db
    .from("order_items")
    .select("product_title, size, color, qty, line_total_gel")
    .eq("order_id", order.order_id);
  const [team, confirmation] = orderEmails(
    {
      ref,
      siteUrl: config.siteUrl(),
      total: money(Number(order.total_gel)),
      lines: (items ?? []).map((i) => ({
        title: i.product_title,
        options: [i.size, i.color].filter(Boolean).join(" / "),
        qty: i.qty,
        lineTotal: money(Number(i.line_total_gel)),
      })),
    },
    customer,
    shopEmail,
  );
  try {
    await sendWithConfirmation(team, confirmation);
  } catch (e) {
    // The order is saved and visible in the admin; a mail outage must not make it look failed.
    reportError("Order emails failed", e);
  }
  return { ok: true, message: t("ck_ok").replace("{n}", ref) };
}
