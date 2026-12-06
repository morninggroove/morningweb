import type { Metadata } from "next";
import { PageShell } from "@/components/PageShell";
import { ContactForm } from "@/components/forms/ContactForm";
import { t } from "@/content/copy";
import { pageMeta } from "@/lib/seo";
import { getPartners } from "@/lib/content";
import { safeUrl } from "@/lib/site";

export const metadata: Metadata = pageMeta({
  title: t("partners"),
  description:
    "Venues, brands and festivals Morning Groove works with, and how to become a partner.",
  path: "/partners",
});

const OFFERS = ["o1", "o2", "o3", "o4", "o5", "o6"] as const;

export default async function PartnersPage() {
  const partners = await getPartners();
  return (
    <PageShell title={t("partners")}>
      <p className="art k">{t("pt")}</p>
      <div className="two" style={{ margin: "36px 0" }}>
        {OFFERS.map((o) => (
          <div key={o} className="ar">
            <h3 className="d" style={{ fontSize: 30 }}>
              {t(o)}
            </h3>
          </div>
        ))}
      </div>
      <div className="chips">
        {partners.map((p) => {
          const url = safeUrl(p.url);
          return url ? (
            <a key={p.name} className="chip" href={url} target="_blank" rel="noopener">
              {p.name}
            </a>
          ) : (
            <span key={p.name} className="chip">
              {p.name}
            </span>
          );
        })}
      </div>
      <h2 className="d" style={{ fontSize: 44, margin: "40px 0 20px" }}>
        {t("contact")}
      </h2>
      <ContactForm />
    </PageShell>
  );
}
