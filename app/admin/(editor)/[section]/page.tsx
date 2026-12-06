import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { BulkPosters, YouTubeImport } from "@/components/admin/BulkTools";
import { RowActions } from "@/components/admin/RowActions";
import { loadList } from "@/lib/admin/load";
import { SECTIONS, SECTION_KEYS, isSection } from "@/lib/admin/sections";

export const metadata: Metadata = { title: "Admin", robots: { index: false } };

export function generateStaticParams() {
  return SECTION_KEYS.map((section) => ({ section }));
}

const STATUS: Record<string, string> = {
  draft: "Draft",
  scheduled: "Scheduled",
  published: "Published",
  visible: "Shown",
  hidden: "Hidden",
};

async function List({ params, searchParams }: PageProps<"/admin/[section]">) {
  const { section } = await params;
  if (!isSection(section)) notFound();
  const def = SECTIONS[section];
  const [rows, { saved }] = await Promise.all([loadList(section), searchParams]);
  return (
    <>
      {typeof saved === "string" ? <div className="note m">{`Saved: “${saved}”.`}</div> : null}
      <div className="bs" style={{ margin: "0 0 18px" }}>
        <Link className="btn p" href={`/admin/${section}/new`}>
          {`+ New ${def.singular}`}
        </Link>
      </div>
      {section === "events" ? <BulkPosters /> : null}
      {section === "music" ? <YouTubeImport /> : null}
      {rows.length ? null : <p className="m mu">Nothing here yet.</p>}
      {rows.map((r) => (
        <div key={r.id} className="ar2">
          <div>
            <b>{r.title}</b>{" "}
            <span className={r.live ? "m ac" : "m mu"}>
              {[STATUS[r.status] ?? r.status, r.when].filter(Boolean).join(" · ")}
            </span>
          </div>
          <RowActions
            section={section}
            id={r.id}
            title={r.title}
            canPublish={def.hasStatus}
            published={r.status === "published"}
            viewHref={r.live && def.publicPath && r.slug ? def.publicPath(r.slug) : undefined}
          />
        </div>
      ))}
    </>
  );
}

export default function ListPage(props: PageProps<"/admin/[section]">) {
  return (
    <Suspense fallback={<p className="m mu">Loading…</p>}>
      <List {...props} />
    </Suspense>
  );
}
