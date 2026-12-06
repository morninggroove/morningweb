import type { Metadata } from "next";
import { PageShell, Pending } from "@/components/PageShell";
import { t } from "@/content/copy";

export const metadata: Metadata = { title: t("partners") };

export default function Page() {
  return (
    <PageShell title={t("partners")}>
      <Pending phase={4} />
    </PageShell>
  );
}
