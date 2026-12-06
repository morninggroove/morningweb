"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export const ADMIN_TABS = [
  ["/admin/events", "Events"],
  ["/admin/artists", "Artists"],
  ["/admin/music", "Music"],
  ["/admin/journal", "Journal"],
  ["/admin/partners", "Partners"],
  ["/admin/products", "Products"],
  ["/admin/settings", "Settings"],
  ["/admin/inbox/orders", "Orders"],
  ["/admin/inbox/messages", "Messages"],
  ["/admin/inbox/bookings", "Bookings"],
  ["/admin/inbox/subscribers", "Subscribers"],
] as const;

export function Tabs({ active = "" }: { active?: string }) {
  return (
    <nav className="tabs" aria-label="Admin sections">
      {ADMIN_TABS.map(([href, label]) => {
        const on = active === href || active.startsWith(`${href}/`);
        return (
          <Link
            key={href}
            href={href}
            className={on ? "chip on" : "chip"}
            aria-current={on ? "page" : undefined}
          >
            {label}
          </Link>
        );
      })}
    </nav>
  );
}

export function ActiveTabs() {
  return <Tabs active={usePathname()} />;
}
