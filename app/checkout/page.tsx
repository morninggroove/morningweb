import type { Metadata } from "next";
import { PageShell, Pending } from "@/components/PageShell";
import { t } from "@/content/copy";

export const metadata: Metadata = { title: t("checkout") };

export default function Page() {
  return (
    <PageShell title={t("checkout")}>
      <Pending phase={6} />
    </PageShell>
  );
}
