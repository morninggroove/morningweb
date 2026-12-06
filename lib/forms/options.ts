import type { CopyKey } from "@/content/copy";

// Select options shared by the forms (browser) and the validation (server).
export const PURPOSES = [
  ["general", "pg"],
  ["booking", "pb"],
  ["venue", "pv"],
  ["brand", "pbr"],
  ["media", "pm"],
] as const satisfies readonly (readonly [string, CopyKey])[];

// Prototype values et1–et6, stored as readable names.
export const EVENT_TYPES = [
  ["club_night", "et1"],
  ["festival", "et2"],
  ["private", "et3"],
  ["corporate", "et4"],
  ["venue_programming", "et5"],
  ["brand_activation", "et6"],
] as const satisfies readonly (readonly [string, CopyKey])[];

export type FormState = {
  ok: boolean;
  message: string;
  fieldErrors?: Record<string, string>;
  values?: Record<string, string>; // echoed back so a failed submission keeps what was typed
};

export const initialFormState: FormState = { ok: false, message: "" };
