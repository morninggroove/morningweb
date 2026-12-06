import type { Metadata } from "next";
import { PageShell } from "@/components/PageShell";
import { t } from "@/content/copy";

export const metadata: Metadata = { title: t("about") };

export default function AboutPage() {
  return (
    <PageShell title={t("about")}>
      <p className="art">{t("ab1")}</p>
      <p className="body" style={{ marginTop: 24 }}>
        {t("ab2")}
      </p>
    </PageShell>
  );
}
