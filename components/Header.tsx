"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { t } from "@/content/copy";
import { HEADER_NAV, NAV } from "@/lib/nav";
import { CartBadge } from "./CartBadge";

// Fixed header + full-screen menu overlay. Markup and class names match the prototype.
// The menu closes on link click instead of reading the URL, so the shared layout stays static.
export function Header() {
  const [open, setOpen] = useState(false);
  const menuButton = useRef<HTMLButtonElement>(null);
  const closeButton = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    closeButton.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        menuButton.current?.focus();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);

  const close = () => setOpen(false);

  return (
    <>
      <header>
        <Link href="/" className="m">
          <b>Morning Groove</b>
        </Link>
        <div className="rt">
          <nav className="lk m" aria-label="Main">
            {HEADER_NAV.map((item) => (
              <Link key={item.key} href={item.href}>
                {t(item.key)}
              </Link>
            ))}
          </nav>
          <CartBadge />
          <button
            ref={menuButton}
            className="m"
            type="button"
            aria-expanded={open}
            aria-controls="ov"
            onClick={() => setOpen(true)}
          >
            <span className="dot" />
            <span>{t("menu")}</span>
          </button>
        </div>
      </header>
      <div
        className={open ? "ov o" : "ov"}
        id="ov"
        role="dialog"
        aria-modal="true"
        aria-label="Menu"
      >
        <div className="m" style={{ display: "flex", justifyContent: "space-between" }}>
          <b>Morning Groove</b>
          <button
            ref={closeButton}
            className="m"
            type="button"
            onClick={() => {
              close();
              menuButton.current?.focus();
            }}
          >
            {t("close")}
          </button>
        </div>
        <nav className="d">
          {NAV.map((item) => (
            <Link key={item.key} href={item.href} onClick={close}>
              {t(item.key)}
            </Link>
          ))}
        </nav>
      </div>
    </>
  );
}
