import type { Metadata } from "next";
import { LegalPage } from "@/components/LegalPage";
import { LEGAL_UPDATED, terms } from "@/content/legal";
import { pageMeta } from "@/lib/seo";

export const metadata: Metadata = pageMeta({
  title: "Terms",
  description: "Terms for using the Morning Groove website, booking inquiries and order requests.",
  path: "/terms",
});

export default function Page() {
  return <LegalPage title="Terms" updated={LEGAL_UPDATED} {...terms} />;
}
