"use server";

import { requireEditor } from "@/lib/admin/auth";
import { refreshTags } from "@/lib/admin/refresh";
import type { FormState } from "@/lib/forms/options";

const URL_RE = /^https?:\/\/\S+$/i;
const EMAIL = /^[A-Za-z0-9._%+-]+@[A-Za-z0-9-]+(\.[A-Za-z0-9-]+)*\.[A-Za-z]{2,}$/;

export async function saveSettings(_prev: FormState, fd: FormData): Promise<FormState> {
  const { supabase } = await requireEditor();
  const get = (k: string) => String(fd.get(k) ?? "").trim();
  const social = {
    instagram: get("instagram"),
    youtube: get("youtube"),
    soundcloud: get("soundcloud"),
  };
  const email = get("email");
  const errors: Record<string, string> = {};
  for (const [k, v] of Object.entries(social))
    if (v && !URL_RE.test(v)) errors[k] = "Must start with https://";
  if (email && !EMAIL.test(email)) errors.email = "Enter a valid email.";
  if (Object.keys(errors).length)
    return {
      ok: false,
      message: "Check the highlighted fields.",
      fieldErrors: errors,
      values: { ...social, email },
    };
  await supabase
    .from("site_settings")
    .upsert([
      { key: "social", value: social },
      { key: "contact", value: { email } },
    ])
    .throwOnError();
  refreshTags(["settings"]);
  return {
    ok: true,
    message: "Saved. The site shows the new links now.",
    values: { ...social, email },
  };
}
