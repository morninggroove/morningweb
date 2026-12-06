import type { Metadata } from "next";
import { PageShell } from "@/components/PageShell";
import { t } from "@/content/copy";
import { pageMeta } from "@/lib/seo";

export const metadata: Metadata = pageMeta({
  title: t("about"),
  description:
    "Morning Groove is an independent musical movement turned cultural platform from Georgia: music, people, places and energy.",
  path: "/about",
});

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
