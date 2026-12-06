import type { Metadata } from "next";
import { LegalPage } from "@/components/LegalPage";
import { LEGAL_UPDATED, shipping } from "@/content/legal";
import { pageMeta } from "@/lib/seo";

export const metadata: Metadata = pageMeta({
  title: "Shipping & returns",
  description: "Delivery, returns and faulty items for Morning Groove merch.",
  path: "/shipping-returns",
});

export default function Page() {
  return <LegalPage title="Shipping & returns" updated={LEGAL_UPDATED} {...shipping} />;
}
