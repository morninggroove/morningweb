import { test as setup } from "@playwright/test";
import { refreshSite } from "./admin-helpers";

const PAGES = [
  "/",
  "/events",
  "/music",
  "/artists",
  "/journal",
  "/about",
  "/booking",
  "/partners",
  "/contact",
  "/events/morning-groove-sessions",
  "/artists/artist-one",
  "/journal/in-conversation-with-artist-one",
  "/merch",
  "/merch/logo-tee",
  "/cart",
  "/checkout",
  "/privacy",
  "/terms",
  "/shipping-returns",
  "/ka/privacy",
  "/ka/terms",
  "/ka/shipping-returns",
];

// Pages may still be cached from an earlier run: refresh them from the current database, then
// visit each once so the visual tests compare settled pages, as visitors normally get them.
setup("refresh and warm cached pages", async ({ request }) => {
  await refreshSite();
  for (const path of PAGES) await request.get(path);
});
