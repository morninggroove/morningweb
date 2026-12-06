import "server-only";
import { createClient } from "@supabase/supabase-js";
import type { Database } from "./database.types";
import { supabasePublishableKey, supabaseUrl } from "./env";

// Reads published content as an anonymous visitor. Row level security decides what is visible,
// so this client can never see drafts, the inbox or orders. No cookies, so it is safe to use
// inside cached server functions.
export function publicClient() {
  return createClient<Database>(supabaseUrl(), supabasePublishableKey(), {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}
