import type { Metadata } from "next";
import { PageShell, Pending } from "@/components/PageShell";
import { t } from "@/content/copy";

export const metadata: Metadata = { title: t("merch") };

export default function Page() {
  return (
    <PageShell title={t("merch")}>
      <Pending phase={6} />
    </PageShell>
  );
}
