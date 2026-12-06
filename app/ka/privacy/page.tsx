import type { Metadata } from "next";
import { GeorgianScope } from "@/components/GeorgianScope";
import { LegalPage } from "@/components/LegalPage";
import { LEGAL_UPDATED_KA, privacyKa } from "@/content/legal-ka";
import { pageMeta } from "@/lib/seo";

export const metadata: Metadata = pageMeta({
  title: "კონფიდენციალურობის პოლიტიკა",
  description: "როგორ აგროვებს, იყენებს და იცავს Morning Groove თქვენს პერსონალურ მონაცემებს.",
  path: "/ka/privacy",
  languages: { en: "/privacy", ka: "/ka/privacy" },
  locale: "ka_GE",
});

export default function Page() {
  return (
    <GeorgianScope>
      <LegalPage
        title="კონფიდენციალურობის პოლიტიკა"
        updated={`ბოლო განახლება: ${LEGAL_UPDATED_KA}`}
        other={{ href: "/privacy", label: "In English", lang: "en" }}
        {...privacyKa}
      />
    </GeorgianScope>
  );
}
