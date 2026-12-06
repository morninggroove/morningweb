import type { init } from "@sentry/nextjs";

type DataCollection = NonNullable<NonNullable<Parameters<typeof init>[0]>["dataCollection"]>;

// What Sentry may collect: errors and their stack traces only. No form contents (request bodies),
// cookies, query strings (sign-in and newsletter links carry tokens), database values, local
// variables or user details: forms and orders hold personal data.
export const sentryDataCollection = (): DataCollection => ({
  userInfo: false,
  cookies: false,
  httpHeaders: { request: { allow: ["user-agent", "referer"] }, response: false },
  httpBodies: [],
  urlQueryParams: false,
  databaseQueryData: false,
  stackFrameVariables: false,
  queues: false,
  genAI: { inputs: false, outputs: false },
});
