"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { createEventFromPoster, importYouTube } from "@/app/admin/bulk-actions";
import { uploadImage } from "@/lib/admin/upload";

// Prototype tool: select several poster images; each becomes a draft event to complete later.
export function BulkPosters() {
  const [status, setStatus] = useState("");
  const router = useRouter();
  return (
    <div className="note m">
      <label>
        Add past-event posters: select several images. Each becomes a draft event, named after the
        file, that you can then date and publish.
        <br />
        <input
          type="file"
          accept="image/jpeg,image/png,image/webp,image/avif"
          multiple
          onChange={async (e) => {
            const files = [...(e.target.files ?? [])];
            e.target.value = "";
            let ok = 0;
            const failed: string[] = [];
            for (const [i, f] of files.entries()) {
              setStatus(`Uploading ${i + 1} of ${files.length}…`);
              try {
                const { id } = await uploadImage(f, "events", "");
                await createEventFromPoster(
                  f.name.replace(/\.[^.]+$/, "").replace(/[-_]+/g, " "),
                  id,
                );
                ok++;
              } catch (err) {
                failed.push(`${f.name} (${(err as Error).message})`);
              }
            }
            setStatus(
              `Added ${ok} draft event${ok === 1 ? "" : "s"}.${failed.length ? ` Skipped: ${failed.join(", ")}` : ""}`,
            );
            router.refresh();
          }}
        />
      </label>
      <div role="status">{status}</div>
    </div>
  );
}

// Prototype tool: paste YouTube sets, one per line.
export function YouTubeImport() {
  const [text, setText] = useState("");
  const [status, setStatus] = useState("");
  const [busy, setBusy] = useState(false);
  return (
    <div className="note m">
      <label>
        Add YouTube sets, one per line: URL | Title | Artist | Genre
        <textarea
          rows={4}
          value={text}
          onChange={(e) => setText(e.target.value)}
          style={{
            width: "100%",
            margin: "8px 0",
            background: "#161513",
            color: "var(--bone)",
            border: "1px solid var(--line)",
            padding: 8,
          }}
        />
      </label>
      <button
        type="button"
        className="btn"
        disabled={busy || !text.trim()}
        onClick={async () => {
          setBusy(true);
          const r = await importYouTube(text);
          setBusy(false);
          setText(r.skipped.join("\n"));
          setStatus(
            `Added ${r.added}.${r.skipped.length ? ` ${r.skipped.length} line(s) skipped (not a YouTube link); they are left in the box.` : ""}`,
          );
        }}
      >
        Import sets
      </button>
      <div role="status">{status}</div>
    </div>
  );
}
