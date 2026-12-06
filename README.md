# Morning Groove

A new day. A new energy. Website for Morning Groove, an independent electronic music and culture platform from Georgia.

Next.js (App Router, TypeScript) on Vercel, with Supabase for data, auth and images. English only.
The full roadmap is in [`docs/PLAN.md`](docs/PLAN.md).

## Status

**Phase 1 (foundation) done:** app scaffold, the prototype's design system ported verbatim, self-hosted fonts,
header, menu overlay, footer, homepage hero and About page, shells for every other page, tests and CI.
Data, forms, admin and merch arrive in later phases (see the plan).

## Run locally

Requires Node 22 or newer.

```bash
npm install
npm run dev
```

Open http://localhost:3000 (or pass `-- -p 3100` to use another port).

## Checks

```bash
npm run lint
npm run typecheck
npm run format:check
npm run build && npm test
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
| `lib/`                 | Navigation, site settings, cart helpers                              |
| `styles/prototype.css` | Design system, ported verbatim from the prototype. Change with care. |
| `legacy/index.html`    | The original single-file prototype, kept as the design reference     |
| `docs/`                | Plan and the starting Supabase schema                                |
| `tests/`               | Playwright navigation and visual tests                               |
