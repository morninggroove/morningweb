import { z } from "zod";
import { EVENT_TYPES, PURPOSES } from "./options";

// Same rules as the database constraints, so invalid input is caught before it gets there.
// Strict on purpose: no <, >, quotes, commas or semicolons that could change email headers.
const EMAIL = /^[A-Za-z0-9._%+-]+@[A-Za-z0-9-]+(\.[A-Za-z0-9-]+)*\.[A-Za-z]{2,}$/;
const CONTROL = /[\u0000-\u001f\u007f]/;
// One-line fields (names, places) may end up in email subjects: no line breaks or control chars.
const line = (max: number) =>
  z
    .string()
    .trim()
    .max(max)
    .refine((v) => !CONTROL.test(v), "freq");
const multiline = (max: number) => z.string().trim().max(max);
const required = (max: number) => line(max).min(1, "freq");
const email = z.string().trim().toLowerCase().max(254).min(1, "freq").regex(EMAIL, "bad_em");
const values = <T extends readonly (readonly [string, string])[]>(list: T) =>
  list.map(([v]) => v) as unknown as [T[number][0], ...T[number][0][]];

export const contactSchema = z.object({
  name: required(120),
  email,
  purpose: z.enum(values(PURPOSES)).catch("general"),
  message: multiline(4000).min(1, "freq"),
});

export const newsletterSchema = z.object({ email });

export const bookingSchema = z.object({
  name: required(120),
  company: required(160),
  email,
  phone: line(40),
  evdate: z.iso.date("freq"),
  evloc: required(200),
  evtype: z.enum(values(EVENT_TYPES), "freq"),
  artist: line(80), // artist slug or "" for no preference
  direction: required(500),
  budget: line(120),
  info: multiline(4000),
});

// Maps zod issues to { field: copy key } using the first issue per field.
export function fieldErrors(error: z.ZodError): Record<string, string> {
  const out: Record<string, string> = {};
  for (const issue of error.issues) {
    const key = String(issue.path[0] ?? "");
    if (key && !out[key]) out[key] = issue.message === "bad_em" ? "bad_em" : "freq";
  }
  return out;
}

export const checkoutSchema = z.object({
  name: required(120),
  email,
  phone: required(40),
  address: required(300),
  city: required(120),
  country: required(120),
});
