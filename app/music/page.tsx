import type { Metadata } from "next";
import { PageShell } from "@/components/PageShell";
import { MusicList } from "@/components/content/Lists";
import { t } from "@/content/copy";
import { getTracks } from "@/lib/content";

export const metadata: Metadata = { title: t("music") };

export default async function MusicPage() {
  return (
    <PageShell title={t("music")}>
      <MusicList tracks={await getTracks()} />
    </PageShell>
  );
}
