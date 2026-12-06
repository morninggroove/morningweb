import type { Metadata } from "next";
import { PageShell } from "@/components/PageShell";
import { EventsList } from "@/components/content/Lists";
import { t } from "@/content/copy";
import { pageMeta } from "@/lib/seo";
import { getEvents } from "@/lib/content";

export const metadata: Metadata = pageMeta({
  title: t("events"),
  description:
    "Upcoming and past Morning Groove events: club nights, sessions and festivals in Georgia.",
  path: "/events",
});

export default async function EventsPage() {
  return (
    <PageShell title={t("events")}>
      <EventsList events={await getEvents()} />
    </PageShell>
  );
}
