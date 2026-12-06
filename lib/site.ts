// Placeholder site settings, same values as the prototype's SOCIAL object.
// Phase 2 moves these into the Supabase `site_settings` table, editable in /admin.
export const SITE = {
  name: "Morning Groove",
  instagram: "",
  youtube: "",
  soundcloud: "",
  email: "hello@example.com",
} as const;

export const safeUrl = (u: string | null | undefined): string =>
  /^https?:\/\//i.test(u ?? "") ? (u as string) : "";
