"use client";

import { useActionState } from "react";
import { saveSettings } from "@/app/admin/settings-actions";
import type { FormState } from "@/lib/forms/options";

const FIELDS = [
  ["instagram", "Instagram link", "url"],
  ["youtube", "YouTube channel link", "url"],
  ["soundcloud", "SoundCloud link", "url"],
  ["email", "Public contact email", "email"],
] as const;

export function SettingsForm({ initial }: { initial: Record<string, string> }) {
  const [state, action, pending] = useActionState(saveSettings, {
    ok: true,
    message: "",
    values: initial,
  } as FormState);
  const v = state.values ?? initial;
  return (
    <form className="af" action={action} noValidate>
      <small className="m mu">
        Shown in the footer, the Follow band and the Contact page. Empty links show “link to be
        added”.
      </small>
      {FIELDS.map(([name, label, type]) => (
        <label key={name}>
          <span className="m">{label}</span>
          <input name={name} type={type} defaultValue={v[name] ?? ""} key={v[name]} />
          {state.fieldErrors?.[name] ? (
            <small className="fe">{state.fieldErrors[name]}</small>
          ) : null}
        </label>
      ))}
      <div className="er" role="status" aria-live="polite">
        {pending ? "Saving…" : state.message}
      </div>
      <button className="btn p" type="submit" disabled={pending}>
        Save
      </button>
    </form>
  );
}
