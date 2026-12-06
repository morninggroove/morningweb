"use server";

import { requireEditor } from "@/lib/admin/auth";
import { INBOX, isInbox } from "@/lib/admin/inbox";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export async function setInboxStatus(kind: string, id: string, status: string) {
  if (
    !isInbox(kind) ||
    kind === "subscribers" ||
    !UUID.test(id) ||
    !INBOX[kind].statuses.includes(status)
  ) {
    throw new Error("Invalid request");
  }
  const { supabase } = await requireEditor();
  await supabase
    .from(kind)
    .update({ status } as never)
    .eq("id", id)
    .throwOnError();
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
  if (!isInbox(kind) || !UUID.test(id)) throw new Error("Invalid request");
  const { supabase } = await requireEditor();
  await supabase.from(kind).delete().eq("id", id).throwOnError();
}
