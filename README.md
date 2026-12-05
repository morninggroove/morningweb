# Morning Groove

A new day. A new energy. Website prototype for Morning Groove, an independent electronic music and culture platform from Georgia.

## What this is
A single-file, no-build website (`index.html`): homepage, events, music with a turntable, artists, journal, merch (cart and checkout prototype), booking, bilingual EN / GE.

## Important: two modes
- **Inside claude.ai** the page has a built-in database, sign-in and image storage, so the admin panel works.
- **On GitHub Pages or any normal host** those services do not exist. The site opens in **demo mode**: demo content only, the admin shows "editors only", and the contact, booking, checkout and newsletter forms show an error instead of saving. The cart works and is saved in the browser.

## Run locally
Open `index.html` in a browser, or run `python3 -m http.server` in this folder.

## Publish on GitHub Pages
Settings > Pages > Deploy from a branch > `main` / root.

## Production plan
Next.js + Supabase. `docs/supabase-schema.sql` is the starting schema. It still needs tables for products, bookings, orders and site settings (social links), which the prototype already uses.

## Still to configure
Real Instagram, YouTube and contact email; a payment provider (for example Stripe); email notifications for booking and orders; real photos and content.
