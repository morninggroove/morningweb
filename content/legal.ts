import type { LegalSection } from "@/components/LegalPage";

// Plain-English drafts. Have them reviewed (Georgian Law on Personal Data Protection, consumer
// rights for distance sales, GDPR for EU visitors) and add the legal entity before go-live.
export const LEGAL_UPDATED = "6 December 2026";

export const privacy: { intro: string; sections: LegalSection[] } = {
  intro:
    "Morning Groove keeps the information it collects to the minimum needed to answer you, handle bookings and orders, and send the newsletter you asked for.",
  sections: [
    {
      heading: "What we collect",
      text: `• Contact and partnership messages: your name, email address and message.
• Booking inquiries: name, company, email, phone (optional), event details and budget.
• Order requests: name, email, phone, delivery address and the items you ordered.
• Newsletter: your email address and when you confirmed it.
• Security: when you send a form, a one-way coded version of your network address is kept for up to a day to stop spam. We never store the address itself.`,
    },
    {
      heading: "What we don't do",
      text: "We don't sell or share your information for advertising, and we don't use advertising or tracking cookies. Visitor statistics are anonymous and cookieless.",
    },
    {
      heading: "Why we use it",
      text: `To reply to you, arrange bookings, confirm and deliver orders, and send the newsletter if you subscribed (you can unsubscribe at any time). The legal bases are your request, our contract with you for orders, your consent for the newsletter, and our legitimate interest in keeping the site safe.`,
    },
    {
      heading: "Who processes it for us",
      text: `• Vercel (website hosting and anonymous visitor statistics)
• Supabase (database and image storage)
• Resend (sending emails)
• Cloudflare (spam protection on forms, email forwarding)
• Sentry (error reports, without form contents)
They only process data on our instructions. Some of them are outside Georgia; transfers are covered by their data processing agreements.`,
    },
    {
      heading: "How long we keep it",
      text: "Messages and booking inquiries: up to 2 years. Orders: as long as tax and accounting law requires. Newsletter: until you unsubscribe. You can ask us to delete your data sooner where the law allows.",
    },
    {
      heading: "Your rights",
      text: "You can ask to see, correct or delete your data, to restrict or object to its use, or to take a copy with you. Write to us at the email address on the Contact page. You can also complain to Georgia's Personal Data Protection Service.",
    },
  ],
};

export const terms: { intro: string; sections: LegalSection[] } = {
  intro: "These terms apply when you use this website, send us a form or request an order.",
  sections: [
    {
      heading: "The website",
      text: "The content on this site (texts, photos, posters, recordings and the Morning Groove name and logo) belongs to Morning Groove or the artists and photographers credited. You may share links to it, but not copy or reuse it without permission.",
    },
    {
      heading: "Events",
      text: "Event details can change. Tickets are sold by the venue or ticket partner linked on each event, under their own terms.",
    },
    {
      heading: "Bookings",
      text: "A booking inquiry is a request for an offer, not a confirmed booking. A booking is confirmed only when both sides agree on the terms in writing.",
    },
    {
      heading: "Order requests",
      text: `Sending an order request reserves the items for up to 72 hours. It becomes an order once we confirm availability, price and delivery with you by email and you pay as agreed. Prices are in Georgian lari (₾) and include VAT where it applies. If an item turns out to be unavailable, we tell you and you pay nothing for it.`,
    },
    {
      heading: "Liability",
      text: "We do our best to keep the site accurate and available, but can't guarantee it is always error-free. Nothing in these terms limits your rights as a consumer under Georgian law.",
    },
    {
      heading: "Law",
      text: "These terms are governed by the law of Georgia. Questions? Write to us at the email address on the Contact page.",
    },
  ],
};

export const shipping: { intro: string; sections: LegalSection[] } = {
  intro:
    "No payment is taken online yet. After your order request we email you to agree payment and delivery.",
  sections: [
    {
      heading: "Delivery",
      text: "We confirm the delivery method, cost and expected date by email before you pay. Orders are sent once payment is received.",
    },
    {
      heading: "Returns",
      text: "You can return unused items in their original condition within 14 days of receiving them, without giving a reason. Write to us first at the email address on the Contact page; we refund the item price within 14 days of getting it back. Return shipping is paid by you unless the item was faulty or wrong.",
    },
    {
      heading: "Faulty or wrong items",
      text: "If something arrives damaged or isn't what you ordered, email us a photo within 14 days and we will replace it or refund you, including shipping.",
    },
    {
      heading: "Limited editions",
      text: "Limited editions are made in small runs. Once sold out, they may not be restocked; returns follow the same rules as other items.",
    },
  ],
};
