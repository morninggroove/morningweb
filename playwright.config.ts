import { loadEnvConfig } from "@next/env";
import { defineConfig, devices } from "@playwright/test";

// Tests read the same .env.local as the app (database keys, Mailpit address).
loadEnvConfig(process.cwd());

// Runs against the production build: `npm run build` first, then `npm test`.
// Needs the local Supabase with the demo seed (npm run db:start / db:reset).
export default defineConfig({
  testDir: "tests",
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [["github"], ["html", { open: "never" }]] : "list",
  snapshotPathTemplate: "test-results/snapshots/{testFilePath}/{arg}{ext}",
  use: {
    ...devices["Desktop Chrome"],
    baseURL: "http://localhost:3200",
    // Freezes animations and reveal effects in both the prototype and the new site.
    reducedMotion: "reduce",
  },
  webServer: {
    command: "npm run start -- -p 3200",
    // Tests submit many forms from one address; the real limit is covered by database tests.
    env: { FORM_RATE_LIMIT_PER_10MIN: "1000" },
    url: "http://localhost:3200",
    reuseExistingServer: false,
    timeout: 120_000,
  },
});
