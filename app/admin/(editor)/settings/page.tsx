import type { Metadata } from "next";
import { Suspense } from "react";
import { SettingsForm } from "@/components/admin/SettingsForm";
import { requireEditor } from "@/lib/admin/auth";

export const metadata: Metadata = { title: "Admin", robots: { index: false } };

async function Settings() {
  const { supabase } = await requireEditor();
  const { data } = await supabase.from("site_settings").select("key, value").throwOnError();
  const by = Object.fromEntries(
    data.map((r) => [r.key, (r.value ?? {}) as Record<string, string>]),
  );
  return (
    <SettingsForm
      initial={{
        instagram: by.social?.instagram ?? "",
        youtube: by.social?.youtube ?? "",
        soundcloud: by.social?.soundcloud ?? "",
        email: by.contact?.email ?? "",
      }}
    />
  );
}

export default function SettingsPage() {
  return (
    <Suspense fallback={<p className="m mu">Loading…</p>}>
      <Settings />
    </Suspense>
  );
}
