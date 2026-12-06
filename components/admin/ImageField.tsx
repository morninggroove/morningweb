"use client";

import { useState, type CSSProperties } from "react";
import { uploadImage } from "@/lib/admin/upload";

export type MediaRef = { id: string; url: string; alt: string };

const ACCEPT = ["image/jpeg", "image/png", "image/webp", "image/avif", "image/gif"];

// One image: preview, upload, description (alt text) and remove. Submits the media id as `name`.
export function ImageField({
  name,
  label,
  folder,
  initial,
  error,
}: {
  name: string;
  label: string;
  folder: string;
  initial?: MediaRef | null;
  error?: string;
}) {
  const [media, setMedia] = useState<MediaRef | null>(initial ?? null);
  const [alt, setAlt] = useState(initial?.alt ?? "");
  const [status, setStatus] = useState("");

  async function upload(file: File) {
    if (!ACCEPT.includes(file.type)) return setStatus("Use a JPG, PNG, WebP, AVIF or GIF image.");
    if (file.size > 25 * 1024 * 1024) return setStatus("That file is over 25 MB.");
    try {
      setStatus("Uploading…");
      const { id, previewUrl } = await uploadImage(file, folder, alt);
      setMedia({ id, url: previewUrl, alt });
      setStatus(`✓ ${file.name}`);
    } catch (e) {
      setStatus(`Upload failed: ${(e as Error).message}`);
    }
  }

  const preview: CSSProperties = {
    width: 160,
    aspectRatio: "4/5",
    border: "1px solid var(--line)",
    background: media
      ? `center/cover url(${JSON.stringify(media.url)})`
      : "repeating-linear-gradient(135deg,#1a1a1a 0 10px,#111 10px 20px)",
  };

  return (
    <fieldset className="imgf">
      <legend className="m">{label}</legend>
      <input type="hidden" name={name} value={media?.id ?? ""} />
      <div style={preview} role="img" aria-label={media ? alt || label : "No image"} />
      <label>
        <span className="m">{media ? "Replace image" : "Upload image"}</span>
        <input
          type="file"
          accept={ACCEPT.join(",")}
          onChange={(e) => {
            const f = e.target.files?.[0];
            if (f) void upload(f);
            e.target.value = "";
          }}
        />
      </label>
      <label>
        <span className="m">Image description (for screen readers)</span>
        <input
          name={`${name}__alt`}
          value={alt}
          maxLength={300}
          onChange={(e) => setAlt(e.target.value)}
        />
      </label>
      {media ? (
        <button type="button" className="m" onClick={() => setMedia(null)}>
          Remove image
        </button>
      ) : null}
      <small className="m mu" role="status">
        {status}
      </small>
      {error ? <small className="fe">{error}</small> : null}
    </fieldset>
  );
}
