"use server";

import { requireEditor } from "@/lib/admin/auth";
import { INBOX, isInbox } from "@/lib/admin/inbox";
import { refreshTags } from "@/lib/admin/refresh";
import { reportError } from "@/lib/report";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

// Returns an error message for the editor, or null when the status was changed.
export async function setInboxStatus(
  kind: string,
  id: string,
  status: string,
): Promise<string | null> {
  if (
    !isInbox(kind) ||
    kind === "subscribers" ||
    !UUID.test(id) ||
    !INBOX[kind].statuses.includes(status)
  ) {
    throw new Error("Invalid request");
  }
  const { supabase } = await requireEditor();
  const { error } = await supabase
    .from(kind)
    .update({ status } as never)
    .eq("id", id);
  if (error) {
    // The database refuses order status changes that go backwards (e.g. cancelled → paid).
    if (error.hint === "order_status_transition") return error.message;
    reportError("Changing status failed", error);
    return "Could not change the status. Reload the page and try again.";
  }
  // Cancelling an order returns its items to stock.
  if (kind === "orders" && status === "cancelled") refreshTags(["products"]);
  return null;
}

export async function unsubscribe(id: string) {
  if (!UUID.test(id)) throw new Error("Invalid request");
  const { supabase } = await requireEditor();
  await supabase
    .from("subscribers")
    .update({ unsubscribed_at: new Date().toISOString() })
    .eq("id", id)
    .throwOnError();
}

// For spam and data-removal requests. (Orders can't be deleted; see the schema.)
export async function deleteInboxItem(kind: string, id: string) {
  if (!isInbox(kind) || kind === "orders" || !UUID.test(id)) throw new Error("Invalid request");
  const { supabase } = await requireEditor();
  await supabase.from(kind).delete().eq("id", id).throwOnError();
}
