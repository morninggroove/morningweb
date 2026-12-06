// Checks the environment variables before a build. On Vercel production builds (VERCEL_ENV=production)
// it stops the deploy when something is missing or still a development / test value, so a
// misconfigured site never goes live. Preview builds only need the basics.
//
// Run it yourself against the production values (kept in a file Next.js doesn't load by itself,
// so local builds and tests never pick them up):
//   node --env-file=.env.admin-production scripts/check-env.mjs --production
import nextEnv from "@next/env";

nextEnv.loadEnvConfig(process.cwd(), false, { info: () => {}, error: console.error });

const target = process.argv.includes("--production") ? "production" : process.env.VERCEL_ENV;
if (!target) process.exit(0); // local development and CI use .env.local; nothing to enforce

const env = process.env;
const problems = [];
const need = (name, test, why) => {
  const value = env[name] ?? "";
  if (!value) problems.push(`${name} is not set.`);
  else if (test && !test(value)) problems.push(`${name}: ${why}`);
};
const https = (v) => /^https:\/\//.test(v);
const longSecret = (v) => v.length >= 32 && !/dev-only|changeme|secret$/i.test(v);
const turnstileTest = (v) => /^[123]x0{20,}/.test(v);

need("NEXT_PUBLIC_SUPABASE_URL", https, "must be the hosted project's https address.");
need(
  "NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY",
  (v) => v.startsWith("sb_publishable_"),
  "expected an sb_publishable_ key.",
);
need("SUPABASE_SECRET_KEY", (v) => v.startsWith("sb_secret_"), "expected an sb_secret_ key.");
need("MAIL_FROM");
need("TEAM_NOTIFY_EMAIL");
need("RATE_LIMIT_SECRET", longSecret, "use a long random value (openssl rand -hex 32).");
need("CRON_SECRET", longSecret, "use a long random value (openssl rand -hex 32).");
need("NEXT_PUBLIC_TURNSTILE_SITE_KEY");
need("TURNSTILE_SECRET_KEY");

if (target === "production") {
  need(
    "NEXT_PUBLIC_SITE_URL",
    (v) => https(v) && !/vercel\.app|localhost/.test(v),
    "must be the real https domain.",
  );
  need("RESEND_API_KEY", (v) => v.startsWith("re_"), "expected a Resend API key (re_…).");
  if (env.MAILPIT_URL) problems.push("MAILPIT_URL must not be set in production.");
  if (turnstileTest(env.NEXT_PUBLIC_TURNSTILE_SITE_KEY ?? ""))
    problems.push("NEXT_PUBLIC_TURNSTILE_SITE_KEY is a Cloudflare test key.");
  if (turnstileTest(env.TURNSTILE_SECRET_KEY ?? ""))
    problems.push("TURNSTILE_SECRET_KEY is a Cloudflare test key.");
  if (/127\.0\.0\.1|localhost/.test(env.NEXT_PUBLIC_SUPABASE_URL ?? ""))
    problems.push("NEXT_PUBLIC_SUPABASE_URL points at a local database.");
  let domain = "";
  try {
    domain = new URL(env.NEXT_PUBLIC_SITE_URL ?? "").hostname.replace(/^www\./, "");
  } catch {}
  const fromDomain = (env.MAIL_FROM ?? "").match(/@([^>\s]+)/)?.[1] ?? "";
  if (domain && fromDomain && fromDomain !== domain && !fromDomain.endsWith(`.${domain}`)) {
    problems.push(
      `MAIL_FROM (${fromDomain}) should be an address on the site's domain (${domain}), verified in Resend.`,
    );
  }
  for (const name of [
    "TEAM_NOTIFY_EMAIL",
    "BOOKING_NOTIFY_EMAIL",
    "SHOP_NOTIFY_EMAIL",
    "MAIL_FROM",
  ]) {
    if (/\.test\b|example\.(com|org)/.test(env[name] ?? ""))
      problems.push(`${name} is still a placeholder address.`);
  }
}

if (problems.length) {
  console.error(
    `\nEnvironment check failed (${target}):\n${problems.map((p) => `  • ${p}`).join("\n")}\n`,
  );
  console.error(
    "Set these in Vercel → Project → Settings → Environment Variables. See docs/GO-LIVE.md.\n",
  );
  process.exit(1);
}
console.log(`Environment check passed (${target}).`);
