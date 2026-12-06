import "server-only";

function required(name: string): string {
  const value = process.env[name];
  if (!value) throw new Error(`Missing environment variable ${name}. See .env.example.`);
  return value;
}

// Cloudflare's public Turnstile test secrets (always pass / always fail). Fine locally and in CI.
export const isTurnstileTestSecret = (secret: string) => /^[123]x0{22,}/.test(secret);

export const config = {
  siteUrl: () => required("NEXT_PUBLIC_SITE_URL").replace(/\/$/, ""),
  mailFrom: () => required("MAIL_FROM"), // "Morning Groove <hello@your-domain>"
  teamEmail: () => required("TEAM_NOTIFY_EMAIL"), // contact messages
  bookingEmail: () => process.env.BOOKING_NOTIFY_EMAIL || required("TEAM_NOTIFY_EMAIL"),
  shopEmail: () => process.env.SHOP_NOTIFY_EMAIL || required("TEAM_NOTIFY_EMAIL"), // order requests
  turnstileSecret: () => {
    const secret = required("TURNSTILE_SECRET_KEY");
    // The live site must never run with a key that lets every bot through.
    if (process.env.VERCEL_ENV === "production" && isTurnstileTestSecret(secret)) {
      throw new Error("TURNSTILE_SECRET_KEY is a Cloudflare test key in production.");
    }
    return secret;
  },
  // Secret mixed into the hashes of visitor addresses, so the stored hashes can't be reversed.
  rateLimitSecret: () => required("RATE_LIMIT_SECRET"),
  // Submissions per form per visitor network per 10 minutes.
  formRateLimit: () => Number(process.env.FORM_RATE_LIMIT_PER_10MIN) || 5,
};
