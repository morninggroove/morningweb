// Logs a handled failure (emails, saves, orders). On Vercel it appears under the project's Logs.
// Pass only codes and messages, never form contents or email addresses.
export function reportError(what: string, error: unknown) {
  console.error(what, error);
}
