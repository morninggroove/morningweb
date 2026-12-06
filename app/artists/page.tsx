import type { Metadata } from "next";
import { PageShell } from "@/components/PageShell";
import { ArtistsList } from "@/components/content/Lists";
import { t } from "@/content/copy";
import { getArtists } from "@/lib/content";

export const metadata: Metadata = { title: t("artists") };

export default async function ArtistsPage() {
  return (
    <PageShell title={t("artists")}>
      <ArtistsList artists={await getArtists()} />
    </PageShell>
  );
}
