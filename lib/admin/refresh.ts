import "server-only";
import { revalidateTag, updateTag } from "next/cache";
import { after } from "next/server";

// Makes editors' changes visible on the public site. updateTag() refreshes at once; a second pass
// a few seconds later catches a page that was already being re-rendered from the old data when
// the save happened (it would otherwise keep the old version until the next hourly refresh).
export function refreshTags(tags: readonly string[]) {
  for (const tag of tags) updateTag(tag);
  after(async () => {
    await new Promise((resolve) => setTimeout(resolve, 3000));
    for (const tag of tags) revalidateTag(tag, { expire: 0 });
  });
}
