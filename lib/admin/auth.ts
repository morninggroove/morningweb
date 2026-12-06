import "server-only";
import { io } from "next/cache";
import { redirect } from "next/navigation";
import { sessionClient } from "../supabase/server";

// Every admin page and action starts here: signed in AND listed in public.admins.
// (The database enforces the same rule again through row level security.)
export async function requireEditor() {
  // Request-time work follows (the auth library checks token expiry against the clock).
  await io();
  const supabase = await sessionClient();
  const { data } = await supabase.auth.getClaims();
  if (!data?.claims) redirect("/admin/login");
  const { data: isEditor, error } = await supabase.rpc("is_admin");
  if (error) throw new Error(`Editor check failed: ${error.message}`);
  if (!isEditor) redirect("/admin/login?denied=1");
  return { supabase, email: String(data.claims.email ?? "") };
}
