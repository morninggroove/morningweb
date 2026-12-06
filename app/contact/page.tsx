import type { Metadata } from "next";
import { PageShell, Pending } from "@/components/PageShell";
import { t } from "@/content/copy";

export const metadata: Metadata = { title: t("contact") };

export default function Page() {
  return (
    <PageShell title={t("contact")}>
      <Pending phase={4} />
    </PageShell>
  );
}
