import type { Metadata } from "next";
import { GeorgianScope } from "@/components/GeorgianScope";
import { LegalPage } from "@/components/LegalPage";
import { LEGAL_UPDATED_KA, shippingKa } from "@/content/legal-ka";
import { pageMeta } from "@/lib/seo";

export const metadata: Metadata = pageMeta({
  title: "მიწოდება და დაბრუნება",
  description:
    "Morning Groove-ის პროდუქციის მიწოდება საქართველოში, ნაღდი ანგარიშსწორება, დაბრუნება და ხარვეზიანი პროდუქცია.",
  path: "/ka/shipping-returns",
  languages: { en: "/shipping-returns", ka: "/ka/shipping-returns" },
  locale: "ka_GE",
});

export default function Page() {
  return (
    <GeorgianScope>
      <LegalPage
        title="მიწოდება და დაბრუნება"
        updated={`ბოლო განახლება: ${LEGAL_UPDATED_KA}`}
        other={{ href: "/shipping-returns", label: "In English", lang: "en" }}
        {...shippingKa}
      />
    </GeorgianScope>
  );
}
