import { PageShell } from "./PageShell";

export type LegalSection = { heading: string; text: string };

// Privacy, Terms, Shipping & returns: plain sections in the site's text styles.
export function LegalPage({
  title,
  updated,
  intro,
  sections,
}: {
  title: string;
  updated: string;
  intro: string;
  sections: LegalSection[];
}) {
  return (
    <PageShell title={title}>
      <p className="m mu">{`Last updated ${updated}`}</p>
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

const slug = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-");
