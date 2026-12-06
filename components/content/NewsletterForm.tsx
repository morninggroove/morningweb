"use client";

import { useState } from "react";
import { t } from "@/content/copy";

// Newsletter sign-up (prototype `form("newsletter")`). Saving is wired up in Phase 4; until then
// it says so honestly instead of pretending to subscribe.
export function NewsletterForm({ onOrange = false }: { onOrange?: boolean }) {
  const [status, setStatus] = useState("");
  return (
    <form
      className="f"
      noValidate
      onSubmit={(e) => {
        e.preventDefault();
        const email = String(new FormData(e.currentTarget).get("email") ?? "").trim();
        setStatus(/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email) ? t("nodb") : t("bad"));
      }}
    >
      <label className="m">
        {t("email")}
        <input name="email" type="email" autoComplete="email" />
      </label>
      <div className="er" role="status" aria-live="polite">
        {status}
      </div>
      <button className={onOrange ? "btn" : "btn p"} type="submit">
        {t("sub")}
      </button>
    </form>
  );
}
