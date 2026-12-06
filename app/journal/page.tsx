import type { Metadata } from "next";
import { PageShell } from "@/components/PageShell";
import { JournalList } from "@/components/content/Lists";
import { t } from "@/content/copy";
import { pageMeta } from "@/lib/seo";
import { getArticles } from "@/lib/content";

export const metadata: Metadata = pageMeta({
  title: t("journal"),
  description:
    "Stories, interviews and places from the Morning Groove world: music, people and culture from Georgia.",
  path: "/journal",
});

export default async function JournalPage() {
  return (
    <PageShell title={t("journal")}>
      <JournalList articles={await getArticles()} />
    </PageShell>
  );
}
