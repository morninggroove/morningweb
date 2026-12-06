import type { Metadata } from "next";
import { PageShell, Pending } from "@/components/PageShell";
import { t } from "@/content/copy";

export const metadata: Metadata = { title: t("booking") };

export default function Page() {
  return (
    <PageShell title={t("booking")}>
      <Pending phase={4} />
    </PageShell>
  );
}
