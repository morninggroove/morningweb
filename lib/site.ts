// Only allow http(s) links from editable content into href attributes.
export const safeUrl = (u: string | null | undefined): string =>
  /^https?:\/\//i.test(u ?? "") ? (u as string) : "";
