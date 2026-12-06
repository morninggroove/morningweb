import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { InboxActions } from "@/components/admin/InboxActions";
import { requireEditor } from "@/lib/admin/auth";
import { INBOX, OPEN_ORDER, ORDER_NEXT, isInbox, isNew } from "@/lib/admin/inbox";
import { toLocalInput } from "@/lib/admin/time";

export const metadata: Metadata = { title: "Admin", robots: { index: false } };

export function generateStaticParams() {
  return Object.keys(INBOX).map((kind) => ({ kind }));
}

type OrderLine = {
  product_title: string;
  size: string;
  color: string;
  qty: number;
  line_total_gel: number;
};
type Item = Record<string, string | null> & { id: string; order_items?: OrderLine[] };
const gel = (n: unknown) => `${Number(n).toFixed(2).replace(/\.00$/, "")} ₾`;
const when = (iso: string | null) => (iso ? toLocalInput(iso).replace("T", " · ") : "");
const LABELS: Record<string, string> = {
  purpose: "Purpose",
  company: "Company",
  phone: "Phone",
  address: "Address",
  city: "City",
  country: "Country",
  note: "Note",
  event_date: "Event date",
  location: "Location",
  event_type: "Event type",
  artist_name: "Artist",
  musical_direction: "Musical direction",
  budget: "Budget",
  info: "Information",
};

async function Inbox({ params }: PageProps<"/admin/inbox/[kind]">) {
  const { kind } = await params;
  if (!isInbox(kind)) notFound();
  const def = INBOX[kind];
  const { supabase } = await requireEditor();
  const columns = ["id", ...def.columns];
  if (kind === "orders")
    columns.push("order_items(product_title, size, color, qty, line_total_gel)");
  const list = (statuses?: readonly string[]) => {
    const q = supabase.from(kind).select(columns.join(", "));
    return (statuses ? q.in("status" as never, statuses as never) : q)
      .order("created_at", { ascending: false })
      .limit(500)
      .throwOnError();
  };
  // Orders still to handle come first, however many closed ones there are.
  const results =
    kind === "orders"
      ? await Promise.all([list(OPEN_ORDER), list(["fulfilled", "cancelled"])])
      : [await list()];
  const items = results.flatMap((r) => r.data) as unknown as Item[];

  return (
    <>
      <div className="bs" style={{ margin: "0 0 18px" }}>
        <a className="btn" href={`/admin/export/${kind}`} download>
          Download CSV
        </a>
      </div>
      {items.length ? null : <p className="m mu">Nothing here yet.</p>}
      {items.map((x) => (
        <div key={x.id} className="ar2" style={{ alignItems: "flex-start" }}>
          <div style={{ flex: "1 1 420px", display: "grid", gap: 4 }}>
            <div className="m">
              <span className={isNew(x.status) ? "ac" : "mu"}>{when(x.created_at)}</span>
              {kind === "orders" ? (
                <span>{` · MG-${x.number} · ${gel(x.total_gel)} · ${x.status}`}</span>
              ) : null}
              {kind === "subscribers" ? (
                <span className="mu">
                  {x.unsubscribed_at
                    ? " · unsubscribed"
                    : x.confirmed_at
                      ? " · confirmed"
                      : " · waiting for confirmation"}
                </span>
              ) : null}
            </div>
            <b>{kind === "subscribers" ? x.email : `${x.name} <${x.email}>`}</b>
            {kind === "messages" ? (
              <p style={{ margin: 0, whiteSpace: "pre-wrap" }}>{x.message}</p>
            ) : null}
            {x.order_items?.map((l, i) => (
              <div key={i}>
                {`${l.qty} × ${l.product_title}${l.size || l.color ? ` (${[l.size, l.color].filter(Boolean).join(" / ")})` : ""} · ${gel(l.line_total_gel)}`}
              </div>
            ))}
            {def.columns
              .filter((c) => LABELS[c] && x[c])
              .map((c) => (
                <div key={c} style={{ whiteSpace: "pre-wrap" }}>
                  <span className="m mu">{LABELS[c]}: </span>
                  {x[c]}
                </div>
              ))}
          </div>
          <InboxActions
            kind={kind}
            id={x.id}
            status={x.status ?? undefined}
            statuses={
              kind === "orders"
                ? [String(x.status), ...(ORDER_NEXT[String(x.status)] ?? [])]
                : def.statuses
            }
            label={
              kind === "subscribers"
                ? String(x.email)
                : kind === "orders"
                  ? `order MG-${x.number}`
                  : `the ${kind.slice(0, -1)} from ${x.name}`
            }
            canUnsubscribe={kind === "subscribers" && !x.unsubscribed_at}
            canDelete={kind !== "orders"}
          />
        </div>
      ))}
    </>
  );
}

export default function InboxPage(props: PageProps<"/admin/inbox/[kind]">) {
  return (
    <Suspense fallback={<p className="m mu">Loading…</p>}>
      <Inbox {...props} />
    </Suspense>
  );
}
