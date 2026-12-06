"use client";

import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { deleteInboxItem, setInboxStatus, unsubscribe } from "@/app/admin/inbox-actions";

export function InboxActions({
  kind,
  id,
  status,
  statuses,
  label,
  canUnsubscribe,
}: {
  kind: string;
  id: string;
  status?: string;
  statuses: readonly string[];
  label: string;
  canUnsubscribe?: boolean;
}) {
  const [pending, start] = useTransition();
  const router = useRouter();
  const run = (fn: () => Promise<void>) =>
    start(async () => {
      await fn();
      router.refresh();
    });
  return (
    <div
      className="m"
      aria-busy={pending}
      style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap" }}
    >
      {statuses.length ? (
        <label>
          <span className="mu">Status </span>
          <select
            value={status}
            disabled={pending}
            onChange={(e) => run(() => setInboxStatus(kind, id, e.target.value))}
            style={{
              background: "#161513",
              color: "var(--bone)",
              border: "1px solid var(--line)",
              padding: 4,
            }}
          >
            {statuses.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </label>
      ) : null}
      {canUnsubscribe ? (
        <button type="button" disabled={pending} onClick={() => run(() => unsubscribe(id))}>
          Unsubscribe
        </button>
      ) : null}
      <button
        type="button"
        disabled={pending}
        onClick={() => {
          if (confirm(`Delete ${label} for good? This cannot be undone.`))
            run(() => deleteInboxItem(kind, id));
        }}
      >
        Delete
      </button>
    </div>
  );
}
