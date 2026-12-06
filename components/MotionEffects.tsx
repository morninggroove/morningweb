"use client";

import { useEffect } from "react";

// Page-wide motion from the prototype's fx() and scroll handler:
// reveal-on-scroll (.rv → .in), horizontal parallax ([data-px]), the hero's random "hot" letter,
// and on touch screens the "Our world" rows lighting up as they cross the middle of the screen.
// Rescans on DOM changes, so it keeps working across client-side navigations.
export function MotionEffects() {
  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const seen = new WeakSet<Element>();
    const reveal = new IntersectionObserver(
      (entries) =>
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("in");
            reveal.unobserve(entry.target);
          }
        }),
      { threshold: 0.1 },
    );
    const touch = window.matchMedia("(hover: none)").matches;
    const seenPillars = new WeakSet<Element>(); // .pil rows are also .rv, so they need their own set
    const pillars = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.target.classList.toggle("act", e.isIntersecting)),
      { rootMargin: "-42% 0px -42% 0px" },
    );
    const scan = () => {
      document.querySelectorAll(".rv").forEach((el) => {
        if (!seen.has(el)) {
          seen.add(el);
          reveal.observe(el);
        }
      });
      if (touch && !reduced)
        document.querySelectorAll(".pil").forEach((el) => {
          if (!seenPillars.has(el)) {
            seenPillars.add(el);
            pillars.observe(el);
          }
        });
    };
    scan();
    const mutations = new MutationObserver(scan);
    mutations.observe(document.body, { childList: true, subtree: true });

    let frame = 0;
    const onScroll = () => {
      if (frame) return;
      frame = requestAnimationFrame(() => {
        frame = 0;
        const y = window.scrollY;
        document.querySelectorAll<HTMLElement>("[data-px]").forEach((el) => {
          const r = el.getBoundingClientRect();
          if (r.bottom < -200 || r.top > window.innerHeight + 200) return;
          el.style.transform = `translate3d(${(y * Number(el.dataset.px)).toFixed(1)}px,0,0)`;
        });
      });
    };

    let tick: ReturnType<typeof setInterval> | undefined;
    if (!reduced) {
      window.addEventListener("scroll", onScroll, { passive: true });
      tick = setInterval(() => {
        const letters = document.querySelectorAll(".l2 .ch");
        if (!letters.length || document.hidden) return;
        document.querySelector(".l2 .ch.hot")?.classList.remove("hot");
        letters[Math.floor(Math.random() * letters.length)].classList.add("hot");
      }, 1800);
    }

    return () => {
      reveal.disconnect();
      pillars.disconnect();
      mutations.disconnect();
      window.removeEventListener("scroll", onScroll);
      if (frame) cancelAnimationFrame(frame);
      if (tick) clearInterval(tick);
    };
  }, []);

  return null;
}
