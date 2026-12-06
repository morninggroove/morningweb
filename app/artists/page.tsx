import type { Metadata } from "next";
import { PageShell } from "@/components/PageShell";
import { ArtistsList } from "@/components/content/Lists";
import { t } from "@/content/copy";
import { pageMeta } from "@/lib/seo";
import { getArtists } from "@/lib/content";

export const metadata: Metadata = pageMeta({
  title: t("artists"),
  description: "DJs and artists of the Morning Groove network: profiles, sessions and booking.",
  path: "/artists",
});

export default async function ArtistsPage() {
  return (
    <PageShell title={t("artists")}>
      <ArtistsList artists={await getArtists()} />
    </PageShell>
  );
}
