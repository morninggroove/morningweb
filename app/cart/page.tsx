import type { Metadata } from "next";
import { PageShell, Pending } from "@/components/PageShell";
import { t } from "@/content/copy";

export const metadata: Metadata = { title: t("cart") };

export default function Page() {
  return (
    <PageShell title={t("cart")}>
      <Pending phase={6} />
    </PageShell>
  );
}
