"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { deleteInboxItem, setInboxStatus, unsubscribe } from "@/app/admin/inbox-actions";

export function InboxActions({
  kind,
  id,
  status,
  statuses,
  label,
  canUnsubscribe,
  canDelete = true,
}: {
  kind: string;
  id: string;
  status?: string;
  statuses: readonly string[];
  label: string;
  canUnsubscribe?: boolean;
  canDelete?: boolean;
}) {
  const [pending, start] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();
  const run = (fn: () => Promise<string | null | void>) =>
    start(async () => {
      setError((await fn()) ?? null);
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
            onChange={(e) => {
              const next = e.target.value;
              if (
                next === "cancelled" &&
                !confirm(`Cancel ${label}? Its items go back in stock. This cannot be undone.`)
              ) {
                e.target.value = status ?? "";
                return;
              }
              run(() => setInboxStatus(kind, id, next));
            }}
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
      {canDelete ? (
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
      ) : null}
      {error ? (
        <span className="fe" role="alert">
          {error}
        </span>
      ) : null}
    </div>
  );
}
