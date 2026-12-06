import type { Metadata } from "next";
import { PageShell } from "@/components/PageShell";
import { CheckoutView } from "@/components/shop/CheckoutView";
import { t } from "@/content/copy";
import { pageMeta } from "@/lib/seo";
import { getCatalog } from "@/lib/content";

export const metadata: Metadata = pageMeta({
  title: t("checkout"),
  path: "/checkout",
  noindex: true,
});

export default async function CheckoutPage() {
  return (
    <PageShell title={t("checkout")}>
      <CheckoutView catalog={await getCatalog()} />
    </PageShell>
  );
}
