"use client";

import { useSearchParams } from "next/navigation";
import { useActionState } from "react";
import { submitBooking } from "@/app/actions/forms";
import { t, type CopyKey } from "@/content/copy";
import { EVENT_TYPES, initialFormState } from "@/lib/forms/options";
import { Turnstile } from "./Turnstile";

export type BookableArtist = { slug: string; name: string };

// Booking inquiry (prototype `bform()`), with a message under each field that needs attention.
export function BookingForm({
  artists,
  preselected = "",
}: {
  artists: BookableArtist[];
  preselected?: string;
}) {
  const [state, action, pending] = useActionState(submitBooking, initialFormState);
  const v = state.ok ? {} : (state.values ?? {});
  const errors = state.ok ? {} : (state.fieldErrors ?? {});

  const fieldError = (name: string) => (
    <small className="fe" data-for={name}>
      {errors[name] ?? ""}
    </small>
  );
  const input = (name: string, label: CopyKey, type = "text") => (
    <label className="m">
      {t(label)}
      <input
        name={name}
        type={type}
        defaultValue={v[name]}
        aria-invalid={errors[name] ? true : undefined}
      />
      {fieldError(name)}
    </label>
  );
  const artist = v.artist ?? preselected;

  return (
    <form className="f" action={action} noValidate>
      {input("name", "b_name")}
      {input("company", "b_company")}
      {input("email", "email", "email")}
      {input("phone", "b_phone", "tel")}
      {input("evdate", "b_date", "date")}
      {input("evloc", "b_loc")}
      <label className="m">
        {t("b_type")}
        <select name="evtype" key={v.evtype ?? ""} defaultValue={v.evtype ?? EVENT_TYPES[0][0]}>
          {EVENT_TYPES.map(([value, label]) => (
            <option key={value} value={value}>
              {t(label)}
            </option>
          ))}
        </select>
        {fieldError("evtype")}
      </label>
      <label className="m">
        {t("b_artist")}
        <select name="artist" key={artist} defaultValue={artist}>
          <option value="">{t("b_noart")}</option>
          {artists.map((a) => (
            <option key={a.slug} value={a.slug}>
              {a.name}
            </option>
          ))}
        </select>
      </label>
      {input("direction", "b_dir")}
      {input("budget", "b_budget")}
      <label className="m">
        {t("b_info")}
        <textarea name="info" defaultValue={v.info} />
      </label>
      <Turnstile action="booking" resetSignal={state} />
      <div className="er" role="status" aria-live="polite">
        {pending ? t("sending") : state.message}
      </div>
      <button className="btn p" type="submit" disabled={pending}>
        {t("b_send")}
      </button>
      <p className="m mu">{t("b_note")}</p>
    </form>
  );
}

// Preselects the artist from /booking?artist=slug ("Request booking" buttons).
export function BookingFormFromUrl({ artists }: { artists: BookableArtist[] }) {
  const slug = useSearchParams().get("artist") ?? "";
  const preselected = artists.some((a) => a.slug === slug) ? slug : "";
  return <BookingForm artists={artists} preselected={preselected} />;
}
