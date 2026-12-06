import type { Metadata } from "next";
import { PageShell } from "@/components/PageShell";
import { EventsList } from "@/components/content/Lists";
import { t } from "@/content/copy";
import { getEvents } from "@/lib/content";

export const metadata: Metadata = { title: t("events") };

export default async function EventsPage() {
  return (
    <PageShell title={t("events")}>
      <EventsList events={await getEvents()} />
    </PageShell>
  );
}
