import * as Sentry from "@sentry/nextjs";
import { sentryDataCollection } from "./lib/sentry-options";

// Server-side error reporting (Sentry). Off unless NEXT_PUBLIC_SENTRY_DSN is set.
export async function register() {
  const dsn = process.env.NEXT_PUBLIC_SENTRY_DSN;
  if (!dsn) return;
  Sentry.init({
    dsn,
    environment: process.env.VERCEL_ENV ?? "development",
    dataCollection: sentryDataCollection(),
    tracesSampleRate: 0.05,
  });
}

// Errors thrown while rendering pages, in server actions and route handlers.
export const onRequestError = Sentry.captureRequestError;
