import type { Metadata } from "next";
import { Headline } from "@/components/content/Headline";
import { MerchList } from "@/components/shop/MerchList";
import { t } from "@/content/copy";
import { getCatalog } from "@/lib/content";

export const metadata: Metadata = { title: t("merch") };

export default async function MerchPage() {
  return (
    <section>
      <div className="w">
        <div className="m ac">{t("store")}</div>
        <h1 className="d hx">
          <Headline text={t("hl_merch")} />
        </h1>
        <p className="art k" style={{ maxWidth: 620 }}>
          {t("merch_intro")}
        </p>
        <MerchList products={await getCatalog()} />
      </div>
    </section>
  );
}
