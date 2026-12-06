import * as Sentry from "@sentry/nextjs";

// Logs a handled failure (saved to the server log) and reports it to Sentry when configured.
// Pass only codes and messages, never form contents or email addresses.
export function reportError(what: string, error: unknown) {
  console.error(what, error);
  Sentry.captureException(
    error instanceof Error ? error : new Error(`${what}: ${describe(error)}`),
    {
      tags: { where: what },
    },
  );
}

const describe = (e: unknown) =>
  typeof e === "object" && e && "message" in e
    ? String((e as { message: unknown }).message)
    : String(e);
