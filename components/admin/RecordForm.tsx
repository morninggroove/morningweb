"use client";

import Link from "next/link";
import { useActionState } from "react";
import { saveRecord } from "@/app/admin/content-actions";
import {
  SECTIONS,
  STATUS_OPTIONS,
  type Field,
  type SectionKey,
  type Variant,
} from "@/lib/admin/sections";
import { initialFormState } from "@/lib/forms/options";
import { ImageField, type MediaRef } from "./ImageField";
import { LineupField, type Choice } from "./LineupField";
import { VariantsField } from "./VariantsField";

export type RecordValues = Record<string, string | boolean | string[]>;

export type RecordFormProps = {
  section: SectionKey;
  id: string | null;
  values: RecordValues;
  images: Record<string, MediaRef | null>; // image fields
  productImages: MediaRef[];
  variants: Variant[];
  artists: Choice[];
  events: Choice[];
};

// Edit form for any admin section, built from the section's field list (lib/admin/sections.ts).
export function RecordForm(props: RecordFormProps) {
  const section = SECTIONS[props.section];
  const [state, action, pending] = useActionState(
    saveRecord.bind(null, props.section, props.id),
    initialFormState,
  );
  const errors = state.fieldErrors ?? {};
  const v = props.values;
  const str = (name: string) => (typeof v[name] === "string" ? (v[name] as string) : "");

  const hintAndError = (f: { name: string; hint?: string }) => (
    <>
      {f.hint ? <small className="m mu">{f.hint}</small> : null}
      {errors[f.name] ? <small className="fe">{errors[f.name]}</small> : null}
    </>
  );

  function render(f: Field) {
    const label = <span className="m">{f.required ? `${f.label} *` : f.label}</span>;
    const invalid = errors[f.name] ? true : undefined;
    switch (f.kind) {
      case "image":
        return (
          <ImageField
            key={f.name}
            name={f.name}
            label={f.label}
            folder={props.section}
            initial={props.images[f.name]}
            error={errors[f.name]}
          />
        );
      case "productImages":
        return (
          <fieldset key={f.name} className="imgf">
            <legend className="m">{f.label}</legend>
            {[0, 1, 2].map((i) => (
              <ImageField
                key={i}
                name="images"
                label={`Photo ${i + 1}`}
                folder="products"
                initial={props.productImages[i] ?? null}
              />
            ))}
          </fieldset>
        );
      case "lineup":
        return (
          <LineupField
            key={f.name}
            artists={props.artists}
            initial={(v.lineup as string[]) ?? []}
          />
        );
      case "variants":
        return <VariantsField key={f.name} initial={props.variants} error={errors.variants} />;
      case "textarea":
        return (
          <label key={f.name}>
            {label}
            <textarea
              name={f.name}
              defaultValue={str(f.name)}
              rows={f.rows}
              maxLength={f.max}
              aria-invalid={invalid}
            />
            {hintAndError(f)}
          </label>
        );
      case "select":
      case "artist":
      case "event": {
        const options =
          f.kind === "select"
            ? f.options!
            : [
                ["", "None"] as const,
                ...(f.kind === "artist" ? props.artists : props.events).map(
                  (c) => [c.id, c.label] as const,
                ),
              ];
        return (
          <label key={f.name}>
            {label}
            <select name={f.name} defaultValue={str(f.name)} aria-invalid={invalid}>
              {options.map(([value, text]) => (
                <option key={value} value={value}>
                  {text}
                </option>
              ))}
            </select>
            {hintAndError(f)}
          </label>
        );
      }
      case "checkbox":
        return (
          <label key={f.name} style={{ display: "flex", gap: 10, alignItems: "center" }}>
            <input
              type="checkbox"
              name={f.name}
              defaultChecked={v[f.name] === true}
              style={{ width: "auto" }}
            />
            <span className="m">{f.label}</span>
          </label>
        );
      default: {
        const type =
          f.kind === "url"
            ? "url"
            : f.kind === "number"
              ? "number"
              : f.kind === "date"
                ? "date"
                : f.kind === "datetime"
                  ? "datetime-local"
                  : "text";
        return (
          <label key={f.name}>
            {label}
            <input
              name={f.name}
              type={type}
              defaultValue={str(f.name)}
              maxLength={f.max}
              step={f.kind === "number" ? "any" : undefined}
              min={f.kind === "number" ? 0 : undefined}
              aria-invalid={invalid}
            />
            {hintAndError(f)}
          </label>
        );
      }
    }
  }

  return (
    <form className="af" action={action} noValidate>
      {section.fields.map(render)}
      {section.hasStatus ? (
        <fieldset className="imgf">
          <legend className="m">Visibility</legend>
          <label>
            <span className="m">Status</span>
            <select
              name="status"
              defaultValue={str("status") || "draft"}
              aria-invalid={errors.status ? true : undefined}
            >
              {STATUS_OPTIONS.map(([value, text]) => (
                <option key={value} value={value}>
                  {text}
                </option>
              ))}
            </select>
          </label>
          <label>
            <span className="m">Publish at (Tbilisi time, for Scheduled)</span>
            <input name="publish_at" type="datetime-local" defaultValue={str("publish_at")} />
            {errors.publish_at ? <small className="fe">{errors.publish_at}</small> : null}
          </label>
        </fieldset>
      ) : null}
      <div className="er" id="aer" role="status" aria-live="polite">
        {pending ? "Saving…" : state.message}
      </div>
      <div className="bs">
        <button className="btn p" type="submit" disabled={pending}>
          Save
        </button>
        <Link className="btn" href={`/admin/${props.section}`}>
          Cancel
        </Link>
      </div>
    </form>
  );
}
