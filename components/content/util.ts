import type { CSSProperties } from "react";

// Prototype `bg()`: sets the --g custom property that tiles use as their background image.
export function bg(url: string): { style?: CSSProperties } {
  return url ? { style: { "--g": `url(${JSON.stringify(url)})` } as CSSProperties } : {};
}

// Prototype `fd()`: date or "TBA".
export const fd = (date: string | null) => date ?? "TBA";

// Prototype `money()`: 60 → "60 ₾", 12.5 → "12.50 ₾".
export const money = (n: number) => `${n.toFixed(2).replace(/\.00$/, "")} ₾`;

// External links open in a new tab; internal ones are routed.
export const external = (href: string) =>
  /^https?:\/\//i.test(href) ? { target: "_blank", rel: "noopener" } : {};
