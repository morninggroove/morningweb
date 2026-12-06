import Link from "next/link";
import { PageShell } from "./PageShell";

export type LegalSection = { heading: string; text: string };

// Privacy, Terms, Shipping & returns (English and Georgian): plain sections in the site's text
// styles, with a link to the same page in the other language.
export function LegalPage({
  title,
  updated,
  intro,
  sections,
  other,
}: {
  title: string;
  updated: string; // "Last updated 7 December 2026", already in the page's language
  intro: string;
  sections: LegalSection[];
  other: { href: string; label: string; lang: "en" | "ka" };
}) {
  return (
    <PageShell title={title}>
      <p className="m mu">
        {updated}
        {" · "}
        <Link href={other.href} hrefLang={other.lang} lang={other.lang} className="lgl">
          {other.label}
        </Link>
      </p>
      <p className="art" style={{ margin: "24px 0 8px" }}>
        {intro}
      </p>
      {sections.map((s) => (
        <section key={s.heading} aria-labelledby={slug(s.heading)}>
          <h2 id={slug(s.heading)} className="d" style={{ fontSize: 34, margin: "44px 0 12px" }}>
            {s.heading}
          </h2>
          <p className="body">{s.text}</p>
        </section>
      ))}
    </PageShell>
  );
}

// Heading ids; Georgian letters kept as they are (valid in ids).
const slug = (s: string) =>
  s
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, "-")
    .replace(/^-|-$/g, "");
