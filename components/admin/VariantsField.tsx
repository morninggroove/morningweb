"use client";

import { useState } from "react";
import type { Variant } from "@/lib/admin/sections";

// Size / colour / stock rows for a product. Submitted as JSON in "variants".
export function VariantsField({ initial, error }: { initial: Variant[]; error?: string }) {
  const [rows, setRows] = useState<Variant[]>(
    initial.length ? initial : [{ size: "", color: "", stock: 0, sku: "" }],
  );
  const update = (i: number, patch: Partial<Variant>) =>
    setRows((list) => list.map((r, j) => (j === i ? { ...r, ...patch } : r)));

  return (
    <fieldset className="imgf">
      <legend className="m">Sizes, colours and stock</legend>
      <input type="hidden" name="variants" value={JSON.stringify(rows)} />
      <small className="m mu">
        Leave size or colour empty when the product has no such option. Stock 0 = sold out.
      </small>
      {rows.map((r, i) => (
        <div key={r.id ?? `new-${i}`} className="vrow">
          <label>
            <span className="m">Size</span>
            <input
              value={r.size}
              maxLength={20}
              onChange={(e) => update(i, { size: e.target.value })}
            />
          </label>
          <label>
            <span className="m">Colour</span>
            <input
              value={r.color}
              maxLength={40}
              onChange={(e) => update(i, { color: e.target.value })}
            />
          </label>
          <label>
            <span className="m">Stock</span>
            <input
              type="number"
              min={0}
              value={r.stock}
              onChange={(e) =>
                update(i, { stock: Math.max(0, Math.floor(Number(e.target.value) || 0)) })
              }
            />
          </label>
          <label>
            <span className="m">SKU (optional)</span>
            <input
              value={r.sku}
              maxLength={64}
              onChange={(e) => update(i, { sku: e.target.value })}
            />
          </label>
          <button
            type="button"
            className="m"
            aria-label={`Remove row ${i + 1}`}
            onClick={() => setRows(rows.filter((_, j) => j !== i))}
          >
            ✕
          </button>
        </div>
      ))}
      <button
        type="button"
        className="m"
        onClick={() => setRows([...rows, { size: "", color: "", stock: 0, sku: "" }])}
      >
        + Add size / colour
      </button>
      {error ? <small className="fe">{error}</small> : null}
    </fieldset>
  );
}
