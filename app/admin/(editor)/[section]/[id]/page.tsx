import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { RecordForm } from "@/components/admin/RecordForm";
import { loadRecord } from "@/lib/admin/load";
import { SECTIONS, SECTION_KEYS, isSection } from "@/lib/admin/sections";

export const metadata: Metadata = { title: "Admin", robots: { index: false } };

export function generateStaticParams() {
  return SECTION_KEYS.map((section) => ({ section, id: "new" }));
}

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

async function Editor({ params }: PageProps<"/admin/[section]/[id]">) {
  const { section, id } = await params;
  if (!isSection(section) || (id !== "new" && !UUID.test(id))) notFound();
  const props = await loadRecord(section, id === "new" ? null : id);
  if (!props) notFound();
  const def = SECTIONS[section];
  return (
    <>
      <p className="m">
        <Link href={`/admin/${section}`}>{`← ${def.label}`}</Link>
      </p>
      <h2 className="d" style={{ fontSize: 44, margin: "10px 0 0" }}>
        {id === "new" ? `New ${def.singular}` : `Edit ${def.singular}`}
      </h2>
      <RecordForm {...props} />
    </>
  );
}

export default function EditPage(props: PageProps<"/admin/[section]/[id]">) {
  return (
    <Suspense fallback={<p className="m mu">Loading…</p>}>
      <Editor {...props} />
    </Suspense>
  );
}
