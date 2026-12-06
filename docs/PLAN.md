# Morning Groove — Production Plan

Turning the single-file prototype (`index.html`) into a real, fully working website on **Vercel + Supabase**, with the domain bought at **GoDaddy** and DNS run by **Cloudflare**. The current look stays exactly as it is.

_Last updated: 2026-12-06_

> **Scope of Release 1 (the first launch)**
>
> - **Everything works except online payments.** All pages, the admin, every form (contact, newsletter, booking), the merch catalog, cart and checkout go live and fully work. Checkout sends an **order request** (saved in the database, emailed to the team and the customer); the team arranges payment and delivery directly with the customer.
> - **English only.** The Georgian version and the EN / GE language switch are removed. The site has one language and no `/en` or `/ka` prefixes in its addresses.
> - Card payments through a payment gateway are **Release 2**. Nothing in Release 1 depends on them.

---

## 1. Where we are today

| What exists                       | Notes                                                                                                                                                                                                                       |
| --------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `index.html` (~100 KB, 345 lines) | Whole site in one file: HTML, CSS, JS, all copy (English and Georgian), demo data, admin panel. Hash routing (`#events`, `#artist-xyz`).                                                                                    |
| Pages                             | Home, Events, Event detail, Music (with turntable deck), Artists, Artist detail, Journal, Story detail, About, Partners, Contact, Merch, Product, Cart, Checkout, Booking, Admin                                            |
| Data layer                        | Uses claude.ai's built-in `db`, `assets` and `user` services. **None of these exist on a normal host**, so off claude.ai the site is demo-only and every form fails.                                                        |
| Cart                              | Works, stored in `localStorage` (`mg_cart`).                                                                                                                                                                                |
| `docs/supabase-schema.sql`        | Good v1 schema: artists, events, tracks, articles, partners, media, settings, messages, subscribers, ticket_types, admins, RLS. Missing: products, orders, bookings. Has `_en` / `_ka` column pairs that we no longer need. |
| Repo                              | `github.com/morninggroove/morningweb`, one commit on `main`.                                                                                                                                                                |

**Bottom line:** the design and content model are done; the backend, real URLs, forms, admin and hosting are what we build.

---

## 2. Design system to preserve (do not change)

These come straight from `index.html` and become the design tokens of the new app.

**Colors**

| Token    | Value     | Use                                            |
| -------- | --------- | ---------------------------------------------- |
| `--ink`  | `#080808` | Page background                                |
| `--bone` | `#F5F5F2` | Text, light sections (`.bn`)                   |
| `--or`   | `#FF5A1F` | Accent, orange sections (`.or`), sun, outlines |
| `--mute` | `#8A867C` | Secondary text                                 |
| `--line` | `#2B2A27` | Rules and borders                              |

**Type**

| Token          | Font                                           | Use                             |
| -------------- | ---------------------------------------------- | ------------------------------- |
| `--fd` display | Anton (uppercase, line-height .9)              | Huge headlines                  |
| `--fb` body    | Inter Tight                                    | Body text                       |
| `--fm` mono    | IBM Plex Mono (12px, uppercase, .1em tracking) | Labels, meta, buttons           |
| serif          | Instrument Serif                               | Editorial / story text (`.art`) |

Dropped with the Georgian version: Noto Sans Georgian font, the `html[lang=ka]` style overrides, and the EN / GE button in the header, menu and footer. That button is the **only** visible change to the design; everything else stays pixel-identical.

**Signature elements to rebuild as components:** hero with rising orange sun, rotating text ring, spinning square and half-circle; per-letter hero headline with random "hot" letter; alternating solid / outline headline words (`hl()`); marquee rows; scroll parallax (`data-px`); reveal-on-scroll (`.rv`); turntable deck SVG with spinning vinyl; posters, artist portrait tiles with big outlined initial; striped placeholders; orange / bone / ink section rhythm; fade transition between pages; `prefers-reduced-motion` support; 44px minimum tap targets.

**How we keep it identical**

1. Before writing code, take reference screenshots of every page of the prototype (English) at 375px, 768px and 1440px with Playwright. These are the "golden" images.
2. Port the CSS verbatim into `styles/prototype.css` (global, same rule order as the prototype, generated from `legacy/index.html`). New UI that the prototype never had (admin, checkout states) uses CSS Modules. **No Tailwind** — rewriting the styles into utility classes is where designs drift.
3. Fonts through `next/font/google` (Anton, Inter Tight, IBM Plex Mono, Instrument Serif; self-hosted, no layout shift).
4. Visual regression tests in CI compare new pages to the golden screenshots.

---

## 3. Tech stack

| Layer               | Choice                                                                                                                                                                | Why                                                                                                                               |
| ------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------- |
| Framework           | **Next.js (App Router) + TypeScript**                                                                                                                                 | Real URLs, server rendering for SEO, Server Actions for forms, first-class on Vercel. Already the stated plan in the README.      |
| Styling             | Plain global CSS ported verbatim from the prototype; CSS Modules for new UI                                                                                           | Pixel-faithful to the current design.                                                                                             |
| Copy / text         | English only. Fixed UI text from the prototype's `T.en` moves into `content/copy.ts`; editable text (homepage lines, contact email, socials) lives in `site_settings` | No translation library needed.                                                                                                    |
| Hosting             | **Vercel**                                                                                                                                                            | Preview deploy per pull request, production on `main`.                                                                            |
| Database            | **Supabase Postgres**                                                                                                                                                 | Schema v1 already written. Row Level Security for public vs admin.                                                                |
| Auth                | **Supabase Auth** (email magic link)                                                                                                                                  | Admins / editors only. Visitors never need an account.                                                                            |
| File storage        | **Supabase Storage**, public bucket `media`                                                                                                                           | Posters, portraits, product photos, article heroes.                                                                               |
| Images              | `next/image`                                                                                                                                                          | Resizing, WebP/AVIF, lazy loading.                                                                                                |
| Validation          | **zod**                                                                                                                                                               | Same schema validates on the client and in Server Actions.                                                                        |
| Transactional email | **Resend** (+ React Email templates)                                                                                                                                  | Booking / order / contact notifications to the team, confirmation to the sender, newsletter double opt-in, Supabase login emails. |
| Spam protection     | **Cloudflare Turnstile**                                                                                                                                              | Free, invisible CAPTCHA on all public forms; verified server-side.                                                                |
| Receiving email     | **Cloudflare Email Routing** (free)                                                                                                                                   | `hello@`, `booking@`, `shop@` forward to your existing inboxes. Upgrade to Google Workspace later if you need real mailboxes.     |
| Payments            | **None in Release 1.** Release 2: Georgian gateway (see §8)                                                                                                           | Checkout is an order request.                                                                                                     |
| Error monitoring    | **Sentry** (free tier)                                                                                                                                                | Catch broken forms / checkout early.                                                                                              |
| Analytics           | **Vercel Web Analytics + Speed Insights** (or Cloudflare Web Analytics, free)                                                                                         | Cookieless, no consent banner needed.                                                                                             |
| Tests               | **Playwright** (end-to-end + screenshots), **Vitest** (units)                                                                                                         |                                                                                                                                   |
| CI                  | **GitHub Actions**: lint, typecheck, tests, Supabase migration check                                                                                                  | Vercel builds the deploys itself.                                                                                                 |
| Local dev           | **Supabase CLI** (local Postgres in Docker), npm                                                                                                                      | Migrations live in the repo, not hand-run in the dashboard.                                                                       |

**Deliberately not added:** a separate headless CMS (Sanity, Payload, Strapi). The prototype already has an admin with the right fields, the schema and RLS are ready, and one fewer service to pay for and keep in sync. Revisit only if editors need rich-text collaboration or revisions.

---

## 4. Architecture

```
Visitor ──► Cloudflare DNS ──► Vercel (Next.js)
                                 │  Server Components read published content (cached, ISR)
                                 │  Server Actions handle forms (zod + Turnstile)
                                 ├──► Supabase Postgres (RLS)   content, orders, bookings, messages
                                 ├──► Supabase Storage          images
                                 └──► Resend                    emails
Editors ──► /admin (Supabase Auth magic link, checked against `admins` table)

Release 2 adds: Vercel ──► payment gateway, gateway ──► /api/payments/webhook
```

**Rendering and caching**

- Public pages are statically generated and cached; each content query is tagged (`events`, `artists`, …).
- When an editor saves in `/admin`, the Server Action calls `revalidateTag(...)`, so the change is live within seconds without rebuilding.
- Scheduled publishing: the database treats `scheduled` content as live once `publish_at` passes (built into the access rules, no database cron). A Vercel Cron job every 5 minutes only refreshes the cached pages so they pick it up.
- Upcoming vs past events are **derived from `starts_at`**, not set by hand.

**Security rules**

- The browser only ever gets the Supabase **anon** key. Public reads go through RLS (published rows only).
- All form writes (contact, newsletter, booking, order request) go through **Server Actions** using the **service-role** key on the server after Turnstile + zod validation and rate limiting. Remove the `insert ... with check (true)` public policies from the schema.
- Order totals are **recomputed on the server** from DB prices; the client cart is never trusted.
- Admin routes protected in middleware + every admin action re-checks `is_admin()`.

---

## 5. URL map (hash routes → real routes)

| Prototype                         | New route                                                                            |
| --------------------------------- | ------------------------------------------------------------------------------------ |
| `#home`                           | `/`                                                                                  |
| `#events`, `#event-{id}`          | `/events`, `/events/[slug]`                                                          |
| `#music`                          | `/music`                                                                             |
| `#artists`, `#artist-{id}`        | `/artists`, `/artists/[slug]`                                                        |
| `#journal`, `#story-{id}`         | `/journal`, `/journal/[slug]`                                                        |
| `#merch`, `#product-{id}`         | `/merch`, `/merch/[slug]`                                                            |
| `#cart`, `#checkout`              | `/cart`, `/checkout`, `/checkout/thank-you`                                          |
| `#booking`                        | `/booking`                                                                           |
| `#about`, `#partners`, `#contact` | `/about`, `/partners`, `/contact`                                                    |
| `#admin`                          | `/admin`                                                                             |
| —                                 | `/privacy`, `/terms`, `/shipping-returns` (we collect personal data and take orders) |
| —                                 | `sitemap.xml`, `robots.txt`, OG images per page, custom 404                          |

---

## 6. Database: schema v2

Start from `docs/supabase-schema.sql`, move it into `supabase/migrations/`, and change / add:

**Simplify to English only**

- Replace every `_en` / `_ka` pair with a single column: `title`, `subtitle`, `description`, `body`, `bio`, `bio_short`, and `media.alt`.
- `site_settings`: single `value jsonb` column instead of `value_en` / `value_ka`.
- Drop the `lang` column from `messages` and `subscribers`.

**Add**

- `products` — slug, title, body, category (`tshirts, hoodies, caps, totes, limited, acc`), price_gel, status, position.
- `product_variants` — product_id, size, color, sku, stock (int). Sold-out = stock 0.
- `product_images` — product_id, media_id, position (prototype supports 3 images).
- `orders` — order number, status (`requested, confirmed, paid, fulfilled, cancelled`), customer name / email / phone, address / city / country, note, subtotal, shipping, total_gel, timestamps. In Release 1 `paid` is set by hand in the admin. Release 2 adds `payment_provider`, `payment_ref`.
- `order_items` — order_id, variant_id, title snapshot, size, color, unit_price, qty.
- `bookings` — name, company, email, phone, event_date, location, event_type, desired_artist_id, musical_direction, budget, info, status (`new, replied, confirmed, declined`).
- `subscribers` — add `confirmed_at`, `unsubscribe_token` (double opt-in).
- `messages` — add `status` (`new, handled`) for the admin inbox.

**Change**

- `events`: drop manual `phase`; compute upcoming/past from `starts_at`.
- `site_settings`: seed keys `social` (instagram, youtube, soundcloud), `contact` (email), `home` (editable homepage lines).
- Remove public `insert` policies on `messages` / `subscribers` (server writes instead).
- Storage policies for bucket `media` (already drafted at the bottom of the schema).

**Seed:** `supabase/seed.sql` with the prototype's demo events, artists, sessions, articles and products, so every environment starts looking complete.

Run the `backend-design:schema-reviewer` check on the migration before applying it to production.

---

## 7. Admin (`/admin`)

Rebuild the prototype's admin with the same fields (they're defined in its `SC` object), single English field per text, styled in the site's own design:

- Sign in with email magic link; only users in `admins` get in.
- Sections: Events, Artists, Music, Journal, Partners, Products (+ variants and stock), Site settings.
- Each record: status (draft / scheduled / published), publish date, image upload to Supabase Storage (5 MB limit, client-side resize).
- Keep the prototype's two bulk tools: **bulk-upload past-event posters** and **import YouTube sets** (`URL | Title | Artist | Genre`).
- Inbox: Messages, Bookings, Orders, Subscribers, with status changes and CSV export.
- Event lineup: pick artists from the list (real relations instead of a comma string).
- Saving revalidates the affected public pages instantly.

---

## 8. Merch and checkout

**Release 1 — full shop with "order request" checkout (no online payment).**

- Catalog with category filters, product pages with size / color / quantity, stock and sold-out badges.
- Cart saved in the browser, re-checked against the database on every visit (removed products, price changes, stock).
- Checkout form (name, email, phone, address, city, country, note). On submit the server re-prices the cart, checks stock, saves the order as `requested`, reserves stock, and shows a thank-you page with the order number.
- Emails: confirmation to the customer with the order summary and "we'll contact you about payment and delivery"; notification to `shop@` with all details.
- Admin: order list and detail, status changes (`confirmed` → `paid` by hand → `fulfilled`; `cancelled` returns stock), CSV export.
- Checkout page clearly states that no payment is taken online.

**Release 2 — online card payments (later).** Pick one Georgian gateway (all support GEL, Visa/Mastercard, Apple/Google Pay to varying degrees): **Bank of Georgia**, **TBC (TPay)** or **Payze**. Stripe does not currently onboard businesses registered in Georgia (confirm on stripe.com/global).
Flow: server creates the order → creates a payment session → redirect → gateway calls our webhook → verify signature → mark `paid`, send receipt. Webhook must be idempotent. Needs a registered legal entity and a bank merchant agreement (can take weeks; start the paperwork whenever you're ready, it doesn't block Release 1).

**Event tickets:** keep using external ticket links (`ticket_url`); `ticket_types` table stays for later.

---

## 9. Domain, DNS and email setup (GoDaddy → Cloudflare → Vercel)

1. **Cloudflare:** add the site (Free plan). Cloudflare shows two nameservers.
2. **GoDaddy:** Domain → DNS → Nameservers → "I'll use my own nameservers" → paste the two Cloudflare ones. Turn off GoDaddy DNSSEC first if it's on. Propagation: minutes to 24h.
3. **Vercel:** Project → Settings → Domains → add the apex domain and `www`. Choose apex as primary, `www` redirects to it.
4. **Cloudflare DNS records** (use the exact values Vercel shows):
   - `A  @  → 76.76.21.21` (or the project-specific value Vercel gives)
   - `CNAME  www  → cname.vercel-dns.com` (or the value Vercel gives)
   - Set both to **DNS only (grey cloud)**. Proxying through Cloudflare in front of Vercel causes double caching and SSL/redirect loops, and Vercel already provides CDN, TLS and DDoS protection.
5. **Email sending (Resend):** add the domain in Resend → add its SPF (TXT), DKIM (TXT) and `send` MX records in Cloudflare → verify.
6. **Email receiving (Cloudflare Email Routing):** enable, it adds its MX + SPF records; create `hello@`, `booking@`, `shop@` → forward to team inboxes.
7. **DMARC:** `TXT _dmarc → v=DMARC1; p=none; rua=mailto:dmarc@<domain>` (tighten to `quarantine` after a month of clean reports).
8. **Supabase Auth:** set Site URL and redirect URLs to the production domain (and the Vercel preview pattern); set custom SMTP to Resend so login emails come from your domain (Supabase's built-in mailer is heavily rate-limited).
9. **Turnstile:** create a widget in Cloudflare for the domain (+ `localhost` and the preview domain).

---

## 10. Environments and accounts

|          | Local                 | Preview / Staging               | Production                 |
| -------- | --------------------- | ------------------------------- | -------------------------- |
| Next.js  | `npm run dev`         | Vercel preview per PR           | Vercel production (`main`) |
| Supabase | Supabase CLI (Docker) | Supabase project `mg-staging`   | Supabase project `mg-prod` |
| Email    | Resend test mode      | Resend, internal addresses only | Resend, live               |

Environment variables (set in Vercel, never committed): `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`, `SUPABASE_SECRET_KEY`, `RESEND_API_KEY`, `TURNSTILE_SECRET_KEY`, `NEXT_PUBLIC_TURNSTILE_SITE_KEY`, `NEXT_PUBLIC_SENTRY_DSN`, `CRON_SECRET`, `TEAM_NOTIFY_EMAIL`, `SHOP_NOTIFY_EMAIL`.

**Accounts to create** (under a shared team email, not a personal one): GitHub org (exists), Vercel team, Supabase org, Cloudflare, Resend, Sentry.

### Expected monthly cost (Release 1)

| Service    | Plan                                                                                                | Approx.              |
| ---------- | --------------------------------------------------------------------------------------------------- | -------------------- |
| Vercel     | **Pro** — Hobby is for non-commercial use only, and the site sells merch                            | $20 / member         |
| Supabase   | **Pro** for production (Free projects pause after a week idle and have no backups); staging on Free | $25                  |
| Cloudflare | Free (DNS, Email Routing, Turnstile)                                                                | $0                   |
| Resend     | Free up to 3,000 emails/month                                                                       | $0 → $20             |
| Sentry     | Free developer tier                                                                                 | $0                   |
| Domain     | GoDaddy renewal                                                                                     | yearly               |
| **Total**  |                                                                                                     | **≈ $45–65 / month** |

---

## 11. Project structure

```
morningweb/
  app/
    layout.tsx              header, menu overlay, footer, fonts
    page.tsx                home
    events/ artists/ music/ journal/ merch/ cart/ checkout/ booking/ about/ partners/ contact/
    privacy/ terms/ shipping-returns/
    admin/                  sign-in + editor screens
    api/cron/publish/       scheduled publishing
    sitemap.ts robots.ts not-found.tsx
  components/               Hero, Ring, Turntable, Poster, ArtistTile, ProductTile, FollowBand, Reveal, Parallax, ...
  content/copy.ts           fixed UI text (from the prototype's T.en)
  lib/                      supabase clients (server/browser/admin), queries, zod schemas, cart, email
  emails/                   React Email templates
  styles/                   prototype.css (design system, ported verbatim)
  supabase/migrations/ seed.sql
  tests/                    e2e + visual snapshots
  legacy/index.html         the prototype, kept as the design reference
  docs/
```

---

## 12. Roadmap

Each phase ends with something deployed on a Vercel preview URL. **Phases 0–8 are Release 1.**

| #   | Phase                               | What gets done                                                                                                                                                                                                                                                    | Done when                                                                                      |
| --- | ----------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------- |
| 0   | **Accounts & decisions**            | Create accounts (§10). Decide primary domain, shipping rules, editors, team inboxes (§13).                                                                                                                                                                        | Everyone has access; decisions in §13 answered.                                                |
| 1   | **Foundation**                      | Move prototype to `legacy/`. Next.js + TS scaffold, npm, ESLint/Prettier, CI. Port CSS + fonts. Header, menu overlay, footer (without the language switch). Golden screenshots of the prototype. Connect repo to Vercel.                                          | Pages render with the exact header/footer/menu look on a preview URL.                          |
| 2   | **Supabase**                        | Supabase CLI, schema v2 migrations (English-only columns), RLS, storage bucket, seed data, generated TypeScript types. Staging project.                                                                                                                           | `supabase db reset` gives a full local DB; staging matches.                                    |
| 3   | **Public pages**                    | Home (hero, story, world pillars, events, turntable, artists, journal, merch, booking, community), all list + detail pages reading from Supabase, filters & search, reveal/parallax/turntable interactions, 404.                                                  | Visual tests pass against golden screenshots at 3 widths.                                      |
| 4   | **Forms**                           | Contact, newsletter (double opt-in), booking. Server Actions + zod + Turnstile + rate limit. Resend notifications + confirmations.                                                                                                                                | Submissions land in DB, team gets an email, sender gets a confirmation.                        |
| 5   | **Admin**                           | Magic-link login, CRUD for all content, uploads, scheduled publishing, bulk tools, inbox, on-demand revalidation.                                                                                                                                                 | A non-developer can publish an event with poster and lineup and see it live in under a minute. |
| 6   | **Merch & order requests**          | Products / variants / stock, cart validated against DB, order-request checkout, order emails, admin order management (§8). Database check that an order's subtotal equals the sum of its items; order status history table (both from the Phase 2 schema review). | Test order flows end to end; stock reserves and returns correctly.                             |
| 7   | **SEO, performance, accessibility** | Metadata, OG images, sitemap, JSON-LD (Event, MusicGroup/Person, Product, Article), Lighthouse ≥ 90 mobile, keyboard / screen-reader pass, reduced motion. Analytics + Sentry. Privacy / Terms / Shipping pages.                                                  | Lighthouse and axe checks green in CI.                                                         |
| 8   | **Go live**                         | DNS cutover (§9), production Supabase, real content and photos loaded, real social links and emails, smoke test on the real domain.                                                                                                                               | Site live on the domain with HTTPS; forms, orders and emails work in production.               |
| —   | **Release 2**                       | Online card payments (§8), receipts, refunds in admin.                                                                                                                                                                                                            | Real card payment succeeds and is reconciled in admin.                                         |
| —   | **Later**                           | Newsletter sending (Resend Broadcasts), own ticket sales via `ticket_types`, Instagram / YouTube feeds, embedded players, multi-editor roles, site search.                                                                                                        | —                                                                                              |

Phase 2 and the Phase 0 decisions can run in parallel with Phase 1; Phase 6 can run in parallel with Phase 5.

---

### Notes from building Phase 3

- **Caching:** every content query is cached for an hour and tagged by table (`events`, `artists`, `tracks`, `articles`, `products`, `media`, `settings`). Phase 5's admin calls `revalidateTag()` on save for instant updates; the hourly refresh also picks up scheduled publishing.
- **Deliberate differences from the prototype:** undated events show "TBA" (the prototype had a bug showing "· BA"); product tiles link to `/merch/[slug]`, which exists from Phase 6; "Request booking" links to `/booking?artist=…`, used by the Phase 4 form.
- **Images** use the prototype's CSS background technique so the look is identical. Phase 7 should measure and, if needed, add responsive image sizes (Supabase image transformations or `next/image`).
- **Fonts:** `next/font`'s metric-adjusted fallback is off, so symbols the fonts lack (→ ↗ ● ₾) render as in the prototype.
- **Detail pages** use `instant = false`: navigation waits for the prerendered page rather than showing a loading placeholder the prototype never had.

### Notes from building Phase 4

- **Flow for every public form:** validate (zod, same limits as the database) → Cloudflare Turnstile check → rate limit (5 per form per visitor per 10 minutes; visitor addresses are stored only as SHA-256 hashes) → save with the secret key → email the team (reply-to = sender) and a confirmation to the sender. An email failure is logged, never lost: the submission is already saved and visible in the admin inbox (Phase 5).
- **Newsletter** is double opt-in: the email links to `/newsletter/confirm`, where a button (not the page load) confirms, so mail-system link scanners can't subscribe people. The form never reveals whether an address is already on the list.
- **Email transport:** Resend when `RESEND_API_KEY` is set; otherwise the local Mailpit inbox that `supabase start` runs. Plain HTML templates in `lib/forms/emails.ts` (no extra dependency).
- **Turnstile** is invisible unless Cloudflare wants an interaction; its wrappers take no space in the form, so the design is unchanged. Development and CI use Cloudflare's public test keys.
- **Booking:** "Request booking" preselects the artist via `/booking?artist=slug`; on the booking page it is a real button (as in the prototype) that scrolls to the form.
- **Production setup needed:** Resend API key + verified domain (§9 step 5), Turnstile site key + secret for the domain (§9 step 9), `MAIL_FROM`, `TEAM_NOTIFY_EMAIL` (and optionally `BOOKING_NOTIFY_EMAIL`, `SHOP_NOTIFY_EMAIL`), `NEXT_PUBLIC_SITE_URL`. All listed in `.env.example`.

### Notes from building Phase 5

- **Sign-in:** email one-time link only (Supabase Auth, sign-ups off). The link opens `/admin/auth/confirm`, where a button signs in, so mail scanners can't use the link up. The login form answers the same for any address. Editors are added with `npm run editor:add` (creates a confirmed account, no invitation email).
- **Protection in layers:** `proxy.ts` redirects signed-out visitors; every admin page, action and the CSV route call `requireEditor()`; the database's RLS allows writes only for rows in `admins`. Admin data is read and written with the editor's own session, never the secret key.
- **Editing:** one field list per section (`lib/admin/sections.ts`, like the prototype's `SC`) drives a shared form and save action. Special editors: event lineup (ordered), product variants (sizes/colours/stock; ids kept so future order lines stay linked) and up to 3 product photos. Dates are entered in Tbilisi time (UTC+4).
- **Images** are resized in the browser (max 2400 px, WebP) and uploaded straight to the `media` bucket with the editor's session; each has a description for screen readers.
- **Publishing:** saves call `updateTag()`, so changes are live on the next page view. `/api/revalidate` (Vercel Cron every 10 minutes, `vercel.json`, `CRON_SECRET`) refreshes everything so scheduled items go live on time.
- **Inbox:** messages / bookings with status, subscribers with unsubscribe, delete for spam or erasure requests, CSV export (formula-safe). Orders joined the inbox in Phase 6.
- **Kept from the prototype:** bulk past-event posters (now created as drafts to date and publish) and the YouTube import (`URL | Title | Artist | Genre`).
- **Security review (independent agent), fixed:** Supabase Auth captcha (Turnstile) so its sign-in API can't be called directly to skip the spam check or probe for editors; sign-in email sent after the reply (no timing signal); 10-digit codes valid 15 minutes; session cookie HttpOnly, Secure in production, 7 days; uploads use one-time upload links from the server (no session in page scripts); baseline security headers (no framing, nosniff, HSTS, no referrer from sign-in links); site links validated in the database; `createMedia` checks the file exists; editor script refuses unconfirmed accounts and asks before changing a hosted project.
- **Cache race:** a save refreshes its cache tags immediately and again 3 seconds later, so a page that was mid-render during the save can't keep old content until the 10-minute refresh.

### Notes from building Phase 6

- **Cart** stays in the visitor's browser (`localStorage`, same format as the prototype: product, size, colour, quantity; max 10 per line, 20 lines). Prices and availability always come from the server; lines whose product or option was removed show as "Product unavailable".
- **Order request** (`app/actions/orders.ts`): validate → Turnstile → rate limit → `place_order()` in the database, which in one transaction locks the chosen variants, checks stock, takes prices from the products table (never from the browser), reserves the stock and saves the order with its lines. Out-of-stock and removed items are refused with a clear message and the form keeps what was typed.
- **Emails:** the shop (`SHOP_NOTIFY_EMAIL`, falling back to `TEAM_NOTIFY_EMAIL`; reply-to = customer) gets the full order; the customer gets the order number, items and total only (nothing they typed is sent to an unverified address). A mail outage never fails a saved order.
- **Order status** only moves forward: requested → confirmed → paid → fulfilled, or cancelled from any open step. The database enforces this, records every change with the editor in `order_events`, and cancelling returns the stock. Orders can't be deleted or re-priced from the admin; the subtotal must always equal the lines.
- **Abuse limits** (from the independent security review): at most 20 items per order; order requests nobody confirms within 72 hours are cancelled automatically by the 10-minute cron (stock returned), so fake orders can't keep products "sold out"; open orders are listed first in the admin and the CSV export is complete however many orders exist; lines are merged and locked in a fixed order so simultaneous orders can't deadlock. Accepted: the "not enough stock" message reveals that fewer than the requested quantity (max 10) are left.
- **Release 2 (payments)** plugs in at "confirmed → paid": the payment gateway's webhook will set `paid` instead of an editor.
- **Decisions still open (§13):** shipping fee and area, and how customers pay for order requests. Until then shipping is 0 and the checkout note says payment and delivery are arranged by email. Also confirm the 72-hour expiry suits the team's response time.

### Notes from building Phase 7

- **Metadata** (`lib/seo.ts`): every page has a title, description, canonical address and share preview. Detail pages share their own poster, portrait, hero or product photo; other pages share `public/og.png` (drawn by `scripts/og-image.mjs` in the site's fonts, `npm run og`). Cart, checkout and the newsletter page are `noindex`.
- **Search engines:** `sitemap.xml` lists every public page and published item; `robots.txt` keeps `/admin`, `/api`, cart, checkout and newsletter links out, and blocks Vercel preview deployments entirely. Structured data (JSON-LD): Organization + WebSite on the homepage, MusicEvent (dated events only; a start date is required), MusicGroup for artists, Article, Product with price in GEL and stock.
- **Legal pages:** `/privacy`, `/terms`, `/shipping-returns` (text in `content/legal.ts`), linked from the footer. They are plain-English drafts: have them reviewed and add the legal entity before go-live (§13).
- **Accessibility:** axe-core (WCAG 2.2 A/AA) runs on every public page at 375 and 1440 px in the Playwright suite; a "Skip to content" link appears on the first Tab; the menu returns focus to its button. One accepted exception: the dimmed "link to be added" social tiles (only while a social link is empty). Manual checks before go-live: whole site with keyboard only (Tab, Shift+Tab, Enter, Escape), VoiceOver on iPhone and macOS through home → event → booking form → checkout, and 200 % browser zoom.
- **Performance:** Lighthouse CI (`lighthouserc.json`, mobile) on 10 key pages in GitHub Actions: performance ≥ 90 (85 on `/music`, whose record label fades in after 1 s by design), accessibility ≥ 95, best practices and SEO ≥ 90. Locally all are 100 except `/music` (90–92). Two changes made this possible without changing the look: the page fade runs only when moving between pages (not on the first page of a visit), and reveal-on-scroll blocks already on screen show before the scripts load.
- **Security headers:** a Content-Security-Policy allowing only this site, Supabase, Cloudflare Turnstile and Sentry. Inline scripts are still allowed because the per-request nonce alternative would make every page dynamic (no prerendering); everything else (framing, plugins, other script hosts, form targets) is blocked. A Playwright test checks that the policy blocks nothing the site uses.
- **Monitoring:** Vercel Web Analytics and Speed Insights (cookieless, no consent banner; only active on Vercel). Sentry (`instrumentation.ts`, `instrumentation-client.ts`) is off until `NEXT_PUBLIC_SENTRY_DSN` is set and collects errors only: no request bodies, cookies, query strings, database values, local variables or user details. Handled failures (emails, saves, orders) are reported through `lib/report.ts`. Source-map upload can be added with a Sentry auth token in Phase 8.

### Notes from preparing Phase 8

- **Runbook:** [GO-LIVE.md](GO-LIVE.md), every step in order with who does it and how to check it.
- **Safety nets:** a production build stops when settings are missing or still development values (`scripts/check-env.mjs`, run by `npm run build`; only strict when `VERCEL_ENV=production`). The Playwright suite refuses to run against anything but the local database. Production keys for scripts live in `.env.admin-production`, a name Next.js never loads by itself.
- **Region:** Vercel functions in Frankfurt (`fra1`, `vercel.json`), next to the Supabase project, which should also be created in Frankfurt.
- **Smoke test:** `SMOKE_URL=https://<domain> npm run smoke` (read-only; `SMOKE_WRITE=1` sends one real contact message).

## 13. Decisions needed from the team (Release 1)

1. **Primary domain** — apex or `www`? (Recommend apex.)
2. **Shipping** — Tbilisi only, all of Georgia, or international? Flat fee or free over a threshold? (Shown at checkout and in the order emails.)
3. **How customers pay for order requests** — bank transfer, cash on delivery, pickup? (Text for the checkout page and confirmation email.)
4. **Currency** — keep prices in GEL (₾) as in the prototype?
5. **Who are the editors** — email addresses to add to `admins`.
6. **Team inboxes** — which addresses (`hello@`, `booking@`, `shop@`) forward where.
7. **Content** — real photos, artist bios, event history, product photos and prices, social links.
8. **Legal pages** — legal entity name and address for Privacy / Terms, and a review of the drafts in `content/legal.ts` (data protection, returns).

---

## 14. Gaps found in the prototype to fix during the rebuild

- All persistence depends on claude.ai-only services; off claude.ai, every form fails into an error message.
- Forms trust the client entirely (cart total computed in the browser, no spam protection).
- Hash URLs (`#event-x`) aren't indexable or shareable with proper previews; no OG image or sitemap.
- Event "lineup" is a comma string matched by name; artist renames break links.
- Upcoming / past is set by hand instead of from the date.
- Placeholder contact email `hello@example.com` and empty social links.
- No Privacy / Terms / Shipping pages.
- Everything is in one 100 KB file, including the Georgian copy we're dropping, so the whole site loads on every page.
