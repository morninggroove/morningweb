import { defineConfig, devices } from "@playwright/test";

// Smoke test of a deployed site (staging or production). Read-only unless SMOKE_WRITE=1.
//   SMOKE_URL=https://your-domain npm run smoke
const baseURL = process.env.SMOKE_URL;
if (!baseURL)
  throw new Error("Set SMOKE_URL, e.g. SMOKE_URL=https://morninggroove.ge npm run smoke");

export default defineConfig({
  testDir: "tests/smoke",
  testMatch: /\.smoke\.ts$/,
  fullyParallel: true,
  retries: 1,
  reporter: "list",
  use: { ...devices["Desktop Chrome"], baseURL },
  projects: [
    { name: "desktop" },
    { name: "phone", use: { ...devices["Pixel 7"] }, testMatch: /pages\.smoke\.ts/ },
  ],
});
