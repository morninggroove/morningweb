"use server";

import { createClient } from "@supabase/supabase-js";
import { redirect } from "next/navigation";
import { after } from "next/server";
import { config } from "@/lib/config";
import { allowSubmission, clientIp } from "@/lib/forms/limits";
import type { FormState } from "@/lib/forms/options";
import { supabasePublishableKey, supabaseUrl } from "@/lib/supabase/env";
import { sessionClient } from "@/lib/supabase/server";
import { reportError } from "@/lib/report";

// Requesting a link needs no session (and must not touch cookies after the reply is sent).
const authClient = () =>
  createClient(supabaseUrl(), supabasePublishableKey(), {
    auth: { persistSession: false, autoRefreshToken: false, flowType: "implicit" },
  });

const EMAIL = /^[A-Za-z0-9._%+-]+@[A-Za-z0-9-]+(\.[A-Za-z0-9-]+)*\.[A-Za-z]{2,}$/;
const SENT =
  "If this address belongs to an editor, a sign-in link is on its way. Check your inbox.";

// Emails a one-time sign-in link. Same reply, at the same speed, whether or not the address is an
// editor's: the request to Supabase runs after the reply. Supabase checks the Turnstile token
// itself (auth captcha), so its sign-in API can't be used directly to skip it.
export async function requestSignIn(_prev: FormState, formData: FormData): Promise<FormState> {
  const email = String(formData.get("email") ?? "")
    .trim()
    .toLowerCase();
  if (!EMAIL.test(email))
    return { ok: false, message: "Please enter a valid email.", values: { email } };
  const captchaToken = String(formData.get("cf-turnstile-response") ?? "");
  if (!captchaToken) {
    return {
      ok: false,
      message: "Please wait a moment for the security check, then try again.",
      values: { email },
    };
  }
  if (!(await allowSubmission("login", await clientIp()))) {
    return {
      ok: false,
      message: "Too many attempts. Please wait a few minutes and try again.",
      values: { email },
    };
  }
  const redirectTo = `${config.siteUrl()}/admin`;
  after(async () => {
    const { error } = await authClient().auth.signInWithOtp({
      email,
      options: { shouldCreateUser: false, emailRedirectTo: redirectTo, captchaToken },
    });
    // Unknown addresses fail here on purpose (no sign-ups); nothing to report.
    if (error && error.status !== 422 && error.status !== 400)
      reportError("Sign-in email failed", error);
  });
  return { ok: true, message: SENT };
}

// The emailed link opens a page with a button that calls this, so link scanners in mail systems
// can't use up the one-time token.
export async function confirmSignIn(_prev: FormState, formData: FormData): Promise<FormState> {
  const tokenHash = String(formData.get("token_hash") ?? "");
  const supabase = await sessionClient();
  const { error } = await supabase.auth.verifyOtp({ token_hash: tokenHash, type: "email" });
  if (error)
    return {
      ok: false,
      message: "This sign-in link is invalid or has expired. Request a new one.",
    };
  redirect("/admin");
}

export async function signOut() {
  const supabase = await sessionClient();
  await supabase.auth.signOut();
  redirect("/admin/login");
}
