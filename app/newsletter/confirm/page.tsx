import type { Metadata } from "next";
import { Suspense } from "react";
import { PageShell } from "@/components/PageShell";
import { ConfirmSubscription } from "@/components/forms/ConfirmSubscription";
import { t } from "@/content/copy";

export const metadata: Metadata = { title: t("sub_h"), robots: { index: false } };

async function Confirm({
  searchParams,
}: {
  searchParams: PageProps<"/newsletter/confirm">["searchParams"];
}) {
  const token = (await searchParams).token;
  return typeof token === "string" && token ? (
    <ConfirmSubscription token={token} />
  ) : (
    <p className="art k">{t("sub_invalid")}</p>
  );
}

export default function ConfirmPage({ searchParams }: PageProps<"/newsletter/confirm">) {
  return (
    <PageShell title={t("sub_h")}>
      <Suspense fallback={null}>
        <Confirm searchParams={searchParams} />
      </Suspense>
    </PageShell>
  );
}
