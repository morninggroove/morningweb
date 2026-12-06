import type { Metadata } from "next";
import { Suspense } from "react";
import { PageShell } from "@/components/PageShell";
import { ConfirmSignInForm } from "@/components/admin/SignInForms";

export const metadata: Metadata = { title: "Admin sign in", robots: { index: false } };

async function Confirm({
  searchParams,
}: {
  searchParams: PageProps<"/admin/auth/confirm">["searchParams"];
}) {
  const { token_hash } = await searchParams;
  if (typeof token_hash !== "string" || !token_hash) {
    return <p className="art k">This sign-in link is incomplete. Request a new one.</p>;
  }
  return <ConfirmSignInForm tokenHash={token_hash} />;
}

export default function ConfirmPage({ searchParams }: PageProps<"/admin/auth/confirm">) {
  return (
    <PageShell title="Admin">
      <Suspense fallback={null}>
        <Confirm searchParams={searchParams} />
      </Suspense>
    </PageShell>
  );
}
