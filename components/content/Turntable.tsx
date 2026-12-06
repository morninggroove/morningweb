"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { t } from "@/content/copy";
import type { Track } from "@/lib/content";
import { external } from "./util";

// Prototype `rep2()`: repeat "text • " until it is at least n characters long.
function repeat(s: string, n: number) {
  let out = "";
  while (out.length < n) out += `${s} • `;
  return out;
}

const REDUCED = "(prefers-reduced-motion: reduce)";
const subscribeReduced = (cb: () => void) => {
  const mq = window.matchMedia(REDUCED);
  mq.addEventListener("change", cb);
  return () => mq.removeEventListener("change", cb);
};

const grooves = Array.from({ length: 13 }, (_, i) => 112 - i * 5); // r = 112 … 52

// The turntable deck (prototype `deckSec()`): spins when scrolled into view, the tone arm drops,
// and the track name runs around the record. ‹ › switch tracks, ❚❚ / ▶ stops and starts.
export function Turntable({ tracks }: { tracks: Track[] }) {
  const [index, setIndex] = useState(0);
  const [inView, setInView] = useState(false);
  const [paused, setPaused] = useState<boolean | null>(null); // null = follow scroll position
  const deck = useRef<HTMLDivElement>(null);
  // With reduced motion the record shows its playing state straight away (no scroll trigger).
  const reduced = useSyncExternalStore(
    subscribeReduced,
    () => window.matchMedia(REDUCED).matches,
    () => false,
  );

  useEffect(() => {
    const el = deck.current;
    if (!el || reduced) return;
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && setInView(true)),
      { threshold: 0.4 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [reduced]);

  if (!tracks.length) return null;
  const track = tracks[index % tracks.length];
  const on = paused === null ? inView || reduced : !paused;
  const href = track.youtubeUrl || track.soundcloudUrl || "/music";
  const runText = repeat(`${track.title} • ${track.artistName}`.toUpperCase(), 70);
  const slogan = repeat(`${t("s1")} ${t("s2")}`.toUpperCase(), 48);
  const step = (d: number) => setIndex((i) => (i + d + tracks.length) % tracks.length);

  return (
    <div className="dk2 rv">
      <div className={on ? "deck on" : "deck"} ref={deck}>
        <svg viewBox="0 0 400 300" role="img" aria-label="Turntable">
          <defs>
            <path id="vp1" d="M190,150 m-100,0 a100,100 0 1,1 200,0 a100,100 0 1,1 -200,0" />
            <path id="vp2" d="M190,150 m-80,0 a80,80 0 1,1 160,0 a80,80 0 1,1 -160,0" />
            <path id="vp3" d="M190,150 m-27,0 a27,27 0 1,1 54,0 a27,27 0 1,1 -54,0" />
          </defs>
          <rect x="6" y="6" width="388" height="288" fill="#0c0c0c" stroke="#2B2A27" />
          <circle cx="190" cy="150" r="128" fill="#141414" stroke="#2B2A27" />
          <g className="vin">
            <circle cx="190" cy="150" r="118" fill="#060606" />
            {grooves.map((r) => (
              <circle
                key={r}
                cx="190"
                cy="150"
                r={r}
                fill="none"
                stroke="#1d1d1d"
                strokeWidth="1"
              />
            ))}
            <circle cx="190" cy="150" r="42" fill="#FF5A1F" />
            <text className="vl3">
              <textPath href="#vp3" textLength="160" lengthAdjust="spacing">
                MORNING GROOVE · SIDE A ·
              </textPath>
            </text>
            <circle cx="190" cy="150" r="3.5" fill="#080808" />
            <text className="vt vt1">
              <textPath id="vt1" href="#vp1" textLength="612" lengthAdjust="spacing">
                {runText}
              </textPath>
            </text>
            <text className="vt vt2">
              <textPath id="vt2" href="#vp2" textLength="486" lengthAdjust="spacing">
                {slogan}
              </textPath>
            </text>
          </g>
          <g className="arm">
            <circle cx="340" cy="50" r="16" fill="#1a1a1a" stroke="#2B2A27" />
            <line x1="340" y1="50" x2="236" y2="104" stroke="#F5F5F2" strokeWidth="4" />
            <rect
              x="222"
              y="98"
              width="20"
              height="12"
              fill="#FF5A1F"
              transform="rotate(27 232 104)"
            />
          </g>
          <rect x="352" y="130" width="8" height="110" fill="#1a1a1a" stroke="#2B2A27" />
          <rect x="348" y="196" width="16" height="10" fill="#FF5A1F" />
          <circle cx="40" cy="256" r="12" fill="none" stroke="#8A867C" />
          <line x1="40" y1="256" x2="40" y2="247" stroke="#8A867C" />
        </svg>
      </div>
      <div>
        <div className="m ac">{t("nowsp")}</div>
        <h3 className="d dkt" style={{ fontSize: "clamp(40px,6vw,84px)", margin: "10px 0" }}>
          {track.title}
        </h3>
        <div className="m mu dka">
          {[track.artistName, track.genre, track.duration].filter(Boolean).join(" · ")}
        </div>
        <div className="qty dc" style={{ margin: "22px 0" }}>
          <button type="button" aria-label="Previous" onClick={() => step(-1)}>
            ‹
          </button>
          <button
            type="button"
            className="dtb"
            aria-label={t("spin")}
            onClick={() => setPaused(on)}
          >
            {paused ? "▶" : "❚❚"}
          </button>
          <button type="button" aria-label="Next" onClick={() => step(1)}>
            ›
          </button>
        </div>
        <div>
          <a className="m ul dkl" href={href} {...external(href)}>
            {`${t("watch")} ↗`}
          </a>
        </div>
      </div>
    </div>
  );
}
