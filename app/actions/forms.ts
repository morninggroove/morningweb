"use server";

import { randomUUID } from "node:crypto";
import { after } from "next/server";
import { t, type CopyKey } from "@/content/copy";
import { config } from "@/lib/config";
import { bookingEmails, confirmSubscriptionEmail, contactEmails } from "@/lib/forms/emails";
import { allowMailTo, allowSubmission, clientIp } from "@/lib/forms/limits";
import { sendAll, sendMail, type Mail } from "@/lib/forms/mail";
import { EVENT_TYPES, PURPOSES, type FormState } from "@/lib/forms/options";
import { bookingSchema, contactSchema, fieldErrors, newsletterSchema } from "@/lib/forms/schemas";
import { verifyHuman } from "@/lib/forms/turnstile";
import { adminClient } from "@/lib/supabase/admin";
import { publicClient } from "@/lib/supabase/public";

// Public form submissions. Every action: validate → spam check → rate limit → save → email.
// Saving uses the secret key (visitors have no write access), only after all checks pass.

type Raw = Record<string, string>;

function readForm(formData: FormData, fields: string[]): Raw {
  return Object.fromEntries(fields.map((f) => [f, String(formData.get(f) ?? "")]));
}

const fail = (message: CopyKey, values: Raw, errors?: Record<string, string>): FormState => ({
  ok: false,
  message: t(message),
  values,
  fieldErrors:
    errors && Object.fromEntries(Object.entries(errors).map(([k, v]) => [k, t(v as CopyKey)])),
});

// Turnstile (issued for this site and this form) + per-visitor rate limit.
// Returns an error state, or null to continue.
async function guard(form: string, formData: FormData, values: Raw): Promise<FormState | null> {
  const ip = await clientIp();
  const token = String(formData.get("cf-turnstile-response") ?? "");
  if (!(await verifyHuman(token, ip, form))) return fail("err_human", values);
  return (await allowSubmission(form, ip)) ? null : fail("err_rate", values);
}

// The team notification always goes; the confirmation to the (unverified) sender only while
// that address is under its hourly limit.
async function sendWithConfirmation(team: Mail, confirmation: Mail) {
  await sendAll((await allowMailTo(confirmation.to)) ? [team, confirmation] : [team]);
}

export async function submitContact(_prev: FormState, formData: FormData): Promise<FormState> {
  const values = readForm(formData, ["name", "email", "purpose", "message"]);
  const parsed = contactSchema.safeParse(values);
  if (!parsed.success) return fail("bad", values);
  const teamEmail = config.teamEmail(); // fail on missing settings before saving anything
  const blocked = await guard("contact", formData, values);
  if (blocked) return blocked;

  const m = parsed.data;
  const { error } = await adminClient().from("messages").insert(m);
  if (error) {
    console.error("Saving contact message failed", error.message);
    return fail("b_err", values);
  }
  const purposeLabel = t(PURPOSES.find(([v]) => v === m.purpose)![1]);
  const [team, confirmation] = contactEmails({ ...m, purpose: purposeLabel }, teamEmail);
  await sendWithConfirmation(team, confirmation);
  return { ok: true, message: t("ok") };
}

export async function subscribe(_prev: FormState, formData: FormData): Promise<FormState> {
  const values = readForm(formData, ["email"]);
  const parsed = newsletterSchema.safeParse(values);
  if (!parsed.success) return fail("bad", values);
  const siteUrl = config.siteUrl();
  const blocked = await guard("newsletter", formData, values);
  if (blocked) return blocked;

  const email = parsed.data.email;
  const db = adminClient();
  const { error } = await db
    .from("subscribers")
    .upsert({ email }, { onConflict: "email", ignoreDuplicates: true });
  if (error) {
    console.error("Saving subscriber failed", error.message);
    return fail("b_err", values);
  }
  const { data: sub } = await db
    .from("subscribers")
    .select("id, confirm_token, confirmed_at, unsubscribed_at")
    .eq("email", email)
    .single();

  if (sub && (!sub.confirmed_at || sub.unsubscribed_at)) {
    let token = sub.confirm_token;
    if (sub.unsubscribed_at) {
      // Coming back after unsubscribing: new link, so old confirmation links stay dead.
      token = randomUUID();
      await db
        .from("subscribers")
        .update({ confirm_token: token, confirmed_at: null, unsubscribed_at: null })
        .eq("id", sub.id);
    }
    const link = `${siteUrl}/newsletter/confirm?token=${token}`;
    // Sent after the response, so the reply takes the same time whether or not the address is
    // already subscribed (the form must not reveal who is on the list).
    after(async () => {
      if (await allowMailTo(email)) {
        await sendMail(confirmSubscriptionEmail(email, link)).catch((e) => console.error(e));
      }
    });
  }
  return { ok: true, message: t("sub_ok") };
}

export async function submitBooking(_prev: FormState, formData: FormData): Promise<FormState> {
  const fields = [
    "name",
    "company",
    "email",
    "phone",
    "evdate",
    "evloc",
    "evtype",
    "artist",
    "direction",
    "budget",
    "info",
  ];
  const values = readForm(formData, fields);
  const parsed = bookingSchema.safeParse(values);
  if (!parsed.success) return fail("bad", values, fieldErrors(parsed.error));
  const bookingEmail = config.bookingEmail();
  const blocked = await guard("booking", formData, values);
  if (blocked) return blocked;

  const b = parsed.data;
  // Looked up as a visitor, so only published artists match (no hints about unannounced ones).
  const { data: artist } = b.artist
    ? await publicClient().from("artists").select("id, name").eq("slug", b.artist).maybeSingle()
    : { data: null };
  const { error } = await adminClient()
    .from("bookings")
    .insert({
      name: b.name,
      company: b.company,
      email: b.email,
      phone: b.phone,
      event_date: b.evdate,
      location: b.evloc,
      event_type: b.evtype,
      artist_id: artist?.id ?? null,
      artist_name: artist?.name ?? "",
      musical_direction: b.direction,
      budget: b.budget,
      info: b.info,
    });
  if (error) {
    console.error("Saving booking failed", error.message);
    return fail("b_err", values);
  }
  const rows: [string, string][] = [
    [t("b_name"), b.name],
    [t("b_company"), b.company],
    [t("email"), b.email],
    [t("b_phone"), b.phone],
    [t("b_date"), b.evdate],
    [t("b_loc"), b.evloc],
    [t("b_type"), t(EVENT_TYPES.find(([v]) => v === b.evtype)![1])],
    [t("b_artist"), artist?.name ?? t("b_noart")],
    [t("b_dir"), b.direction],
    [t("b_budget"), b.budget],
    [t("b_info"), b.info],
  ];
  const [team, confirmation] = bookingEmails(rows, { name: b.name, email: b.email }, bookingEmail);
  await sendWithConfirmation(team, confirmation);
  return { ok: true, message: t("b_ok") };
}

export async function confirmSubscription(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  const token = String(formData.get("token") ?? "");
  if (!/^[0-9a-f-]{36}$/i.test(token)) return { ok: false, message: t("sub_invalid") };
  const { data, error } = await adminClient()
    .from("subscribers")
    .update({ confirmed_at: new Date().toISOString() })
    .eq("confirm_token", token)
    .is("confirmed_at", null)
    .select("id");
  if (error) {
    console.error("Confirming subscription failed", error.message);
    return { ok: false, message: t("b_err") };
  }
  return data.length
    ? { ok: true, message: t("sub_done") }
    : { ok: false, message: t("sub_invalid") };
}
