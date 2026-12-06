// Add or remove an admin editor.
//   npm run editor:add -- name@example.com      creates the account if needed and makes it an editor
//   npm run editor:remove -- name@example.com   removes editor rights (the account stays)
// Uses NEXT_PUBLIC_SUPABASE_URL, SUPABASE_SECRET_KEY and NEXT_PUBLIC_SITE_URL from .env.local, or
// from the environment. Against production (asks before changing anything):
//   node --env-file=.env.admin-production scripts/editor.mjs add name@your-domain
import { createInterface } from "node:readline/promises";
import nextEnv from "@next/env";
import { createClient } from "@supabase/supabase-js";

nextEnv.loadEnvConfig(process.cwd());
const [command, rawEmail] = process.argv.slice(2);
const email = String(rawEmail ?? "")
  .trim()
  .toLowerCase();
if (!["add", "remove"].includes(command) || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) {
  console.error(
    "Usage: npm run editor:add -- name@example.com  |  npm run editor:remove -- name@example.com",
  );
  process.exit(1);
}
// Show which project is about to change, and ask before touching anything that isn't local.
const url = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
console.log(`Supabase project: ${url}`);
if (
  !/^http:\/\/(127\.0\.0\.1|localhost)(:\d+)?$/.test(url) &&
  process.env.EDITOR_SCRIPT_YES !== "1"
) {
  const rl = createInterface({ input: process.stdin, output: process.stdout });
  const answer = await rl.question(
    `${command === "add" ? "Make" : "Remove"} ${email} as editor on this project? [y/N] `,
  );
  rl.close();
  if (!/^y(es)?$/i.test(answer.trim())) process.exit(1);
}

const db = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.SUPABASE_SECRET_KEY, {
  auth: { persistSession: false, autoRefreshToken: false },
});

async function findUser(address) {
  for (let page = 1; ; page++) {
    const { data, error } = await db.auth.admin.listUsers({ page, perPage: 1000 });
    if (error) throw error;
    const user = data.users.find((u) => u.email?.toLowerCase() === address);
    if (user || data.users.length < 1000) return user ?? null;
  }
}

let user = await findUser(email);
if (command === "remove") {
  if (user) await db.from("admins").delete().eq("user_id", user.id).throwOnError();
  console.log(`${email} is no longer an editor.`);
  process.exit(0);
}
// No invitation email: the account is created as confirmed and the person signs in on the normal
// sign-in page. The one-time link emailed there proves they own the address.
if (!user) {
  const { data, error } = await db.auth.admin.createUser({ email, email_confirm: true });
  if (error) throw error;
  user = data.user;
} else if (!user.email_confirmed_at) {
  // An unconfirmed account may have been created by someone else (with their own password), so
  // it is never promoted. Delete it (Supabase dashboard → Authentication) and run this again.
  console.error(`${email} has an unconfirmed account. Delete it first, then run this again.`);
  process.exit(1);
}
await db.from("admins").upsert({ user_id: user.id }).throwOnError();
console.log(
  `${email} is an editor. They sign in at ${process.env.NEXT_PUBLIC_SITE_URL}/admin with that email.`,
);
