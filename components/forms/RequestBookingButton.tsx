"use client";

import { useRouter } from "next/navigation";
import { t } from "@/content/copy";

// "Request booking" on the booking page's artist cards: preselects the artist in the form below
// and scrolls to it. A real <button>, as in the prototype (wrapped labels stay centred).
export function RequestBookingButton({ slug }: { slug: string }) {
  const router = useRouter();
  return (
    <button
      className="btn"
      type="button"
      onClick={() => {
        router.replace(`/booking?artist=${slug}`, { scroll: false });
        document.getElementById("bform")?.scrollIntoView({ behavior: "smooth", block: "start" });
      }}
    >
      {t("reqb")}
    </button>
  );
}
