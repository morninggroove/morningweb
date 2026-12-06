# Go-live runbook (Phase 8)

Step by step, in order. Each step says **who** does it and **how to check** it worked.
`<domain>` = the primary domain (apex, e.g. `morninggroove.ge`), `<ref>` = the Supabase project
reference (Supabase → Project Settings → General).

Keep every password, API key and secret in the team password manager. Never paste them into chat,
issues or commits.

---

## 0. Before you start

- [ ] **Decisions** in [PLAN.md §13](PLAN.md#13-decisions-needed-from-the-team-release-1) answered, at least: primary domain, editors' emails, team inboxes, shipping and payment wording, legal entity for the Privacy / Terms pages.
- [ ] **Code on `main`.** Merge the open pull requests **in order**, each with "Create a merge commit" (not squash: the later PRs are stacked on the earlier ones): fonts fix → Phase 2 → 3 → 4 → 5 → 6 → 7 → 8. After each merge GitHub retargets the next PR to `main`; wait for its CI to go green before merging it.
- [ ] **Accounts** under a shared team email (not a personal one), with two people as owners: Vercel (Pro), Supabase (Pro for production), Cloudflare, Resend, Sentry. GitHub already exists.

## 1. Supabase production project

1. Supabase → New project → name `mg-prod`, region **Central EU (Frankfurt)** (closest to Georgia, same region as the Vercel functions), Pro plan. Save the database password in the password manager.
2. Apply the database (from this repo, on `main`):
   ```bash
   npx supabase login
   npx supabase link --project-ref <ref>
   npx supabase db push --dry-run   # lists the 5 migrations
   npx supabase db push             # no demo seed: production starts empty
   ```
   Check: Table Editor shows `events`, `orders`, … and Storage shows the public bucket `media`.
3. **Authentication → Sign In / Providers**: turn **off** "Allow new users to sign up" (editors are added with the script in step 7). Email provider on; "Confirm email" off.
4. **Authentication → URL Configuration**: Site URL `https://<domain>`; Redirect URLs `https://<domain>/**`.
5. **Authentication → Email**: OTP length **10**, OTP expiry **900** seconds. Template "Magic link": subject `Sign in to Morning Groove`, body = contents of `supabase/templates/magic_link.html`.
6. **Authentication → Attack Protection**: CAPTCHA on, provider Cloudflare Turnstile, secret = the Turnstile secret from step 3 (add it after step 3).
7. **Authentication → SMTP**: custom SMTP on (after step 2): host `smtp.resend.com`, port `465`, user `resend`, password = a Resend API key, sender `Morning Groove <noreply@<domain>>`.
8. **Project Settings → API Keys**: copy the **publishable** key (`sb_publishable_…`) and a **secret** key (`sb_secret_…`) for Vercel.

Staging (optional but recommended): repeat with a Free project `mg-staging`, and fill it with demo content by running `npx supabase db push --include-seed` against it. Use it for Vercel Preview deployments.

## 2. Resend (sending email)

1. Resend → Domains → Add `<domain>` (region EU). Add the DNS records it shows (SPF, DKIM, the `send` MX) in **Cloudflare DNS** (step 5 has to be done first, or add them right after).
2. Wait for "Verified".
3. API Keys → create "morning-groove-production", permission **Sending access**, domain `<domain>`.

Check: Resend shows the domain as Verified.

## 3. Cloudflare Turnstile (spam check)

Cloudflare → Turnstile → Add widget: name "Morning Groove", hostnames `<domain>`, `www.<domain>` (and the staging / Vercel preview host if used), mode **Managed** (the site shows it only when Cloudflare needs the visitor to click). Copy the site key and the secret key.

## 4. Vercel project

1. Vercel → Add New → Project → import `morninggroove/morningweb`. Framework Next.js, defaults for build settings. Team on the **Pro** plan (the shop is commercial; Hobby is non-commercial only and allows only daily cron jobs).
2. **Settings → Environment Variables** (Production values; Preview gets the staging equivalents):

   | Variable                               | Production value                             |
   | -------------------------------------- | -------------------------------------------- |
   | `NEXT_PUBLIC_SITE_URL`                 | `https://<domain>`                           |
   | `NEXT_PUBLIC_SUPABASE_URL`             | `https://<ref>.supabase.co`                  |
   | `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | `sb_publishable_…`                           |
   | `SUPABASE_SECRET_KEY`                  | `sb_secret_…` (mark **Sensitive**)           |
   | `RESEND_API_KEY`                       | `re_…` (Sensitive)                           |
   | `MAIL_FROM`                            | `Morning Groove <hello@<domain>>`            |
   | `TEAM_NOTIFY_EMAIL`                    | team inbox, e.g. `hello@<domain>`            |
   | `BOOKING_NOTIFY_EMAIL`                 | optional, e.g. `booking@<domain>`            |
   | `SHOP_NOTIFY_EMAIL`                    | optional, e.g. `shop@<domain>`               |
   | `NEXT_PUBLIC_TURNSTILE_SITE_KEY`       | Turnstile site key                           |
   | `TURNSTILE_SECRET_KEY`                 | Turnstile secret (Sensitive)                 |
   | `RATE_LIMIT_SECRET`                    | output of `openssl rand -hex 32` (Sensitive) |
   | `CRON_SECRET`                          | another `openssl rand -hex 32` (Sensitive)   |
   | `NEXT_PUBLIC_SENTRY_DSN`               | from Sentry (step 8), can be added later     |

   Do **not** set `MAILPIT_URL` or `FORM_RATE_LIMIT_PER_10MIN`.

3. **Settings → Analytics**: enable Web Analytics and Speed Insights.
4. Deploy. The build runs `scripts/check-env.mjs` first and **stops a production deploy** if anything above is missing or still a test value; the log lists what to fix.
5. Functions run in Frankfurt (`fra1`, set in `vercel.json`); the cron job `/api/revalidate` (every 10 minutes) appears under Settings → Cron Jobs.

Check: the deployment's `*.vercel.app` address shows the (empty) site. Preview deployments answer `robots.txt` with "Disallow: /", so they stay out of search engines.

## 5. Domain and DNS (GoDaddy → Cloudflare → Vercel)

1. **Cloudflare** → Add a site → `<domain>`, Free plan. Note the two nameservers.
2. **GoDaddy** → My Products → `<domain>` → DNS → if DNSSEC is on, turn it off first → Nameservers → "I'll use my own" → the two Cloudflare nameservers. Takes minutes to 24 hours; Cloudflare emails when active.
3. **Vercel** → Settings → Domains → add `<domain>` and `www.<domain>`; make `<domain>` primary and `www` redirect to it (308).
4. **Cloudflare DNS**: the records Vercel shows, typically `A @ 76.76.21.21` and `CNAME www cname.vercel-dns.com`, both **DNS only (grey cloud)**. Proxying through Cloudflare in front of Vercel causes certificate and redirect loops.
5. **Cloudflare → Email → Email Routing**: enable (adds MX + SPF); create `hello@`, `booking@`, `shop@` → forward to the team's existing inboxes; verify each destination.
6. **DMARC**: `TXT _dmarc` = `v=DMARC1; p=none; rua=mailto:hello@<domain>`. Tighten to `p=quarantine` after a month of clean reports.
7. Cloudflare → SSL/TLS: "Full (strict)". DNSSEC can be turned back on in Cloudflare (DNS → Settings) once active.

Check: `https://<domain>` loads with a valid certificate; `http://` and `www.` redirect to it.

## 6. Final checks before content

```bash
SMOKE_URL=https://<domain> npm run smoke
```

Opens every page (phone and desktop), checks HTTPS and redirects, security headers, robots and sitemap, share images, the spam check on the live domain, and that the admin is protected. All green before continuing.

## 7. Editors

Create a file `.env.admin-production` (git-ignored; Next.js never loads this name by itself, so local builds and tests can't pick it up) with:

```
NEXT_PUBLIC_SUPABASE_URL=https://<ref>.supabase.co
SUPABASE_SECRET_KEY=sb_secret_…
NEXT_PUBLIC_SITE_URL=https://<domain>
```

Then, for each editor (it asks before changing production):

```bash
node --env-file=.env.admin-production scripts/editor.mjs add name@<domain>
```

Delete the file afterwards. Check: each editor signs in at `https://<domain>/admin` with the emailed link (it must come from `noreply@<domain>`).

## 8. Content (editors)

In `/admin`, in this order: **Settings** (Instagram, YouTube, SoundCloud links, contact email) → **Artists** (portraits, bios, links) → **Events** (posters, dates, venues, lineups; past events via bulk poster upload) → **Music** (YouTube import) → **Journal** → **Partners** → **Products** (photos, sizes/colours, real stock).
Check: every page on the site shows real content; nothing says "Demo" or "placeholder".

## 9. Launch checks

- [ ] `SMOKE_URL=https://<domain> npm run smoke` green again with real content.
- [ ] One real message through the contact form arrives in the team inbox and the confirmation reaches the sender:
      `SMOKE_WRITE=1 SMOKE_EMAIL=<your address> SMOKE_URL=https://<domain> npm run smoke`, then delete it in Admin → Messages.
- [ ] One booking inquiry and one newsletter sign-up (confirm via the email link).
- [ ] One order request for a real product: emails to shop and customer; stock goes down; cancel it in Admin → Orders; stock comes back.
- [ ] Keyboard-only and VoiceOver pass (see PLAN.md, Phase 7 notes).
- [ ] Share a page link in WhatsApp / Telegram / Instagram DM and check the preview.

## 10. After launch

- **Google Search Console**: add the domain (DNS TXT record in Cloudflare), submit `https://<domain>/sitemap.xml`.
- **Sentry**: create a Next.js project, put its DSN in `NEXT_PUBLIC_SENTRY_DSN` (Production), redeploy. Add an alert for new issues to the team email. Optional: Sentry Uptime monitor on `https://<domain>`.
- **Backups**: Supabase Pro keeps daily backups for 7 days; consider point-in-time recovery once orders are frequent.
- **DMARC**: after a month of clean reports, change to `p=quarantine`.

## Rollback

- **Site**: Vercel → Deployments → previous production deployment → "Instant Rollback". Takes seconds.
- **Database**: migrations only add; a bad migration is fixed with a new migration. Data mistakes: restore from the Supabase daily backup (Database → Backups) or fix in the admin.
- **DNS**: switching GoDaddy back to its own nameservers restores the old setup (allow up to 24 hours).
