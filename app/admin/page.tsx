import type { Metadata } from "next";
import { PageShell, Pending } from "@/components/PageShell";
import { t } from "@/content/copy";

export const metadata: Metadata = { title: t("adm"), robots: { index: false } };

export default function AdminPage() {
  return (
    <PageShell title={t("adm")}>
      <Pending phase={5} />
    </PageShell>
  );
}
