import type { Metadata } from "next";
import { PageShell } from "@/components/PageShell";
import { CheckoutView } from "@/components/shop/CheckoutView";
import { t } from "@/content/copy";
import { getCatalog } from "@/lib/content";

export const metadata: Metadata = { title: t("checkout"), robots: { index: false } };

export default async function CheckoutPage() {
  return (
    <PageShell title={t("checkout")}>
      <CheckoutView catalog={await getCatalog()} />
    </PageShell>
  );
}
