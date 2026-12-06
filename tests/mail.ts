import { expect } from "@playwright/test";

// Reads emails from the local Mailpit inbox (MAILPIT_URL) and rows from the local database.

type MailSummary = {
  ID: string;
  Subject: string;
  To: { Address: string }[];
  ReplyTo: { Address: string }[];
};

export const mailsTo = (address: string, count: number) => search(`to:"${address}"`, count);
export const mailsWithSubject = (subject: string, count: number) =>
  search(`subject:"${subject}"`, count);

async function search(query: string, count: number): Promise<MailSummary[]> {
  let found: MailSummary[] = [];
  await expect
    .poll(
      async () => {
        const res = await fetch(
          `${process.env.MAILPIT_URL}/api/v1/search?query=${encodeURIComponent(query)}`,
        );
        found = ((await res.json()) as { messages: MailSummary[] }).messages;
        return found.length;
      },
      { timeout: 10_000 },
    )
    .toBe(count);
  return found;
}

export async function mailText(id: string): Promise<string> {
  const res = await fetch(`${process.env.MAILPIT_URL}/api/v1/message/${id}`);
  return ((await res.json()) as { Text: string }).Text;
}

export async function dbRows<T>(table: string, query: string): Promise<T[]> {
  const res = await fetch(`${process.env.NEXT_PUBLIC_SUPABASE_URL}/rest/v1/${table}?${query}`, {
    headers: { apikey: process.env.SUPABASE_SECRET_KEY! },
  });
  return (await res.json()) as T[];
}

export const uniqueEmail = (tag: string) =>
  `${tag}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}@example.com`;
