import type { Metadata } from "next";
import { GeorgianScope } from "@/components/GeorgianScope";
import { LegalPage } from "@/components/LegalPage";
import { LEGAL_UPDATED_KA, termsKa } from "@/content/legal-ka";
import { pageMeta } from "@/lib/seo";

export const metadata: Metadata = pageMeta({
  title: "წესები და პირობები",
  description: "Morning Groove-ის ვებგვერდით სარგებლობის, ბუქინგისა და შეკვეთის წესები.",
  path: "/ka/terms",
  languages: { en: "/terms", ka: "/ka/terms" },
  locale: "ka_GE",
});

export default function Page() {
  return (
    <GeorgianScope>
      <LegalPage
        title="წესები და პირობები"
        updated={`ბოლო განახლება: ${LEGAL_UPDATED_KA}`}
        other={{ href: "/terms", label: "In English", lang: "en" }}
        {...termsKa}
      />
    </GeorgianScope>
  );
}
