import "server-only";
import { createClient } from "@supabase/supabase-js";
import type { Database } from "./database.types";
import { supabaseSecretKey, supabaseUrl } from "./env";

// Bypasses row level security. Server only, and only after input is validated and spam-checked:
// contact messages, newsletter sign-ups, booking inquiries and order requests.
// Never import from a Client Component ("server-only" makes that a build error).
export function adminClient() {
  return createClient<Database>(supabaseUrl(), supabaseSecretKey(), {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}
