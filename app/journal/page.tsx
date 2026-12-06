import type { Metadata } from "next";
import { PageShell, Pending } from "@/components/PageShell";
import { t } from "@/content/copy";

export const metadata: Metadata = { title: t("journal") };

export default function Page() {
  return (
    <PageShell title={t("journal")}>
      <Pending phase={3} />
    </PageShell>
  );
}
