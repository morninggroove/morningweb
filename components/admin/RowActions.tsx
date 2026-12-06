"use client";

import Link from "next/link";
import { useTransition } from "react";
import { deleteRecord, setPublished } from "@/app/admin/content-actions";

export function RowActions({
  section,
  id,
  title,
  canPublish,
  published,
  viewHref,
}: {
  section: string;
  id: string;
  title: string;
  canPublish: boolean;
  published: boolean;
  viewHref?: string;
}) {
  const [pending, start] = useTransition();
  return (
    <div className="m" aria-busy={pending}>
      <Link href={`/admin/${section}/${id}`} className="abtn">
        Edit
      </Link>
      {viewHref ? (
        <a href={viewHref} target="_blank" rel="noopener" className="abtn">
          View ↗
        </a>
      ) : null}
      {canPublish ? (
        <button
          type="button"
          disabled={pending}
          onClick={() => start(() => setPublished(section, id, !published))}
        >
          {published ? "Unpublish" : "Publish"}
        </button>
      ) : null}
      <button
        type="button"
        disabled={pending}
        onClick={() => {
          if (confirm(`Delete “${title}” for good?`)) start(() => deleteRecord(section, id));
        }}
      >
        Delete
      </button>
    </div>
  );
}
