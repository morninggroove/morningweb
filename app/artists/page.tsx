import type { Metadata } from "next";
import { PageShell, Pending } from "@/components/PageShell";
import { t } from "@/content/copy";

export const metadata: Metadata = { title: t("artists") };

export default function Page() {
  return (
    <PageShell title={t("artists")}>
      <Pending phase={3} />
    </PageShell>
  );
}
