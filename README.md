# Morning Groove

A new day. A new energy. Website for Morning Groove, an independent electronic music and culture platform from Georgia.

Next.js (App Router, TypeScript) on Vercel, with Supabase for data, auth and images. English only.
The full roadmap is in [`docs/PLAN.md`](docs/PLAN.md).

## Status

**Phase 1 (foundation) done:** app scaffold, the prototype's design system ported verbatim, self-hosted fonts,
header, menu overlay, footer, homepage hero and About page, shells for every other page, tests and CI.
**Phase 2 (database) done:** Supabase schema with access rules, image storage, demo content, database
tests and generated types. Pages start reading from it in Phase 3; forms, admin and merch follow.

## Run locally

Requires Node 22 or newer and Docker (for the local database).

```bash
npm install
npm run db:start                      # local Supabase in Docker (first run downloads ~2 GB)
cp .env.example .env.local            # then fill in from: npx supabase status -o env
npm run dev -- -p 3100
```

Open http://localhost:3100. Supabase Studio (database browser) runs at http://127.0.0.1:54323.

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

`npm test` runs Playwright on port 3200 against the production build. The visual tests open the
prototype (`legacy/index.html`) and the new site side by side and fail if the header, menu, footer,
About page or homepage hero differ by more than 0.2% of pixels at 375, 768 or 1440px.
First run: `npx playwright install chromium`.

`npm run golden` saves full-page screenshots of every prototype page to `tests/golden/` as the visual
target for later phases (not committed; regenerate any time).

## Project layout

| Path                   | What                                                                 |
| ---------------------- | -------------------------------------------------------------------- |
| `app/`                 | Routes, root layout, fonts                                           |
| `components/`          | Header, Footer, Hero, Ring, MotionEffects, ...                       |
| `content/copy.ts`      | All English UI text, extracted from the prototype                    |
| `lib/`                 | Navigation, site settings, cart helpers, Supabase clients and types  |
| `supabase/`            | Config, migrations, demo seed, database tests                        |
| `styles/prototype.css` | Design system, ported verbatim from the prototype. Change with care. |
| `legacy/index.html`    | The original single-file prototype, kept as the design reference     |
| `docs/`                | Plan; `supabase-schema.sql` is the superseded v1 draft               |
| `tests/`               | Playwright navigation and visual tests                               |
