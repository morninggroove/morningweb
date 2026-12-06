import type { LegalSection } from "@/components/LegalPage";

// Legal pages and the shop terms used in order emails. Written to the Law of Georgia on the
// Protection of Consumer Rights (2022: distance contracts, 14-day withdrawal, Arts 5, 10, 12-17)
// and the Law of Georgia on Personal Data Protection (2023). Plain English; not legal advice.
export const LEGAL_UPDATED = "7 December 2026";

// The seller / data controller (consumer law requires name and legal address on the site and in
// the order confirmation). idCode: the identification code from the Public Registry, shown once set.
export const TRADER = {
  name: "Individual Entrepreneur Luka Japaridze",
  nameKa: "ინდივიდუალური მეწარმე ლუკა ჯაფარიძე",
  idCode: "",
  address: "4 Mtkvari Street, Mtskheta 3300, Georgia",
  addressKa: "საქართველო, მცხეთა 3300, მტკვრის ქუჩა 4",
  email: "infomorninggroove@gmail.com",
};

export function traderLine(lang: "en" | "ka" = "en"): string {
  const ka = lang === "ka";
  return [
    ka ? TRADER.nameKa : TRADER.name,
    TRADER.idCode &&
      (ka ? `საიდენტიფიკაციო კოდი ${TRADER.idCode}` : `identification code ${TRADER.idCode}`),
    ka ? TRADER.addressKa : TRADER.address,
    TRADER.email,
  ]
    .filter(Boolean)
    .join(", ");
}

// Short versions used on the checkout page and in the order emails.
export const SHOP_TERMS = {
  binding:
    "Your order becomes binding when we confirm it by email with the delivery cost. If you don't agree with the cost, reply and we cancel it, free of charge.",
  delivery:
    "Anywhere in Georgia by courier. The cost depends on the city and is confirmed by email before we send the order.",
  payment: "Cash to the courier on delivery. Prices are in Georgian lari (₾).",
  withdrawal:
    "You can withdraw within 14 days of receiving the goods, without giving a reason, by emailing us.",
};

const contact = `Email ${TRADER.email}, or use the form on the Contact page.`;

export const privacy: { intro: string; sections: LegalSection[] } = {
  intro:
    "This notice explains what personal data Morning Groove collects through this website, why, and the rights you have under the Law of Georgia on Personal Data Protection.",
  sections: [
    {
      heading: "Who is responsible",
      text: `The data controller is ${traderLine()}. ${contact}`,
    },
    {
      heading: "What we collect and why",
      text: `• Contact and partnership messages: name, email address, message. To reply to you (your request).
• Booking inquiries: name, company, email, phone (optional), event details, budget. To prepare an offer (steps before a contract at your request).
• Order requests: name, email, phone, delivery address, items. To confirm, deliver and account for your order (contract; accounting and tax law).
• Newsletter: email address and the time you confirmed. To send the newsletter (your consent, given by confirming the link we email you).
• Editors of this site: email address and sign-in records. To protect the admin area (legitimate interest).
• Spam and abuse protection: when you send a form, a one-way coded value derived from your network address is kept for up to a day; Cloudflare Turnstile checks that the form is sent by a person (legitimate interest in keeping the site safe).
The fields marked in each form are needed to handle your request; without them we can't reply, prepare an offer or deliver an order.`,
    },
    {
      heading: "What we don't do",
      text: "We don't sell your data or use it for advertising, and we don't make automated decisions about you. The site uses no advertising or tracking cookies; visitor statistics (Vercel Web Analytics) are anonymous and cookieless. The only cookie is the sign-in cookie for editors in the admin area.",
    },
    {
      heading: "Who receives it",
      text: `Our service providers, only as needed and under data processing agreements:
• Vercel (website hosting, anonymous statistics)
• Supabase (database and image storage, in the EU)
• Resend (sending email)
• Cloudflare (spam check on forms, domain and email forwarding)
• Google (our Gmail inbox, where messages and order emails arrive)
• the courier that delivers your order (name, phone, address)
We disclose data to authorities only when the law requires it.`,
    },
    {
      heading: "Transfers outside Georgia",
      text: "Some providers store or process data in the European Union or the United States. These transfers rely on the providers' data processing agreements and the safeguards they contain, as the Law on Personal Data Protection allows.",
    },
    {
      heading: "How long we keep it",
      text: `• Messages and booking inquiries: up to 2 years after the last contact.
• Orders: for the period accounting and tax law requires.
• Newsletter: until you unsubscribe; the record of your consent and withdrawal for one more year.
• Spam-protection values: one day.
After that, the data is deleted.`,
    },
    {
      heading: "Your rights",
      text: `You can ask us for information about the data we hold about you and a copy of it, and ask us to correct, update, complete, block, delete or stop processing it, or to transfer it to you. You can withdraw your consent at any time; this doesn't affect what was done before. We reply within 10 working days (exceptionally extended by up to 10 more, and we tell you why). ${contact}`,
    },
    {
      heading: "Newsletter",
      text: "Every newsletter has an unsubscribe link, or email us. We stop sending within 7 working days at the latest, free of charge.",
    },
    {
      heading: "Children",
      text: "The forms and the shop are not meant for children under 16 without a parent's or guardian's consent.",
    },
    {
      heading: "Security",
      text: "Data travels encrypted (HTTPS), access is limited to the people who need it, and the admin area is protected by one-time sign-in links. If a breach is likely to harm you, we tell the supervisory authority within 72 hours and inform you.",
    },
    {
      heading: "Complaints",
      text: "If you think we handle your data unlawfully, you can complain to the State Audit Office of Georgia, which supervises personal data protection, or to a court. We'd appreciate the chance to fix it first: write to us.",
    },
  ],
};

export const terms: { intro: string; sections: LegalSection[] } = {
  intro:
    "These terms apply when you use this website, send us an inquiry or order from the Morning Groove shop.",
  sections: [
    {
      heading: "Seller",
      text: `${traderLine()}. ${contact}`,
    },
    {
      heading: "The website",
      text: "Texts, photos, posters, recordings and the Morning Groove name and logo belong to Morning Groove or the credited artists and photographers. You may share links, but not copy or reuse the content without permission.",
    },
    {
      heading: "Events",
      text: "Event details can change. Tickets are sold by the venue or ticket partner linked on each event, under their own terms.",
    },
    {
      heading: "Bookings",
      text: "A booking inquiry is a request for an offer, not a booking. A booking is confirmed only when both sides agree on the terms in writing.",
    },
    {
      heading: "Orders",
      text: `1. Products, prices (in Georgian lari, ₾, including taxes where they apply) and availability are shown on each product page. Delivery is possible anywhere in Georgia.
2. When you send an order request, the items are reserved for up to 72 hours and you get an email with the order number.
3. We confirm the order by email with the delivery cost and the expected delivery date. ${SHOP_TERMS.binding} Requests we can't confirm within 72 hours are cancelled automatically.
4. ${SHOP_TERMS.payment}
5. If an item turns out to be unavailable, we tell you and you pay nothing for it.`,
    },
    {
      heading: "Withdrawal, returns and faulty items",
      text: "You have 14 days to withdraw from an order without giving a reason, and a 2-year legal guarantee for faulty goods. The details, costs and a withdrawal form are on the Shipping & returns page.",
    },
    {
      heading: "Complaints",
      text: `Send complaints to ${TRADER.email}. We reply within 10 working days. If we can't agree, you can turn to the competent consumer protection authority or a court of Georgia.`,
    },
    {
      heading: "Liability and law",
      text: "We do our best to keep the site accurate and available but can't guarantee it is always error-free. Nothing in these terms limits your rights as a consumer. These terms are governed by the law of Georgia.",
    },
  ],
};

export const shipping: { intro: string; sections: LegalSection[] } = {
  intro:
    "We deliver Morning Groove merch anywhere in Georgia. You pay in cash when the courier brings your order.",
  sections: [
    {
      heading: "Delivery",
      text: `• Area: all of Georgia, by courier.
• Cost: depends on the city; we email it to you, with the expected delivery date, before we send the order. You can cancel free of charge if you don't agree with it.
• Payment: cash to the courier on delivery, in Georgian lari (₾). No payment is taken online.`,
    },
    {
      heading: "Your right to withdraw (14 days)",
      text: `You can withdraw from your order within 14 calendar days of receiving the goods (for an order delivered in parts, from the last part), without giving a reason.
To withdraw, tell us before the 14 days end: email ${TRADER.email} or use the form below. We confirm receipt by email.
Send the goods back within 7 days of telling us. You pay the direct cost of sending them back (the courier's standard rate); if the goods can't be sent by courier, we collect them at our cost.
We refund the full price and the standard delivery cost within 14 days of your notice. We may wait until the goods are back or you show they were sent. As you paid in cash, we refund by bank transfer to an account you name, or another way you choose, at no cost to you.
You are responsible only for a loss in value caused by handling the goods beyond what's needed to check them (as you would in a shop: trying on is fine, wearing or washing is not).`,
    },
    {
      heading: "When the right to withdraw doesn't apply",
      text: `• Items made to your specifications or clearly personalised (for example with your name).
• Sealed audio or video recordings (vinyl, CDs) once you've unsealed them.`,
    },
    {
      heading: "Withdrawal form",
      text: `Copy this into an email to ${TRADER.email} (using it is optional; any clear message works):

To: ${traderLine()}
I withdraw from my contract for the following goods: …
Order number (MG-…): …
Ordered on: … / Received on: …
Name: …
Address: …
Email: …
Date: …`,
    },
    {
      heading: "Faulty or wrong items",
      text: `Goods must match their description. If something is faulty or not what you ordered, email us (a photo helps). You can ask for repair or replacement free of charge, including delivery; if that isn't possible or takes too long, for a price reduction or a refund. This legal guarantee lasts 2 years from delivery, and a fault that shows up in the first 6 months is presumed to have been there at delivery.`,
    },
    {
      heading: "Questions",
      text: `${traderLine()}.`,
    },
  ],
};
