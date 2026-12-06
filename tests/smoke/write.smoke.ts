import { expect, test } from "@playwright/test";

// Optional: sends one real contact message through the live form (saved in the database, team
// emailed, confirmation sent to SMOKE_EMAIL). Run once after go-live, then delete the message in
// Admin → Messages:  SMOKE_WRITE=1 SMOKE_EMAIL=you@your-domain SMOKE_URL=https://… npm run smoke
test("a contact message goes through", async ({ page }) => {
  test.skip(!process.env.SMOKE_WRITE, "set SMOKE_WRITE=1 and SMOKE_EMAIL to send a real message");
  await page.goto("/contact");
  await expect(page.locator('[name="cf-turnstile-response"]').first()).not.toHaveValue("", {
    timeout: 20_000,
  });
  await page.getByLabel("Name").fill("Go-live smoke test");
  await page.getByLabel("Email").fill(process.env.SMOKE_EMAIL!);
  await page.getByLabel("Message").fill("Automated check after deployment. Safe to delete.");
  await page.getByRole("button", { name: "Send" }).click();
  await expect(page.getByRole("status")).toHaveText("Thank you. We will be in touch.");
});
