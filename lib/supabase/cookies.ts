import type { CookieOptions } from "@supabase/ssr";

// The editor's session cookie: not readable by page scripts, HTTPS-only in production, and
// signed out after a week without activity (each visit refreshes it).
export const SESSION_COOKIE: CookieOptions = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "lax",
  path: "/",
  maxAge: 60 * 60 * 24 * 7,
};

export const hardened = (options: CookieOptions): CookieOptions => ({
  ...options,
  ...SESSION_COOKIE,
});
