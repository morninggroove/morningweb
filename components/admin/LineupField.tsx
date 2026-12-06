"use client";

import { useState } from "react";

export type Choice = { id: string; label: string };

// Ordered list of artists for an event. Submits one "lineup" value per artist, in order.
export function LineupField({ artists, initial }: { artists: Choice[]; initial: string[] }) {
  const [ids, setIds] = useState(initial.filter((id) => artists.some((a) => a.id === id)));
  const name = (id: string) => artists.find((a) => a.id === id)?.label ?? "?";
  const move = (i: number, d: number) =>
    setIds((list) => {
      const next = [...list];
      [next[i], next[i + d]] = [next[i + d], next[i]];
      return next;
    });
  const available = artists.filter((a) => !ids.includes(a.id));

  return (
    <fieldset className="imgf">
      <legend className="m">Lineup</legend>
      {ids.length ? null : <small className="m mu">No artists yet.</small>}
      {ids.map((id, i) => (
        <div key={id} className="ar2">
          <input type="hidden" name="lineup" value={id} />
          <span>{name(id)}</span>
          <span className="m">
            <button
              type="button"
              aria-label={`Move ${name(id)} up`}
              disabled={i === 0}
              onClick={() => move(i, -1)}
            >
              ↑
            </button>
            <button
              type="button"
              aria-label={`Move ${name(id)} down`}
              disabled={i === ids.length - 1}
              onClick={() => move(i, 1)}
            >
              ↓
            </button>
            <button
              type="button"
              aria-label={`Remove ${name(id)}`}
              onClick={() => setIds(ids.filter((x) => x !== id))}
            >
              ✕
            </button>
          </span>
        </div>
      ))}
      {available.length ? (
        <label>
          <span className="m">Add artist</span>
          <select
            value=""
            onChange={(e) => {
              if (e.target.value) setIds([...ids, e.target.value]);
            }}
          >
            <option value="">Choose…</option>
            {available.map((a) => (
              <option key={a.id} value={a.id}>
                {a.label}
              </option>
            ))}
          </select>
        </label>
      ) : null}
    </fieldset>
  );
}
