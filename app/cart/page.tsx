import type { Metadata } from "next";
import { PageShell } from "@/components/PageShell";
import { CartView } from "@/components/shop/CartView";
import { t } from "@/content/copy";
import { getCatalog } from "@/lib/content";

export const metadata: Metadata = { title: t("cart"), robots: { index: false } };

// The cart lives in the visitor's browser; the page brings the current prices and stock.
export default async function CartPage() {
  return (
    <PageShell title={t("cart")}>
      <CartView catalog={await getCatalog()} />
    </PageShell>
  );
}
