# Go-live runbook (Phase 8)

Step by step, in order. Each step says what to do and how to check it worked.

**Our setup**

|                                   |                                                                                                                             |
| --------------------------------- | --------------------------------------------------------------------------------------------------------------------------- |
| Main address                      | `https://morning-groove.com` (`www.morning-groove.com` redirects to it)                                                     |
| Domain registrar                  | domains.ge, nameservers already on **Cloudflare** (DNS records empty)                                                       |
| Team inbox, editor, contact email | `infomorninggroove@gmail.com`                                                                                               |
| Site emails sent from             | `Morning Groove <hello@morning-groove.com>`, replies go to the Gmail                                                        |
| Sign-in emails sent from          | `Morning Groove <noreply@morning-groove.com>`                                                                               |
| Hosting                           | Vercel (Pro), functions in Dublin (`dub1`)                                                                                  |
| Database                          | Supabase (Pro), project `morninggroove's Project` (`shnfsaxezvytziscjetq`) in Ireland (eu-west-1); no separate test project |
| Shop                              | delivery anywhere in Georgia, cost confirmed by email, cash on delivery, prices in ₾                                        |

`<ref>` = the Supabase project reference (Supabase → Project Settings → General).
Keep every password, API key and secret in a password manager. Never paste them into chat, issues
or commits.

Why the site can't send _from_ the Gmail address: Gmail marks mail from `@gmail.com` sent by other
services as forged, and Resend only sends from domains you own. Visitors see "Morning Groove" as the
sender, and when they press Reply it goes to `infomorninggroove@gmail.com`.

---

## 0. Before you start

- [ ] **Code on `main`.** Merge the open pull requests **in order**, each with "Create a merge commit" (not squash: each one is built on the previous): #2 (fonts fix) → #3 → #4 → #5 → #6 → #7 → #8 → #9. After each merge GitHub retargets the next one to `main`; wait for its CI check to go green before merging it.
- [ ] **Accounts**, all signed up with `infomorninggroove@gmail.com`: Vercel (Pro plan), Supabase (Pro plan), Resend. Cloudflare already exists.
- [x] **Legal details:** seller Individual Entrepreneur Luka Japaridze, 4 Mtkvari Street, Mtskheta 3300 (in `content/legal.ts`, `TRADER`). Optional: add the identification code from the Public Registry (`idCode`); it then appears on the legal pages and in order emails.

## 1. Supabase (database, images, editor sign-in)

1. Done: project `morninggroove's Project` (ref `shnfsaxezvytziscjetq`), region Ireland (eu-west-1). It should be on the **Pro** plan before launch (free projects pause when idle and have no backups).
2. Create the database from this repo (on `main`):
   ```bash
   npx supabase login
   npx supabase link --project-ref <ref>
   npx supabase db push --dry-run   # lists 6 migrations
   npx supabase db push             # no demo content: the site starts empty
   ```
   Check: Table Editor shows `events`, `orders`, … ; Storage shows the public bucket `media`; table `site_settings` has the Instagram / YouTube links and the Gmail address.
3. **Authentication → Sign In / Providers**: turn **off** "Allow new users to sign up". Email provider on, "Confirm email" off.
4. **Authentication → URL Configuration**: Site URL `https://morning-groove.com`; Redirect URLs `https://morning-groove.com/**`.
5. **Authentication → Email**: OTP length **10**, OTP expiry **900** seconds. Template "Magic link": subject `Sign in to Morning Groove`, body = the contents of `supabase/templates/magic_link.html`.
6. **Authentication → Attack Protection**: CAPTCHA on, provider Cloudflare Turnstile, secret key from step 3.
7. **Authentication → SMTP Settings** (after step 2): custom SMTP on; host `smtp.resend.com`, port `465`, username `resend`, password = a Resend API key, sender email `noreply@morning-groove.com`, sender name `Morning Groove`.
8. **Project Settings → API Keys**: copy the **publishable** key (`sb_publishable_…`) and create a **secret** key (`sb_secret_…`) for Vercel.

## 2. Resend (sending email)

1. resend.com → Domains → Add domain `morning-groove.com`, region EU.
2. Add the records Resend shows in **Cloudflare → DNS → Records** exactly as shown (a TXT record `resend._domainkey`, an MX and a TXT record on `send`). Proxy status: DNS only.
3. Click Verify; wait for "Verified" (minutes).
4. API Keys → create "morning-groove-production", permission **Sending access**, domain `morning-groove.com`. Use it in Vercel (step 4) and in Supabase SMTP (step 1.7).

## 3. Cloudflare Turnstile (spam check on forms)

Cloudflare → Turnstile → Add widget: name "Morning Groove", hostnames `morning-groove.com` and `www.morning-groove.com`, widget mode **Managed** (visitors only see it when Cloudflare needs a click). Copy the site key and the secret key.

## 4. Vercel (hosting)

1. vercel.com → Add New → Project → import the GitHub repository `morninggroove/morningweb`. Framework Next.js; keep the default build settings. The team is on the free **Hobby** plan (team decision): the cron job runs once a day, which Hobby allows. Note that Vercel's terms reserve Hobby for non-commercial use; if Vercel asks, or the shop grows, upgrade the team to Pro ($20/month) and nothing else changes.
2. **Settings → Environment Variables**, environment **Production**:

   | Variable                               | Value                                        |
   | -------------------------------------- | -------------------------------------------- |
   | `NEXT_PUBLIC_SITE_URL`                 | `https://morning-groove.com`                 |
   | `NEXT_PUBLIC_SUPABASE_URL`             | `https://<ref>.supabase.co`                  |
   | `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | `sb_publishable_…`                           |
   | `SUPABASE_SECRET_KEY`                  | `sb_secret_…` (mark **Sensitive**)           |
   | `RESEND_API_KEY`                       | `re_…` (Sensitive)                           |
   | `MAIL_FROM`                            | `Morning Groove <hello@morning-groove.com>`  |
   | `TEAM_NOTIFY_EMAIL`                    | `infomorninggroove@gmail.com`                |
   | `NEXT_PUBLIC_TURNSTILE_SITE_KEY`       | Turnstile site key                           |
   | `TURNSTILE_SECRET_KEY`                 | Turnstile secret key (Sensitive)             |
   | `RATE_LIMIT_SECRET`                    | output of `openssl rand -hex 32` (Sensitive) |
   | `CRON_SECRET`                          | a second `openssl rand -hex 32` (Sensitive)  |

   Leave `BOOKING_NOTIFY_EMAIL` and `SHOP_NOTIFY_EMAIL` unset (bookings and orders then go to `TEAM_NOTIFY_EMAIL`). Do **not** set `MAILPIT_URL` or `FORM_RATE_LIMIT_PER_10MIN`.

3. **Settings → Analytics**: enable Web Analytics and Speed Insights.
4. **Deploy.** The build first runs `scripts/check-env.mjs`, which **stops a production deploy** if a variable above is missing or still a test value; the build log lists what to fix.
5. Check: Settings → Cron Jobs lists `/api/revalidate` daily at 04:00 UTC (08:00 Tbilisi); Settings → Functions shows region Dublin (`dub1`), next to the database in Ireland.

## 5. Domain (Cloudflare → Vercel)

The nameservers at domains.ge already point to Cloudflare, so only records are needed.

1. **Vercel → Settings → Domains**: add `morning-groove.com` and `www.morning-groove.com`. Make **`morning-groove.com` the primary** and set `www.morning-groove.com` to **redirect (308)** to it.
2. **Cloudflare → DNS → Records**: add the records Vercel shows, typically:
   - `CNAME  www  →  cname.vercel-dns.com` (Vercel may show a project-specific value; use that)
   - `A  @  →  76.76.21.21` (or the value Vercel shows)

   Both **DNS only (grey cloud)**. Proxying through Cloudflare in front of Vercel causes certificate and redirect loops.

3. Wait until Vercel shows both domains as "Valid Configuration" with a certificate (usually minutes).
4. **Cloudflare → Email → Email Routing**: enable it (Cloudflare adds its MX and SPF records), create the address `hello@morning-groove.com` → forward to `infomorninggroove@gmail.com`, and confirm the verification email in Gmail. Then anyone writing to `hello@` reaches the Gmail too.
5. **Cloudflare → DNS → Records**: add `TXT  _dmarc  v=DMARC1; p=none; rua=mailto:hello@morning-groove.com`. After a month without problems, change `p=none` to `p=quarantine`.
6. Optional: Cloudflare → DNS → Settings → enable DNSSEC, then add the DS record it shows at domains.ge.

Check: `https://morning-groove.com` loads with a valid certificate; `http://morning-groove.com`, `www.morning-groove.com` and `http://www.morning-groove.com` all end up at `https://morning-groove.com`.

## 6. Automatic checks

```bash
SMOKE_URL=https://morning-groove.com npm run smoke
```

Opens every page (phone and desktop) and checks HTTPS and the redirects, security headers,
`robots.txt` and the sitemap, share images, the spam check on the live domain, and that the admin
is protected. Everything must be green before going on.

## 7. Editor

Create a file `.env.admin-production` in the project folder (git-ignored; Next.js never loads this
name by itself, so local builds and tests can't pick it up):

```
NEXT_PUBLIC_SUPABASE_URL=https://<ref>.supabase.co
SUPABASE_SECRET_KEY=sb_secret_…
NEXT_PUBLIC_SITE_URL=https://morning-groove.com
```

Then (it asks before changing production):

```bash
node --env-file=.env.admin-production scripts/editor.mjs add infomorninggroove@gmail.com
```

Delete the file afterwards. Check: at `https://morning-groove.com/admin`, entering the Gmail
address sends a sign-in link from `noreply@morning-groove.com`, and the link signs you in.

## 8. Content (in the admin)

In this order: **Settings** (check the Instagram / YouTube links and contact email; add SoundCloud
if there is one) → **Artists** → **Events** (posters, dates, venues, lineups; past events with the
bulk poster upload) → **Music** (YouTube import) → **Journal** → **Partners** → **Products**
(photos, sizes / colours, real stock).

## 9. Launch checks

- [ ] `SMOKE_URL=https://morning-groove.com npm run smoke` green again with the real content.
- [ ] One real contact message: `SMOKE_WRITE=1 SMOKE_EMAIL=infomorninggroove@gmail.com SMOKE_URL=https://morning-groove.com npm run smoke`. The Gmail receives the team email and the confirmation; delete the message in Admin → Messages.
- [ ] One booking inquiry and one newsletter sign-up (confirm through the emailed link).
- [ ] One order request for a real product: the shop email and the customer email arrive (the customer email shows the seller details, delivery, cash payment and the 14-day right to withdraw); stock goes down; cancel it in Admin → Orders; stock comes back.
- [ ] The whole site with the keyboard only, and with VoiceOver on an iPhone (home → event → booking form → checkout).
- [ ] Share a page link in WhatsApp, Telegram and Instagram and check the preview.

## 10. After launch

- **Google Search Console**: add the domain property (DNS TXT record in Cloudflare), submit `https://morning-groove.com/sitemap.xml`.
- **Errors**: Vercel → project → Logs shows server errors (failed emails, saves, orders are logged there).
- **Backups**: Supabase Pro keeps daily backups for 7 days.
- **DMARC**: after a month, `p=quarantine` (step 5.5).

## Rollback

- **Site**: Vercel → Deployments → the previous production deployment → "Instant Rollback" (seconds).
- **Database**: migrations only add; a mistake is fixed with a new migration. Data: restore a Supabase daily backup (Database → Backups) or fix it in the admin.
