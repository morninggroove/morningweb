"use client";

import { useActionState } from "react";
import { submitContact } from "@/app/actions/forms";
import { t } from "@/content/copy";
import { PURPOSES, initialFormState } from "@/lib/forms/options";
import { Turnstile } from "./Turnstile";

// Contact form (prototype `form("contact")`).
export function ContactForm() {
  const [state, action, pending] = useActionState(submitContact, initialFormState);
  const v = state.ok ? {} : (state.values ?? {});
  return (
    <form className="f" action={action} noValidate>
      <label className="m">
        {t("name")}
        <input name="name" autoComplete="name" defaultValue={v.name} />
      </label>
      <label className="m">
        {t("email")}
        <input name="email" type="email" autoComplete="email" defaultValue={v.email} />
      </label>
      <label className="m">
        {t("purpose")}
        <select name="purpose" key={v.purpose ?? "general"} defaultValue={v.purpose ?? "general"}>
          {PURPOSES.map(([value, label]) => (
            <option key={value} value={value}>
              {t(label)}
            </option>
          ))}
        </select>
      </label>
      <label className="m">
        {t("msg")}
        <textarea name="message" defaultValue={v.message} />
      </label>
      <Turnstile action="contact" resetSignal={state} />
      <div className="er" role="status" aria-live="polite">
        {pending ? t("sending") : state.message}
      </div>
      <button className="btn p" type="submit" disabled={pending}>
        {t("send")}
      </button>
    </form>
  );
}
