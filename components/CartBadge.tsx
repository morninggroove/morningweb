"use client";

import Link from "next/link";
import { useSyncExternalStore } from "react";
import { t } from "@/content/copy";
import { countItems, readCartRaw, subscribeCart } from "@/lib/cart";

export function CartBadge({ onNavigate }: { onNavigate?: () => void }) {
  const raw = useSyncExternalStore(subscribeCart, readCartRaw, () => "[]");
  return (
    <Link href="/cart" className="m" id="cb" onClick={onNavigate}>
      {`${t("cart")} (${countItems(raw)})`}
    </Link>
  );
}
