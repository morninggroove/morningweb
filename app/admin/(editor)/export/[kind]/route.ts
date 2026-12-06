import { requireEditor } from "@/lib/admin/auth";
import { INBOX, isInbox } from "@/lib/admin/inbox";

// CSV download of an inbox list (opens in Excel / Numbers / Google Sheets).
// Cells that start with = + - @ are prefixed so spreadsheets don't run them as formulas.
function cell(v: unknown): string {
  let s = v === null || v === undefined ? "" : String(v);
  if (/^[=+\-@\t\r]/.test(s)) s = `'${s}`;
  return /[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

export async function GET(_req: Request, { params }: RouteContext<"/admin/export/[kind]">) {
  const { kind } = await params;
  if (!isInbox(kind)) return new Response("Not found", { status: 404 });
  const { supabase } = await requireEditor();
  const cols = INBOX[kind].columns;
  const { data, error } = await supabase
    .from(kind)
    .select(cols.join(", "))
    .order("created_at", { ascending: false });
  if (error) return new Response("Export failed", { status: 500 });
  const rows = (data as unknown as Record<string, unknown>[]).map((r) =>
    cols.map((c) => cell(r[c])).join(","),
  );
  const csv = `﻿${[cols.join(","), ...rows].join("\r\n")}\r\n`; // BOM so Excel reads UTF-8
  return new Response(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="morning-groove-${kind}-${new Date().toISOString().slice(0, 10)}.csv"`,
      "Cache-Control": "private, no-store",
    },
  });
}
