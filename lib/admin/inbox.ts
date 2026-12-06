// The admin inbox: what each list shows and which statuses it has. Shared (browser + server).
export type InboxKind = "orders" | "messages" | "bookings" | "subscribers";

export const INBOX: Record<
  InboxKind,
  { label: string; statuses: readonly string[]; columns: readonly string[] }
> = {
  orders: {
    label: "Orders",
    statuses: ["requested", "confirmed", "paid", "fulfilled", "cancelled"],
    columns: [
      "created_at",
      "number",
      "status",
      "name",
      "email",
      "phone",
      "address",
      "city",
      "country",
      "note",
      "subtotal_gel",
      "shipping_gel",
      "total_gel",
    ],
  },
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

// Order status only moves forward (the database enforces the same rules). Cancelling an open
// order puts its items back in stock.
export const ORDER_NEXT: Record<string, readonly string[]> = {
  requested: ["confirmed", "cancelled"],
  confirmed: ["paid", "cancelled"],
  paid: ["fulfilled", "cancelled"],
  fulfilled: [],
  cancelled: [],
};

export const OPEN_ORDER = ["requested", "confirmed", "paid"] as const;

// The status a new item arrives with (highlighted in the list).
export const isNew = (status: string | null) => status === "new" || status === "requested";
