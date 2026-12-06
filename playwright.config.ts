import { loadEnvConfig } from "@next/env";
import { defineConfig, devices } from "@playwright/test";

// Tests read the same .env.local as the app (database keys, Mailpit address).
loadEnvConfig(process.cwd());

// The tests create and delete data: never let them near a hosted database.
if (
  !/^http:\/\/(127\.0\.0\.1|localhost)(:\d+)?$/.test(process.env.NEXT_PUBLIC_SUPABASE_URL ?? "")
) {
  throw new Error(
    `Tests only run against the local database, not ${process.env.NEXT_PUBLIC_SUPABASE_URL}. ` +
      "Remove .env.production.local or other env overrides.",
  );
}

// Runs against the production build: `npm run build` first, then `npm test`.
// Needs the local Supabase with the demo seed (npm run db:start / db:reset).
export default defineConfig({
  testDir: "tests",
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  // Zero-pixel visual tests: rare anti-aliasing noise passes on retry; real regressions fail twice.
  retries: 1,
  reporter: process.env.CI ? [["github"], ["html", { open: "never" }]] : "list",
  snapshotPathTemplate: "test-results/snapshots/{testFilePath}/{arg}{ext}",
  use: {
    ...devices["Desktop Chrome"],
    baseURL: "http://localhost:3200",
    // Freezes animations and reveal effects in both the prototype and the new site.
    reducedMotion: "reduce",
  },
  // Visual comparisons need the pristine demo seed, so they run before the tests that change
  // data (forms, admin, checkout). Those tests delete what they create.
  projects: [
    { name: "refresh", testMatch: /refresh\.setup\.ts/ },
    {
      name: "site",
      testMatch: /(shell|pages|shop|navigation|ip|a11y)\.spec\.ts/,
      dependencies: ["refresh"],
    },
    { name: "changes-data", testMatch: /(forms|admin|checkout)\.spec\.ts/, dependencies: ["site"] },
  ],
  webServer: {
    command: "npm run start -- -p 3200",
    // Tests submit many forms from one address; the real limit is covered by database tests.
    env: { FORM_RATE_LIMIT_PER_10MIN: "1000" },
    url: "http://localhost:3200",
    reuseExistingServer: false,
    timeout: 120_000,
  },
});
