import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { InboxActions } from "@/components/admin/InboxActions";
import { requireEditor } from "@/lib/admin/auth";
import { INBOX, isInbox } from "@/lib/admin/inbox";
import { toLocalInput } from "@/lib/admin/time";

export const metadata: Metadata = { title: "Admin", robots: { index: false } };

export function generateStaticParams() {
  return Object.keys(INBOX).map((kind) => ({ kind }));
}

type Item = Record<string, string | null> & { id: string };
const when = (iso: string | null) => (iso ? toLocalInput(iso).replace("T", " · ") : "");
const LABELS: Record<string, string> = {
  purpose: "Purpose",
  company: "Company",
  phone: "Phone",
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
  const { data } = await supabase
    .from(kind)
    .select(["id", ...def.columns].join(", "))
    .order("created_at", { ascending: false })
    .limit(500)
    .throwOnError();
  const items = data as unknown as Item[];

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
              <span className={x.status === "new" ? "ac" : "mu"}>{when(x.created_at)}</span>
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
            statuses={def.statuses}
            label={
              kind === "subscribers" ? String(x.email) : `the ${kind.slice(0, -1)} from ${x.name}`
            }
            canUnsubscribe={kind === "subscribers" && !x.unsubscribed_at}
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
