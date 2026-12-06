import type { Metadata } from "next";
import { PageShell } from "@/components/PageShell";
import { CartView } from "@/components/shop/CartView";
import { t } from "@/content/copy";
import { pageMeta } from "@/lib/seo";
import { getCatalog } from "@/lib/content";

export const metadata: Metadata = pageMeta({ title: t("cart"), path: "/cart", noindex: true });

// The cart lives in the visitor's browser; the page brings the current prices and stock.
export default async function CartPage() {
  return (
    <PageShell title={t("cart")}>
      <CartView catalog={await getCatalog()} />
    </PageShell>
  );
}
