// Public URL of a file in the "media" storage bucket (safe in the browser).
export function mediaUrl(path: string | null | undefined): string {
  if (!path) return "";
  const encoded = path.split("/").map(encodeURIComponent).join("/");
  return `${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/media/${encoded}`;
}
