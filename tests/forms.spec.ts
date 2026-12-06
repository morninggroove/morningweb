import { expect, test, type Page } from "@playwright/test";
import { dbRows, mailText, mailsTo, mailsWithSubject, uniqueEmail } from "./mail";

// End-to-end: fill the real forms, then check the database row and the emails in Mailpit.

const ready = (page: Page) =>
  // The spam check has issued its (test) token.
  expect(page.locator('form [name="cf-turnstile-response"]').first()).not.toHaveValue("", {
    timeout: 15_000,
  });

test("contact form saves the message and emails team and sender", async ({ page }) => {
  const email = uniqueEmail("contact");
  const name = `Ana ${Date.now()}`;
  await page.goto("/contact");
  await ready(page);
  await page.getByLabel("Name").fill(name);
  await page.getByLabel("Email").fill(email);
  await page.getByLabel("Purpose").selectOption("media");
  await page.getByLabel("Message").fill("Interview request");
  await page.getByRole("button", { name: "Send" }).click();
  await expect(page.getByRole("status")).toHaveText("Thank you. We will be in touch.");
  await expect(page.getByLabel("Name")).toHaveValue("");

  const rows = await dbRows<{ purpose: string; name: string }>("messages", `email=eq.${email}`);
  expect(rows).toEqual([expect.objectContaining({ purpose: "media", name })]);
  const [confirmation] = await mailsTo(email, 1);
  expect(confirmation.Subject).toBe("We received your message");
  const [team] = await mailsWithSubject(`New message (Media inquiries) from ${name}`, 1);
  expect(team.To[0].Address).toBe(process.env.TEAM_NOTIFY_EMAIL);
  expect(team.ReplyTo[0].Address).toBe(email);
});

test("contact form keeps input and explains an invalid email", async ({ page }) => {
  await page.goto("/contact");
  await ready(page);
  await page.getByLabel("Name").fill("Ana");
  await page.getByLabel("Email").fill("not-an-email");
  await page.getByLabel("Message").fill("Hi");
  await page.getByRole("button", { name: "Send" }).click();
  await expect(page.getByRole("status")).toHaveText(
    "Please complete every field with a valid email.",
  );
  await expect(page.getByLabel("Name")).toHaveValue("Ana");
  await expect(page.getByLabel("Message")).toHaveValue("Hi");
});

test("submissions without the spam check token are refused", async ({ page }) => {
  const email = uniqueEmail("nobot");
  await page.goto("/contact");
  await ready(page);
  await page.getByLabel("Name").fill("Bot");
  await page.getByLabel("Email").fill(email);
  await page.getByLabel("Message").fill("Spam");
  await page.locator('[name="cf-turnstile-response"]').evaluate((el) => el.remove());
  await page.getByRole("button", { name: "Send" }).click();
  await expect(page.getByRole("status")).toHaveText(
    "Please wait a moment for the security check, then try again.",
  );
  expect(await dbRows("messages", `email=eq.${email}`)).toEqual([]);
});

test("newsletter uses double opt-in", async ({ page }) => {
  const email = uniqueEmail("news");
  await page.goto("/");
  const form = page.locator("section.cm form");
  await expect(form.locator('[name="cf-turnstile-response"]')).not.toHaveValue("", {
    timeout: 15_000,
  });
  await form.getByLabel("Email").fill(email);
  await form.getByRole("button", { name: "Subscribe" }).click();
  await expect(form.getByRole("status")).toHaveText(
    "Almost there. Check your inbox and confirm your subscription.",
  );

  const [row] = await dbRows<{ confirmed_at: string | null }>("subscribers", `email=eq.${email}`);
  expect(row.confirmed_at).toBeNull();

  const [mail] = await mailsTo(email, 1);
  const link = (await mailText(mail.ID)).match(
    /https?:\/\/\S+\/newsletter\/confirm\?token=[\w-]+/,
  )![0];
  await page.goto(new URL(link).pathname + new URL(link).search);
  await page.getByRole("button", { name: "Confirm subscription" }).click();
  await expect(page.getByText("You are subscribed. Welcome to the groove.")).toBeVisible();
  const [after] = await dbRows<{ confirmed_at: string | null }>("subscribers", `email=eq.${email}`);
  expect(after.confirmed_at).not.toBeNull();
});

test("an invalid confirmation link is explained", async ({ page }) => {
  await page.goto("/newsletter/confirm?token=00000000-0000-0000-0000-000000000000");
  await page.getByRole("button", { name: "Confirm subscription" }).click();
  await expect(page.getByRole("status")).toHaveText(
    "This confirmation link is invalid or has already been used.",
  );
});

test("booking form: artist from the link, field errors, then saved with emails", async ({
  page,
}) => {
  const email = uniqueEmail("booking");
  await page.goto("/booking?artist=artist-two");
  await ready(page);
  const form = page.locator("#bform form");
  await expect(form.getByLabel("Desired artist")).toHaveValue("artist-two");

  await form.getByRole("button", { name: "Send inquiry" }).click();
  await expect(form.getByRole("status")).toHaveText(
    "Please complete every field with a valid email.",
  );
  await expect(form.locator('[data-for="name"]')).toHaveText("This field is required.");
  await expect(form.locator('[data-for="evdate"]')).toHaveText("This field is required.");

  await expect(form.locator('[name="cf-turnstile-response"]')).not.toHaveValue("", {
    timeout: 15_000,
  });
  await form.getByLabel("Full name").fill("Nino Booker");
  await form.getByLabel("Company / organization").fill("Club Test");
  await form.getByLabel("Email").fill(email);
  await form.getByLabel("Event date").fill("2027-05-01");
  await form.getByLabel("Event location").fill("Tbilisi");
  await form.getByLabel("Event type").selectOption("festival");
  await form.getByLabel("Musical direction").fill("Deep house");
  await form.getByRole("button", { name: "Send inquiry" }).click();
  await expect(form.getByRole("status")).toHaveText(
    "Inquiry received. The Morning Groove team will reply by email.",
  );

  const rows = await dbRows<{ artist_name: string; event_type: string; event_date: string }>(
    "bookings",
    `email=eq.${email}`,
  );
  expect(rows).toEqual([
    expect.objectContaining({
      artist_name: "Artist Two",
      event_type: "festival",
      event_date: "2027-05-01",
    }),
  ]);
  const [mail] = await mailsTo(email, 1);
  expect(mail.Subject).toBe("We received your booking inquiry");
});

test("request booking on an artist card preselects that artist", async ({ page }) => {
  await page.goto("/booking");
  await page
    .locator(".dkc .pc", { hasText: "Artist Three" })
    .getByRole("button", { name: "Request booking" })
    .click();
  await expect(page).toHaveURL(/\/booking\?artist=artist-three$/);
  await expect(page.locator("#bform").getByLabel("Desired artist")).toHaveValue("artist-three");
});

test("one address gets at most 3 confirmation emails an hour; the team gets every message", async ({
  page,
}) => {
  const email = uniqueEmail("flood");
  const name = `Flood ${Date.now()}`;
  await page.goto("/contact");
  for (let i = 0; i < 4; i++) {
    await ready(page);
    await page.getByLabel("Name").fill(name);
    await page.getByLabel("Email").fill(email);
    await page.getByLabel("Message").fill(`Message ${i}`);
    await page.getByRole("button", { name: "Send" }).click();
    await expect(page.getByRole("status")).toHaveText("Thank you. We will be in touch.");
  }
  expect(await dbRows("messages", `email=eq.${email}`)).toHaveLength(4);
  await mailsWithSubject(`from ${name}`, 4);
  await page.waitForTimeout(1500); // a 4th confirmation would have arrived by now
  await mailsTo(email, 3);
});

test("confirmation emails never repeat what the visitor typed", async ({ page }) => {
  const email = uniqueEmail("echo");
  await page.goto("/contact");
  await ready(page);
  await page.getByLabel("Name").fill("Your account is suspended");
  await page.getByLabel("Email").fill(email);
  await page.getByLabel("Message").fill("Call +1 555 0100 now");
  await page.getByRole("button", { name: "Send" }).click();
  await expect(page.getByRole("status")).toHaveText("Thank you. We will be in touch.");
  const [mail] = await mailsTo(email, 1);
  const body = await mailText(mail.ID);
  expect(body).not.toContain("suspended");
  expect(body).not.toContain("555");
});

test("email addresses with brackets or display names are refused", async ({ page }) => {
  await page.goto("/contact");
  await ready(page);
  await page.getByLabel("Name").fill("Ana");
  await page.getByLabel("Email").fill("support<a@evil.com>");
  await page.getByLabel("Message").fill("Hi");
  await page.getByRole("button", { name: "Send" }).click();
  await expect(page.getByRole("status")).toHaveText(
    "Please complete every field with a valid email.",
  );
});

test("booking ignores artists that are not published", async ({ page }) => {
  const slug = `draft-${Date.now()}`;
  const created = await fetch(`${process.env.NEXT_PUBLIC_SUPABASE_URL}/rest/v1/artists`, {
    method: "POST",
    headers: {
      apikey: process.env.SUPABASE_SECRET_KEY!,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ slug, name: "Unannounced Artist", status: "draft" }),
  });
  expect(created.ok).toBe(true);

  const email = uniqueEmail("draftbooking");
  await page.goto("/booking");
  await ready(page);
  const form = page.locator("#bform form");
  // A crafted request naming the draft artist (it isn't offered in the list).
  await form
    .getByLabel("Desired artist")
    .evaluate((select, value) => select.append(new Option("x", value as string, true, true)), slug);
  await form.getByLabel("Full name").fill("Curious");
  await form.getByLabel("Company / organization").fill("Probe");
  await form.getByLabel("Email").fill(email);
  await form.getByLabel("Event date").fill("2027-05-01");
  await form.getByLabel("Event location").fill("Tbilisi");
  await form.getByLabel("Musical direction").fill("Any");
  await form.getByRole("button", { name: "Send inquiry" }).click();
  await expect(form.getByRole("status")).toHaveText(
    "Inquiry received. The Morning Groove team will reply by email.",
  );
  const [row] = await dbRows<{ artist_id: string | null; artist_name: string }>(
    "bookings",
    `email=eq.${email}`,
  );
  expect(row).toEqual(expect.objectContaining({ artist_id: null, artist_name: "" }));
});
