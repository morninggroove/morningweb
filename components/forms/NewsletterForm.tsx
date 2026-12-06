"use client";

import { useActionState } from "react";
import { subscribe } from "@/app/actions/forms";
import { t } from "@/content/copy";
import { initialFormState } from "@/lib/forms/options";
import { Turnstile } from "./Turnstile";

// Newsletter sign-up (prototype `form("newsletter")`), with double opt-in by email.
export function NewsletterForm({ onOrange = false }: { onOrange?: boolean }) {
  const [state, action, pending] = useActionState(subscribe, initialFormState);
  return (
    <form className="f" action={action} noValidate>
      <label className="m">
        {t("email")}
        <input
          name="email"
          type="email"
          autoComplete="email"
          defaultValue={state.ok ? "" : state.values?.email}
        />
      </label>
      <Turnstile action="newsletter" resetSignal={state} />
      <div className="er" role="status" aria-live="polite">
        {pending ? t("sending") : state.message}
      </div>
      <button className={onOrange ? "btn" : "btn p"} type="submit" disabled={pending}>
        {t("sub")}
      </button>
    </form>
  );
}
