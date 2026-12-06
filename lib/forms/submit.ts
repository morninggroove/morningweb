import "server-only";
import { t, type CopyKey } from "@/content/copy";
import { allowMailTo, allowSubmission, clientIp } from "./limits";
import { sendAll, type Mail } from "./mail";
import type { FormState } from "./options";
import { verifyHuman } from "./turnstile";

// Shared steps of the public form actions (app/actions/*).

export type Raw = Record<string, string>;

export function readForm(formData: FormData, fields: string[]): Raw {
  return Object.fromEntries(fields.map((f) => [f, String(formData.get(f) ?? "")]));
}

export const fail = (
  message: CopyKey,
  values: Raw,
  errors?: Record<string, string>,
): FormState => ({
  ok: false,
  message: t(message),
  values,
  fieldErrors:
    errors && Object.fromEntries(Object.entries(errors).map(([k, v]) => [k, t(v as CopyKey)])),
});

// Turnstile (issued for this site and this form) + per-visitor rate limit.
// Returns an error state, or null to continue.
export async function guard(
  form: string,
  formData: FormData,
  values: Raw,
): Promise<FormState | null> {
  const ip = await clientIp();
  const token = String(formData.get("cf-turnstile-response") ?? "");
  if (!(await verifyHuman(token, ip, form))) return fail("err_human", values);
  return (await allowSubmission(form, ip)) ? null : fail("err_rate", values);
}

// The team notification always goes; the confirmation to the (unverified) sender only while
// that address is under its hourly limit.
export async function sendWithConfirmation(team: Mail, confirmation: Mail) {
  await sendAll((await allowMailTo(confirmation.to)) ? [team, confirmation] : [team]);
}
