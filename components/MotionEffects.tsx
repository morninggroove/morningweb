"use client";

import { useEffect } from "react";

// Page-wide motion from the prototype's fx() and scroll handler:
// reveal-on-scroll (.rv → .in), horizontal parallax ([data-px]) and the hero's random "hot" letter.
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
    const scan = () =>
      document.querySelectorAll(".rv").forEach((el) => {
        if (!seen.has(el)) {
          seen.add(el);
          reveal.observe(el);
        }
      });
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
      mutations.disconnect();
      window.removeEventListener("scroll", onScroll);
      if (frame) cancelAnimationFrame(frame);
      if (tick) clearInterval(tick);
    };
  }, []);

  return null;
}
