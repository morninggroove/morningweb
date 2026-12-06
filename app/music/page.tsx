import type { Metadata } from "next";
import { PageShell, Pending } from "@/components/PageShell";
import { t } from "@/content/copy";

export const metadata: Metadata = { title: t("music") };

export default function Page() {
  return (
    <PageShell title={t("music")}>
      <Pending phase={3} />
    </PageShell>
  );
}
