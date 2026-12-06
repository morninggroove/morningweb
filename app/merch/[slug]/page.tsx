import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { BackLink } from "@/components/content/BackLink";
import { ProductTile } from "@/components/content/Tiles";
import { ProductView } from "@/components/shop/ProductView";
import { t } from "@/content/copy";
import { getCatalog } from "@/lib/content";
import { atLeastOne } from "@/lib/static-params";

// See app/artists/[slug]/page.tsx: navigation waits for the prerendered page.
export const instant = false;

export async function generateStaticParams() {
  return atLeastOne((await getCatalog()).map((p) => p.slug));
}

export async function generateMetadata({ params }: PageProps<"/merch/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const product = (await getCatalog()).find((p) => p.slug === slug);
  return product
    ? { title: product.title, description: product.body.slice(0, 160) || undefined }
    : {};
}

export default async function ProductPage({ params }: PageProps<"/merch/[slug]">) {
  const { slug } = await params;
  const catalog = await getCatalog();
  const product = catalog.find((p) => p.slug === slug);
  if (!product) notFound();
  const others = catalog.filter((p) => p.slug !== slug);
  const related = [
    ...others.filter((p) => p.category === product.category),
    ...others.filter((p) => p.category !== product.category),
  ].slice(0, 3);
  return (
    <section>
      <div className="w">
        <BackLink href="/merch" />
        <ProductView key={product.slug} product={product} />
        <h2 className="d" style={{ fontSize: 44, margin: "60px 0 18px" }}>
          {t("related")}
        </h2>
        <div className="pg2">
          {related.map((p) => (
            <ProductTile key={p.slug} product={p} />
          ))}
        </div>
      </div>
    </section>
  );
}
