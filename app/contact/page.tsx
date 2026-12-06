import type { Metadata } from "next";
import { PageShell } from "@/components/PageShell";
import { ContactForm } from "@/components/forms/ContactForm";
import { t } from "@/content/copy";
import { pageMeta } from "@/lib/seo";
import { getSettings } from "@/lib/content";

export const metadata: Metadata = pageMeta({
  title: t("contact"),
  description:
    "Get in touch with Morning Groove: general questions, bookings, venues, brands and press.",
  path: "/contact",
});

export default async function ContactPage() {
  const { email } = await getSettings();
  return (
    <PageShell title={t("contact")}>
      <ContactForm />
      <p className="m mu" style={{ marginTop: 30 }}>
        {["Instagram", "YouTube", email].filter(Boolean).join(" · ")}
      </p>
    </PageShell>
  );
}
