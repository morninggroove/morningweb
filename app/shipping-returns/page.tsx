import type { Metadata } from "next";
import { LegalPage } from "@/components/LegalPage";
import { LEGAL_UPDATED, shipping } from "@/content/legal";
import { pageMeta } from "@/lib/seo";

export const metadata: Metadata = pageMeta({
  title: "Shipping & returns",
  description:
    "Delivery across Georgia, cash on delivery, returns and faulty items for Morning Groove merch.",
  path: "/shipping-returns",
  languages: { en: "/shipping-returns", ka: "/ka/shipping-returns" },
});

export default function Page() {
  return (
    <LegalPage
      title="Shipping & returns"
      updated={`Last updated ${LEGAL_UPDATED}`}
      other={{ href: "/ka/shipping-returns", label: "ქართულად", lang: "ka" }}
      {...shipping}
    />
  );
}
