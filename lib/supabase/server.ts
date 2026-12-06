import "server-only";
import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { hardened } from "./cookies";
import type { Database } from "./database.types";
import { supabasePublishableKey, supabaseUrl } from "./env";

// Acts as the signed-in editor (session from cookies). Row level security applies, so an editor
// can change content but a signed-in non-editor can't. Use in Server Actions, Route Handlers and
// Server Components under /admin.
export async function sessionClient() {
  const store = await cookies();
  return createServerClient<Database>(supabaseUrl(), supabasePublishableKey(), {
    cookies: {
      getAll: () => store.getAll(),
      setAll: (list) => {
        try {
          list.forEach(({ name, value, options }) => store.set(name, value, hardened(options)));
        } catch {
          // Server Components can't set cookies; the proxy refreshes the session instead.
        }
      },
    },
  });
}
