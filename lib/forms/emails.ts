import "server-only";
import { SHOP_TERMS, TRADER, traderLine } from "@/content/legal";
import type { Mail } from "./mail";

// Plain, on-brand transactional emails. All user input is escaped in the HTML version.
const escape = (s: string) =>
  s.replace(
    /[&<>"']/g,
    (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!,
  );

function layout(title: string, bodyHtml: string) {
  return `<!doctype html><html><body style="margin:0;background:#080808;color:#F5F5F2;font-family:Arial,Helvetica,sans-serif">
<div style="max-width:560px;margin:0 auto;padding:32px 24px">
<div style="font:700 12px/1 'Courier New',monospace;letter-spacing:.1em;text-transform:uppercase">
<span style="display:inline-block;width:9px;height:9px;border-radius:50%;background:#FF5A1F;margin-right:8px"></span>Morning Groove</div>
<h1 style="font:700 28px/1.1 Impact,'Arial Narrow',sans-serif;text-transform:uppercase;margin:28px 0 18px">${escape(title)}</h1>
${bodyHtml}
<p style="margin-top:36px;color:#8A867C;font-size:12px">Morning Groove · A new day. A new energy.</p>
</div></body></html>`;
}

const p = (text: string) =>
  `<p style="font-size:16px;line-height:1.55;margin:0 0 14px;white-space:pre-line">${escape(text)}</p>`;

function table(rows: [string, string][]) {
  const tr = rows
    .filter(([, v]) => v)
    .map(
      ([k, v]) =>
        `<tr><td style="padding:6px 12px 6px 0;color:#8A867C;font-size:13px;vertical-align:top;white-space:nowrap">${escape(k)}</td><td style="padding:6px 0;font-size:15px;white-space:pre-line">${escape(v)}</td></tr>`,
    )
    .join("");
  return `<table style="border-collapse:collapse;margin:8px 0 18px">${tr}</table>`;
}

const textTable = (rows: [string, string][]) =>
  rows
    .filter(([, v]) => v)
    .map(([k, v]) => `${k}: ${v}`)
    .join("\n");

const button = (href: string, label: string) =>
  `<p style="margin:24px 0"><a href="${escape(href)}" style="display:inline-block;background:#FF5A1F;color:#080808;padding:14px 24px;font:700 13px 'Courier New',monospace;letter-spacing:.1em;text-transform:uppercase;text-decoration:none">${escape(label)}</a></p>`;

export function contactEmails(
  m: { name: string; email: string; purpose: string; message: string },
  to: string,
): Mail[] {
  const rows: [string, string][] = [
    ["Name", m.name],
    ["Email", m.email],
    ["Purpose", m.purpose],
    ["Message", m.message],
  ];
  return [
    {
      to,
      replyTo: m.email,
      subject: `New message (${m.purpose}) from ${m.name}`,
      text: textTable(rows),
      html: layout("New message", table(rows)),
    },
    // Fixed text only: the sender's address isn't verified, so nothing they typed is sent to it.
    {
      to: m.email,
      replyTo: to,
      subject: "We received your message",
      text: "Thank you for writing to Morning Groove. We will reply by email.",
      html: layout(
        "Thank you",
        p("Thank you for writing to Morning Groove. We will reply by email."),
      ),
    },
  ];
}

export function bookingEmails(
  rows: [string, string][],
  who: { name: string; email: string },
  to: string,
): Mail[] {
  return [
    {
      to,
      replyTo: who.email,
      subject: `Booking inquiry from ${who.name}`,
      text: textTable(rows),
      html: layout("Booking inquiry", table(rows)),
    },
    // Fixed text only, as above.
    {
      to: who.email,
      replyTo: to,
      subject: "We received your booking inquiry",
      text: "Thank you for your inquiry. The Morning Groove team will reply by email.",
      html: layout(
        "Inquiry received",
        p("Thank you for your inquiry. The Morning Groove team will reply by email."),
      ),
    },
  ];
}

export function confirmSubscriptionEmail(email: string, link: string, replyTo: string): Mail {
  return {
    to: email,
    replyTo,
    subject: "Confirm your Morning Groove subscription",
    text: `Please confirm that you want to receive the Morning Groove newsletter:\n${link}\n\nIf you did not sign up, ignore this email.`,
    html: layout(
      "One more step",
      p("Please confirm that you want to receive the Morning Groove newsletter.") +
        button(link, "Confirm subscription") +
        p("If you did not sign up, ignore this email and nothing will happen."),
    ),
  };
}

export type OrderLine = { title: string; options: string; qty: number; lineTotal: string };

const orderTable = (lines: OrderLine[], total: string): [string, string][] => [
  ...lines.map((l): [string, string] => [
    `${l.qty} × ${l.title}${l.options ? ` (${l.options})` : ""}`,
    l.lineTotal,
  ]),
  ["Total", total],
];

export function orderEmails(
  order: { ref: string; total: string; lines: OrderLine[]; siteUrl: string },
  customer: {
    name: string;
    email: string;
    phone: string;
    address: string;
    city: string;
    country: string;
  },
  to: string,
): Mail[] {
  const customerRows: [string, string][] = [
    ["Name", customer.name],
    ["Email", customer.email],
    ["Phone", customer.phone],
    ["Address", customer.address],
    ["City", customer.city],
    ["Country", customer.country],
  ];
  const items = orderTable(order.lines, order.total);
  const intro = `We received your order request ${order.ref}. No payment has been taken.`;
  // The order confirmation on a "durable medium" (Georgian consumer law): seller, price, delivery,
  // payment and the right to withdraw. Fixed text and catalogue data only.
  const terms = [
    `Next: we email you to confirm availability, the delivery cost and the expected delivery date. ${SHOP_TERMS.binding}`,
    `Delivery: ${SHOP_TERMS.delivery}`,
    `Payment: ${SHOP_TERMS.payment}`,
    `Returns: ${SHOP_TERMS.withdrawal} Details and the withdrawal form: ${order.siteUrl}/shipping-returns`,
    `Terms: ${order.siteUrl}/terms · Privacy: ${order.siteUrl}/privacy · ქართულად: ${order.siteUrl}/ka/terms`,
    `Seller: ${traderLine()}`,
  ];
  return [
    {
      to,
      replyTo: customer.email,
      subject: `Order request ${order.ref} from ${customer.name}`,
      text: `${textTable(customerRows)}\n\n${textTable(items)}\n\nOpen the admin to confirm or cancel it.`,
      html: layout(
        `Order request ${order.ref}`,
        table(customerRows) + table(items) + p("Open the admin to confirm or cancel it."),
      ),
    },
    // Only the order number, the items from our catalogue and the total: nothing the customer
    // typed is sent to the (unverified) address.
    {
      to: customer.email,
      replyTo: to,
      subject: `Morning Groove order request ${order.ref}`,
      text: `${intro}\n\n${textTable(items)}\n\n${terms.join("\n\n")}`,
      html: layout(
        "Order request received",
        p(intro) + table(items) + terms.map(p).join("") + p(`Questions: ${TRADER.email}`),
      ),
    },
  ];
}
