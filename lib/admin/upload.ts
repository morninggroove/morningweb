"use client";

import { createClient } from "@supabase/supabase-js";
import { createMedia, createUploadUrl } from "@/app/admin/content-actions";

const MAX_SIDE = 2400;

// Shrinks large photos before upload (GIFs stay as they are) and uploads them with a one-time
// link from the server. Returns the new media id.
export async function uploadImage(file: File, folder: string, alt: string) {
  const bitmap = await createImageBitmap(file);
  let blob: Blob = file;
  let ext = "gif";
  let { width, height } = bitmap;
  if (file.type !== "image/gif") {
    const scale = Math.min(1, MAX_SIDE / Math.max(width, height));
    width = Math.round(width * scale);
    height = Math.round(height * scale);
    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    canvas.getContext("2d")!.drawImage(bitmap, 0, 0, width, height);
    blob = await new Promise<Blob>((resolve, reject) =>
      canvas.toBlob(
        (b) => (b ? resolve(b) : reject(new Error("Could not process image"))),
        "image/webp",
        0.85,
      ),
    );
    ext = "webp";
  }
  if (blob.size > 5 * 1024 * 1024)
    throw new Error("Still over 5 MB after resizing. Use a smaller image.");

  const { path, token, contentType } = await createUploadUrl(folder, ext);
  const storage = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    {
      auth: { persistSession: false, autoRefreshToken: false },
    },
  ).storage;
  const { error } = await storage
    .from("media")
    .uploadToSignedUrl(path, token, blob, { contentType, cacheControl: "31536000" });
  if (error) throw error;
  const id = await createMedia({ path, alt, width, height });
  return { id, previewUrl: URL.createObjectURL(blob) };
}
