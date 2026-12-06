import "server-only";
import { config, isTurnstileTestSecret } from "../config";
import { reportError } from "@/lib/report";

// Server-side check of the Cloudflare Turnstile token sent with every public form. The token must
// have been issued for this site's hostname and for this form (`action`), so tokens minted with
// our public site key on another site, or for another form, are refused.
export async function verifyHuman(token: string, ip: string, action: string): Promise<boolean> {
  if (!token) return false;
  const secret = config.turnstileSecret();
  const body = new URLSearchParams({ secret, response: token });
  if (ip !== "unknown") body.set("remoteip", ip);
  try {
    const res = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
      method: "POST",
      body,
      signal: AbortSignal.timeout(8000),
    });
    const data = (await res.json()) as { success?: boolean; hostname?: string; action?: string };
    if (data.success !== true) return false;
    // Test keys answer with a placeholder hostname and no action.
    if (isTurnstileTestSecret(secret)) return true;
    return data.hostname === new URL(config.siteUrl()).hostname && data.action === action;
  } catch (error) {
    reportError("Turnstile verification failed", error);
    return false;
  }
}
