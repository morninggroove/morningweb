"use client";

import { useActionState } from "react";
import { confirmSignIn, requestSignIn } from "@/app/admin/auth-actions";
import { initialFormState } from "@/lib/forms/options";
import { Turnstile } from "../forms/Turnstile";

export function SignInForm() {
  const [state, action, pending] = useActionState(requestSignIn, initialFormState);
  return (
    <form className="f" action={action} noValidate>
      <label className="m">
        Editor email
        <input name="email" type="email" autoComplete="email" defaultValue={state.values?.email} />
      </label>
      <Turnstile action="login" resetSignal={state} />
      <div className="er" role="status" aria-live="polite">
        {pending ? "Sending…" : state.message}
      </div>
      <button className="btn p" type="submit" disabled={pending}>
        Email me a sign-in link
      </button>
    </form>
  );
}

export function ConfirmSignInForm({ tokenHash }: { tokenHash: string }) {
  const [state, action, pending] = useActionState(confirmSignIn, initialFormState);
  return (
    <form className="f" action={action}>
      <input type="hidden" name="token_hash" value={tokenHash} />
      <div className="er" role="status" aria-live="polite">
        {pending ? "Signing in…" : state.message}
      </div>
      <button className="btn p" type="submit" disabled={pending}>
        Sign in
      </button>
    </form>
  );
}
