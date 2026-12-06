import type { Metadata } from "next";
import { PageShell } from "@/components/PageShell";
import { JournalList } from "@/components/content/Lists";
import { t } from "@/content/copy";
import { getArticles } from "@/lib/content";

export const metadata: Metadata = { title: t("journal") };

export default async function JournalPage() {
  return (
    <PageShell title={t("journal")}>
      <JournalList articles={await getArticles()} />
    </PageShell>
  );
}
