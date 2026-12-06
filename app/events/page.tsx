import type { Metadata } from "next";
import { PageShell, Pending } from "@/components/PageShell";
import { t } from "@/content/copy";

export const metadata: Metadata = { title: t("events") };

export default function Page() {
  return (
    <PageShell title={t("events")}>
      <Pending phase={3} />
    </PageShell>
  );
}
