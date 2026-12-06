import { requireEditor } from "@/lib/admin/auth";
import { INBOX, isInbox } from "@/lib/admin/inbox";

// CSV download of an inbox list (opens in Excel / Numbers / Google Sheets).
// Cells that start with = + - @ are prefixed so spreadsheets don't run them as formulas.
function cell(v: unknown): string {
  let s = v === null || v === undefined ? "" : String(v);
  if (/^[=+\-@\t\r]/.test(s)) s = `'${s}`;
  return /[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

type Line = {
  product_title: string;
  size: string;
  color: string;
  qty: number;
  unit_price_gel: number;
};

// "2 × Logo Tee (M / Black) @ 60; 1 × Tote"
const orderItems = (lines: unknown) =>
  ((lines as Line[] | null) ?? [])
    .map((l) => {
      const options = [l.size, l.color].filter(Boolean).join(" / ");
      return `${l.qty} × ${l.product_title}${options ? ` (${options})` : ""} @ ${l.unit_price_gel}`;
    })
    .join("; ");

export async function GET(_req: Request, { params }: RouteContext<"/admin/export/[kind]">) {
  const { kind } = await params;
  if (!isInbox(kind)) return new Response("Not found", { status: 404 });
  const { supabase } = await requireEditor();
  const cols = INBOX[kind].columns;
  const orders = kind === "orders";
  const select = orders
    ? `${cols.join(", ")}, order_items(product_title, size, color, qty, unit_price_gel)`
    : cols.join(", ");
  // In pages: the database API returns at most 1000 rows per request.
  const data: Record<string, unknown>[] = [];
  for (let from = 0; ; from += 1000) {
    const { data: page, error } = await supabase
      .from(kind)
      .select(select)
      .order("created_at", { ascending: false })
      .order("id")
      .range(from, from + 999);
    if (error) return new Response("Export failed", { status: 500 });
    data.push(...(page as unknown as Record<string, unknown>[]));
    if (page.length < 1000) break;
  }
  const header = orders ? [...cols, "items"] : [...cols];
  const rows = data.map((r) =>
    header.map((c) => cell(c === "items" ? orderItems(r.order_items) : r[c])).join(","),
  );
  const csv = `﻿${[header.join(","), ...rows].join("\r\n")}\r\n`; // BOM so Excel reads UTF-8
  return new Response(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="morning-groove-${kind}-${new Date().toISOString().slice(0, 10)}.csv"`,
      "Cache-Control": "private, no-store",
    },
  });
}
