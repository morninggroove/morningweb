"use client";

import { useSyncExternalStore } from "react";
import { parseCart, readCartRaw, subscribeCart, type CartLine } from "@/lib/cart";
import type { ProductDetail } from "@/lib/content";

export type CartRow = CartLine & { index: number; product?: ProductDetail; inStock: boolean };

// The browser cart joined with the current catalogue (prices and availability from the server).
export function useCart(catalog: ProductDetail[]) {
  const raw = useSyncExternalStore(subscribeCart, readCartRaw, () => "[]");
  const lines = parseCart(raw);
  const rows: CartRow[] = lines.map((line, index) => {
    const product = catalog.find((p) => p.slug === line.id);
    const variant = product?.variants.find((v) => v.size === line.size && v.color === line.color);
    return {
      ...line,
      index,
      product: variant ? product : undefined,
      inStock: Boolean(variant?.inStock),
    };
  });
  const total = rows.reduce((sum, r) => sum + (r.product ? r.product.price * r.qty : 0), 0);
  return { lines, rows, total };
}
