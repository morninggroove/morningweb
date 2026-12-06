import type { Metadata } from "next";
import { LegalPage } from "@/components/LegalPage";
import { LEGAL_UPDATED, privacy } from "@/content/legal";
import { pageMeta } from "@/lib/seo";

export const metadata: Metadata = pageMeta({
  title: "Privacy",
  description: "How Morning Groove collects, uses and protects your personal information.",
  path: "/privacy",
});

export default function Page() {
  return <LegalPage title="Privacy" updated={LEGAL_UPDATED} {...privacy} />;
}
