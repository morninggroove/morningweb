"use client";

import { useActionState } from "react";
import { confirmSubscription } from "@/app/actions/forms";
import { t } from "@/content/copy";
import { initialFormState } from "@/lib/forms/options";

// A button instead of confirming on page load, so link scanners in mail systems can't confirm.
export function ConfirmSubscription({ token }: { token: string }) {
  const [state, action, pending] = useActionState(confirmSubscription, initialFormState);
  if (state.ok) return <p className="art">{state.message}</p>;
  return (
    <form className="f" action={action}>
      <input type="hidden" name="token" value={token} />
      <p className="art k">{t("sub_confirm")}</p>
      <div className="er" role="status" aria-live="polite">
        {pending ? t("sending") : state.message}
      </div>
      <button className="btn p" type="submit" disabled={pending}>
        {t("sub_confirm_btn")}
      </button>
    </form>
  );
}
