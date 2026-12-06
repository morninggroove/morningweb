import "server-only";
import { createHmac } from "node:crypto";
import { headers } from "next/headers";
import { config } from "../config";
import { adminClient } from "../supabase/admin";
import { addressBucket } from "./ip";

// On Vercel the first x-forwarded-for entry is the visitor's address, set by the platform.
export async function clientIp(): Promise<string> {
  const h = await headers();
  return h.get("x-forwarded-for")?.split(",")[0].trim() || h.get("x-real-ip") || "unknown";
}

// Keyed hash: the rate-limit table can't be reversed into addresses without the server secret.
const hashKey = (kind: string, value: string) =>
  createHmac("sha256", config.rateLimitSecret()).update(`${kind}:${value}`).digest("hex");

async function hit(key: string, max: number, windowSeconds: number): Promise<boolean> {
  const { data, error } = await adminClient().rpc("hit_rate_limit", {
    p_key: key,
    p_max: max,
    p_window_seconds: windowSeconds,
  });
  if (error) throw new Error(`Rate limit check failed: ${error.message}`); // fails closed
  return data;
}

// Submissions per form per visitor network.
export const allowSubmission = (form: string, ip: string) =>
  hit(hashKey(`form:${form}`, addressBucket(ip)), config.formRateLimit(), 600);

// Confirmation emails per recipient across all forms. The address typed into a form isn't
// verified, so this stops the forms being used to flood someone else's inbox.
export const allowMailTo = (email: string) => hit(hashKey("to", email.toLowerCase()), 3, 3600);
