import { timingSafeEqual } from "node:crypto";
import { revalidateTag } from "next/cache";
import { CONTENT_TAGS } from "@/lib/cache-tags";
import { adminClient } from "@/lib/supabase/admin";
import { reportError } from "@/lib/report";

// Refreshes all cached content and cancels order requests left unanswered for 72 hours (their
// stock is returned). Called by Vercel Cron once a day at 04:00 UTC = 08:00 Tbilisi (vercel.json;
// the free Hobby plan allows daily jobs). Editors' saves refresh pages instantly, and cached pages
// refresh themselves hourly, so scheduled content still appears within about an hour.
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
