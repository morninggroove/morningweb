import type { Metadata } from "next";
import { Suspense } from "react";
import { PageShell } from "@/components/PageShell";
import { SignInForm } from "@/components/admin/SignInForms";

export const metadata: Metadata = { title: "Admin sign in", robots: { index: false } };

async function Denied({
  searchParams,
}: {
  searchParams: PageProps<"/admin/login">["searchParams"];
}) {
  return (await searchParams).denied ? (
    <div className="note m">This account is not an editor. Ask an existing editor to add you.</div>
  ) : null;
}

export default function LoginPage({ searchParams }: PageProps<"/admin/login">) {
  return (
    <PageShell title="Admin">
      <Suspense fallback={null}>
        <Denied searchParams={searchParams} />
      </Suspense>
      <p className="art k" style={{ maxWidth: 620 }}>
        For Morning Groove editors. Enter your email and we&apos;ll send you a one-time sign-in
        link.
      </p>
      <SignInForm />
    </PageShell>
  );
}
