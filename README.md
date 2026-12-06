# Morning Groove

A new day. A new energy. Website for Morning Groove, an independent electronic music and culture platform from Georgia.

Next.js (App Router, TypeScript) on Vercel, with Supabase for data, auth and images. English only.
The full roadmap is in [`docs/PLAN.md`](docs/PLAN.md).

## Status

**Phase 1 (foundation) done:** app scaffold, the prototype's design system ported verbatim, self-hosted fonts,
header, menu overlay, footer, homepage hero and About page, shells for every other page, tests and CI.
**Phase 2 (database) done:** Supabase schema with access rules, image storage, demo content, database
tests and generated types.

**Phase 3 (public pages) done:** full homepage, Events, Music (turntable, filters, search), Artists,
Journal, and event / artist / story pages, all reading from Supabase and pixel-identical to the
prototype.

**Phase 4 (forms) done:** contact, partners, booking and newsletter (double opt-in) forms. Each is
validated, spam-checked (Cloudflare Turnstile), rate-limited, saved to Supabase, and emails the team
and the sender.

**Phase 5 (admin) done:** editors sign in at `/admin` with an emailed one-time link and manage events
(with lineup), artists, music, journal, partners, products (sizes, colours, stock), site links, and
the inbox (messages, bookings, subscribers, CSV export). Image uploads, scheduled publishing, bulk
poster upload and YouTube import. Saves show on the public site immediately.

**Phase 6 (shop) done:** Merch with category filter, product pages (sizes, colours, quantity), cart
and checkout. Checkout sends an **order request** (no online payment in Release 1): the database
checks stock and prices, reserves the items and numbers the order (`MG-1001`); the shop and the
customer get an email. Editors confirm, mark paid, fulfil or cancel orders in Admin → Orders
(cancelling puts the items back in stock) and can download them as CSV.

**Phase 7 (SEO, performance, accessibility) done:** page titles, descriptions, canonical links and
share previews (Open Graph / X) on every page, a default share image (`npm run og` regenerates
`public/og.png`), `sitemap.xml`, `robots.txt`, structured data for events, artists, stories and
products. Privacy, Terms and Shipping & returns pages. Automated accessibility checks (axe) on every
page, a skip link, Lighthouse in CI (mobile, ≥ 90). Content-Security-Policy, Vercel Web Analytics
and Speed Insights (cookieless), and Sentry error reports when `NEXT_PUBLIC_SENTRY_DSN` is set.

**Phase 8 (go live):** the code is ready; the remaining steps need the team's accounts and domain
and are listed in order in [docs/GO-LIVE.md](docs/GO-LIVE.md). Production builds on Vercel stop if
a setting is missing or still a test value (`scripts/check-env.mjs`), and
`SMOKE_URL=https://<domain> npm run smoke` checks the deployed site.

## Run locally

Requires Node 22 or newer and Docker (for the local database).

```bash
npm install
npm run db:start                      # local Supabase in Docker (first run downloads ~2 GB)
cp .env.example .env.local            # then fill in from: npx supabase status -o env
npm run dev -- -p 3100
```

Open http://localhost:3100. Supabase Studio (database browser) runs at http://127.0.0.1:54323.

Emails sent by the forms locally land in Mailpit at http://127.0.0.1:54324 (nothing leaves your
machine). Locally the spam check uses Cloudflare's public test keys, which always pass.

## Database

The schema lives in `supabase/migrations/`, demo content in `supabase/seed.sql` (local only).

| Command            | What                                                          |
| ------------------ | ------------------------------------------------------------- |
| `npm run db:reset` | Rebuild the local database from migrations + seed             |
| `npm run db:test`  | Database tests: access rules and constraints (pgTAP)          |
| `npm run db:lint`  | Check database functions for errors                           |
| `npm run db:types` | Regenerate `lib/supabase/database.types.ts` after a migration |
| `npm run db:stop`  | Stop the local stack                                          |

Access in one line: visitors read published content only; forms and orders are written by the server
with the secret key; editors (rows in `admins`) manage everything.

To change the schema, add a new file with `npx supabase migration new <name>`, never edit a migration
that has been applied to staging or production.

## Admin

Editors sign in at `/admin` with their email; the sign-in link arrives by email (locally in Mailpit).
There are no passwords and no self sign-up. Manage editors with:

```bash
npm run editor:add -- name@example.com
```

```bash
npm run editor:remove -- name@example.com
```

These use `.env.local`. For staging or production, run them with that project's
`NEXT_PUBLIC_SUPABASE_URL`, `SUPABASE_SECRET_KEY` and `NEXT_PUBLIC_SITE_URL` set in the environment.

Hosted Supabase projects also need, under Authentication (the local equivalents are in
`supabase/config.jsonc`):

- Site URL = the site's address; sign-ups off.
- Email template "Magic link" from `supabase/templates/magic_link.html`; email OTP length 10 and
  expiry 900 seconds.
- Attack Protection → captcha: Turnstile with the same secret as `TURNSTILE_SECRET_KEY`.
- Custom SMTP (Resend), so sign-in emails come from your domain.

## Checks

```bash
npm run lint
npm run typecheck
npm run format:check
npm run build && npm test
npm run db:test
```

`npm test` runs Playwright on port 3200 against the production build and needs the local database
with the demo seed (`npm run db:start`, `npm run db:reset`). Tests run in order: refresh the cache →
public site and visual tests → tests that change data (forms, admin), which clean up after
themselves. The visual tests open the prototype
(`legacy/index.html`, its demo data aligned to the seed) and the new site side by side and fail on
any differing pixel, for every content page plus header, menu and footer, at 375, 768 and 1440px.
First run: `npx playwright install chromium`.

`npm run golden` saves full-page screenshots of every prototype page to `tests/golden/` as the visual
target for later phases (not committed; regenerate any time).

## Project layout

| Path                   | What                                                                 |
| ---------------------- | -------------------------------------------------------------------- |
| `app/`                 | Routes, root layout, fonts                                           |
| `components/`          | Header, Footer, Hero, homepage sections, cards, turntable, lists     |
| `content/copy.ts`      | All English UI text, extracted from the prototype                    |
| `lib/`                 | Cached content queries, Supabase clients and types, navigation, cart |
| `supabase/`            | Config, migrations, demo seed, database tests                        |
| `styles/prototype.css` | Design system, ported verbatim from the prototype. Change with care. |
| `styles/additions.css` | The few styles the prototype didn't have (page fade, admin fields)   |
| `legacy/index.html`    | The original single-file prototype, kept as the design reference     |
| `docs/`                | Plan; `supabase-schema.sql` is the superseded v1 draft               |
| `app/admin/`           | Admin: sign-in, editors' pages and actions                           |
| `proxy.ts`             | Sends signed-out visitors of /admin to the sign-in page              |
| `scripts/`             | Editor management, golden screenshots                                |
| `tests/`               | Playwright visual, form and admin tests                              |
