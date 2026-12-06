// The admin inbox: what each list shows and which statuses it has. Shared (browser + server).
export type InboxKind = "messages" | "bookings" | "subscribers";

export const INBOX: Record<
  InboxKind,
  { label: string; statuses: readonly string[]; columns: readonly string[] }
> = {
  messages: {
    label: "Messages",
    statuses: ["new", "handled"],
    columns: ["created_at", "status", "purpose", "name", "email", "message"],
  },
  bookings: {
    label: "Bookings",
    statuses: ["new", "replied", "confirmed", "declined"],
    columns: [
      "created_at",
      "status",
      "name",
      "company",
      "email",
      "phone",
      "event_date",
      "location",
      "event_type",
      "artist_name",
      "musical_direction",
      "budget",
      "info",
    ],
  },
  subscribers: {
    label: "Subscribers",
    statuses: [],
    columns: ["created_at", "email", "confirmed_at", "unsubscribed_at"],
  },
};

export const isInbox = (k: string): k is InboxKind => k in INBOX;
