import type { Metadata } from "next";
import { PageShell } from "@/components/PageShell";
import { MusicList } from "@/components/content/Lists";
import { t } from "@/content/copy";
import { pageMeta } from "@/lib/seo";
import { getTracks } from "@/lib/content";

export const metadata: Metadata = pageMeta({
  title: t("music"),
  description: "Morning Groove sessions, DJ sets and live recordings to watch and listen to.",
  path: "/music",
});

export default async function MusicPage() {
  return (
    <PageShell title={t("music")}>
      <MusicList tracks={await getTracks()} />
    </PageShell>
  );
}
