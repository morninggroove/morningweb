import type { CopyKey } from "@/content/copy";

export type NavItem = { key: CopyKey; href: string };

// Same order as the prototype's `nav` array.
export const NAV: readonly NavItem[] = [
  { key: "home", href: "/" },
  { key: "events", href: "/events" },
  { key: "music", href: "/music" },
  { key: "artists", href: "/artists" },
  { key: "journal", href: "/journal" },
  { key: "merch", href: "/merch" },
  { key: "booking", href: "/booking" },
  { key: "about", href: "/about" },
  { key: "partners", href: "/partners" },
  { key: "contact", href: "/contact" },
];

// The desktop header shows Events → About (prototype: nav.slice(1, 8)).
export const HEADER_NAV = NAV.slice(1, 8);
