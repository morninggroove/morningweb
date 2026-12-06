"use client";

import { useState } from "react";
import { t, type CopyKey } from "@/content/copy";
import type { Product } from "@/lib/content";
import { ProductTile } from "../content/Tiles";

const CATEGORIES = ["all", "tshirts", "hoodies", "caps", "totes", "limited", "acc"] as const;

// Shop grid with category chips (prototype R.merch).
export function MerchList({ products }: { products: Product[] }) {
  const [cat, setCat] = useState<string>("all");
  const shown = products.filter((p) => cat === "all" || p.category === cat);
  return (
    <>
      <div className="chips" style={{ marginTop: 28 }}>
        {CATEGORIES.map((c) => (
          <button
            key={c}
            type="button"
            className={cat === c ? "chip on" : "chip"}
            aria-pressed={cat === c}
            onClick={() => setCat(c)}
          >
            {t(`cat_${c}` as CopyKey)}
          </button>
        ))}
      </div>
      <div className="pg2">
        {shown.length ? (
          shown.map((p) => <ProductTile key={p.slug} product={p} />)
        ) : (
          <p className="m">{t("none")}</p>
        )}
      </div>
    </>
  );
}
