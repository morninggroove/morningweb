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
and the sender. Admin (Phase 5) and the shop pages (Phase 6) follow.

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
with the secret key; editors (rows in `admins`) manage everything. Make yourself an editor locally:

```sql
insert into public.admins (user_id) select id from auth.users where email = 'you@example.com';
```

To change the schema, add a new file with `npx supabase migration new <name>`, never edit a migration
that has been applied to staging or production.

## Checks

```bash
npm run lint
npm run typecheck
npm run format:check
npm run build && npm test
npm run db:test
```

`npm test` runs Playwright on port 3200 against the production build and needs the local database
with the demo seed (`npm run db:start`, `npm run db:reset`). The visual tests open the prototype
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
| `styles/additions.css` | The few styles the prototype didn't have (page fade)                 |
| `legacy/index.html`    | The original single-file prototype, kept as the design reference     |
| `docs/`                | Plan; `supabase-schema.sql` is the superseded v1 draft               |
| `tests/`               | Playwright navigation and visual tests                               |
