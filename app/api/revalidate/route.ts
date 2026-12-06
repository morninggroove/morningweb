import { timingSafeEqual } from "node:crypto";
import { revalidateTag } from "next/cache";
import { CONTENT_TAGS } from "@/lib/cache-tags";
import { adminClient } from "@/lib/supabase/admin";
import { reportError } from "@/lib/report";

// Refreshes all cached content. Called by Vercel Cron every 10 minutes (vercel.json), which is
// what makes scheduled content appear on the public pages; editors' saves refresh instantly anyway.
// It also cancels order requests left unanswered for 72 hours, returning their stock.
// Vercel sends "Authorization: Bearer <CRON_SECRET>".
function authorized(header: string | null): boolean {
  const secret = process.env.CRON_SECRET;
  if (!secret || !header) return false;
  const a = Buffer.from(header);
  const b = Buffer.from(`Bearer ${secret}`);
  return a.length === b.length && timingSafeEqual(a, b);
}

export async function GET(request: Request) {
  if (!authorized(request.headers.get("authorization"))) {
    return new Response("Unauthorized", { status: 401 });
  }
  const { data: expired, error } = await adminClient().rpc("expire_order_requests");
  if (error) reportError("Expiring order requests failed", error);
  for (const tag of CONTENT_TAGS) revalidateTag(tag, { expire: 0 });
  return Response.json({ revalidated: CONTENT_TAGS, expiredOrders: expired ?? 0 });
}
