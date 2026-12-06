import * as Sentry from "@sentry/nextjs";
import { sentryDataCollection } from "./lib/sentry-options";

// Browser error reporting (Sentry). Off unless NEXT_PUBLIC_SENTRY_DSN is set. No session replay
// and no personal data; only errors and a small sample of page-load timings.
const dsn = process.env.NEXT_PUBLIC_SENTRY_DSN;
if (dsn) {
  Sentry.init({
    dsn,
    environment: process.env.NEXT_PUBLIC_VERCEL_ENV ?? "development",
    dataCollection: sentryDataCollection(),
    tracesSampleRate: 0.05,
  });
}

export const onRouterTransitionStart = Sentry.captureRouterTransitionStart;
