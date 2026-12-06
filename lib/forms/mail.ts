import "server-only";
import { config } from "../config";
import { reportError } from "@/lib/report";

export type Mail = { to: string; subject: string; text: string; html: string; replyTo?: string };

function parseAddress(value: string) {
  const m = value.match(/^\s*(.*?)\s*<([^>]+)>\s*$/);
  return m ? { name: m[1], email: m[2] } : { name: "", email: value.trim() };
}

// Sends through Resend in staging/production (RESEND_API_KEY), or to the local Mailpit inbox
// that comes with `supabase start` in development (MAILPIT_URL, browse it at that address).
export async function sendMail(mail: Mail): Promise<void> {
  const from = config.mailFrom();
  const apiKey = process.env.RESEND_API_KEY;
  const mailpit = process.env.MAILPIT_URL;

  let res: Response;
  if (apiKey) {
    res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from,
        to: [mail.to],
        subject: mail.subject,
        text: mail.text,
        html: mail.html,
        ...(mail.replyTo ? { reply_to: mail.replyTo } : {}),
      }),
      signal: AbortSignal.timeout(10000),
    });
  } else if (mailpit) {
    const sender = parseAddress(from);
    res = await fetch(`${mailpit.replace(/\/$/, "")}/api/v1/send`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        From: { Email: sender.email, Name: sender.name },
        To: [{ Email: mail.to }],
        ...(mail.replyTo ? { ReplyTo: [{ Email: mail.replyTo }] } : {}),
        Subject: mail.subject,
        Text: mail.text,
        HTML: mail.html,
      }),
      signal: AbortSignal.timeout(10000),
    });
  } else {
    throw new Error("No email transport: set RESEND_API_KEY (or MAILPIT_URL in development).");
  }
  // No recipient address in the error: logs shouldn't collect visitors' email addresses.
  if (!res.ok) throw new Error(`Email "${mail.subject}" failed: ${res.status}`);
}

// Saving the submission is what matters; an email failure is logged, not shown to the visitor.
export async function sendAll(mails: Mail[]): Promise<void> {
  const results = await Promise.allSettled(mails.map(sendMail));
  for (const r of results)
    if (r.status === "rejected") reportError("Sending email failed", r.reason);
}
