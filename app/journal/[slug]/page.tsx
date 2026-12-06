import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { BackLink } from "@/components/content/BackLink";
import { JournalCard } from "@/components/content/Tiles";
import { bg } from "@/components/content/util";
import { t } from "@/content/copy";
import { getArticles } from "@/lib/content";
import { atLeastOne } from "@/lib/static-params";
import { JsonLd } from "@/components/JsonLd";
import { organization, pageMeta, siteUrl, summary } from "@/lib/seo";

// The whole page depends on the slug, and the prototype had no loading states, so navigation
// waits for the (prerendered) page instead of showing a placeholder first.
export const instant = false;

export async function generateStaticParams() {
  return atLeastOne((await getArticles()).map((a) => a.slug));
}

async function findArticle(slug: string) {
  const articles = await getArticles();
  return { article: articles.find((a) => a.slug === slug), articles };
}

export async function generateMetadata({
  params,
}: PageProps<"/journal/[slug]">): Promise<Metadata> {
  const { article } = await findArticle((await params).slug);
  return article
    ? pageMeta({
        title: article.title,
        description: summary(article.subtitle) ?? summary(article.body),
        path: `/journal/${article.slug}`,
        image: article.heroUrl,
        imageAlt: article.title,
        type: "article",
      })
    : {};
}

export default async function StoryPage({ params }: PageProps<"/journal/[slug]">) {
  const { article, articles } = await findArticle((await params).slug);
  if (!article) notFound();
  const related = articles
    .filter((x) => x.slug !== article.slug && x.category === article.category)
    .slice(0, 2);
  return (
    <section>
      <div className="w">
        <BackLink href="/journal" />
        <div className="hd" {...bg(article.heroUrl)} />
        <div className="m" style={{ color: "var(--or)" }}>
          {article.category}
        </div>
        <h1 className="d" style={{ fontSize: "clamp(44px,9vw,100px)", margin: "10px 0" }}>
          {article.title}
        </h1>
        <p className="art">{article.subtitle}</p>
        <p className="m mu">{`${article.author} · ${article.date}`}</p>
        <p className="art k" style={{ marginTop: 28 }}>
          {article.body}
        </p>
        {related.length ? (
          <>
            <h2 className="d" style={{ fontSize: 40, margin: "40px 0 16px" }}>
              {t("rel")}
            </h2>
            <div className="jg">
              {related.map((a, i) => (
                <JournalCard key={a.slug} article={a} big={i === 0} />
              ))}
            </div>
          </>
        ) : null}
      </div>
      <JsonLd
        data={{
          "@type": "Article",
          headline: article.title,
          url: `${siteUrl()}/journal/${article.slug}`,
          datePublished: article.date,
          ...(article.subtitle ? { description: article.subtitle } : {}),
          ...(article.heroUrl ? { image: [article.heroUrl] } : {}),
          ...(article.author ? { author: { "@type": "Person", name: article.author } } : {}),
          publisher: organization(),
          inLanguage: "en",
        }}
      />
    </section>
  );
}
