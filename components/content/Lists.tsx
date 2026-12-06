"use client";

import { useState, type ReactNode } from "react";
import { t } from "@/content/copy";
import type { Article, Artist, EventItem, Track } from "@/lib/content";
import { Poster } from "./Poster";
import { ArtistRow, JournalCard, MusicCard } from "./Tiles";
import { Turntable } from "./Turntable";

type Option = readonly [value: string, label: string];

// Prototype `chips()`: one active filter at a time.
function Chips({
  options,
  value,
  onChange,
}: {
  options: readonly Option[];
  value: string;
  onChange: (v: string) => void;
}) {
  return (
    <div className="chips">
      {options.map(([v, label]) => (
        <button
          key={v}
          type="button"
          className={value === v ? "chip on" : "chip"}
          aria-pressed={value === v}
          onClick={() => onChange(v)}
        >
          {label}
        </button>
      ))}
    </div>
  );
}

// Prototype `search()`.
function Search({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  return (
    <div className="chips">
      <input
        type="search"
        placeholder={t("search")}
        aria-label={t("search")}
        value={value}
        onChange={(e) => onChange(e.target.value)}
      />
    </div>
  );
}

const matches = (q: string, ...fields: string[]) =>
  fields.join(" ").toLowerCase().includes(q.trim().toLowerCase());

const orNone = (items: ReactNode[]) => (items.length ? items : <p className="m">{t("none")}</p>);

export function EventsList({ events }: { events: EventItem[] }) {
  const [phase, setPhase] = useState("all");
  const shown = events.filter((e) => phase === "all" || e.phase === phase);
  return (
    <>
      <Chips
        options={[
          ["all", t("all")],
          ["upcoming", t("up")],
          ["past", t("past")],
        ]}
        value={phase}
        onChange={setPhase}
      />
      <div className="eg">
        {orNone(shown.map((e) => <Poster key={e.slug} event={e} size="sm3" />))}
      </div>
    </>
  );
}

export function MusicList({ tracks }: { tracks: Track[] }) {
  const [kind, setKind] = useState("all");
  const [q, setQ] = useState("");
  const shown = tracks.filter(
    (m) => (kind === "all" || m.kind === kind) && matches(q, m.title, m.artistName, m.genre),
  );
  return (
    <>
      <Turntable tracks={tracks} />
      <Chips
        options={[
          ["all", t("all")],
          ["session", "Sessions"],
          ["set", "DJ Sets"],
          ["live", "Live"],
          ["guest", "Guest"],
        ]}
        value={kind}
        onChange={setKind}
      />
      <Search value={q} onChange={setQ} />
      <div className="mg">{orNone(shown.map((m) => <MusicCard key={m.slug} track={m} />))}</div>
    </>
  );
}

export function ArtistsList({ artists }: { artists: Artist[] }) {
  const [q, setQ] = useState("");
  return (
    <>
      <Search value={q} onChange={setQ} />
      {artists
        .filter((a) => matches(q, a.name, a.genres))
        .map((a) => (
          <ArtistRow key={a.slug} artist={a} />
        ))}
    </>
  );
}

export function JournalList({ articles }: { articles: Article[] }) {
  const [cat, setCat] = useState("all");
  const shown = articles.filter((a) => cat === "all" || a.category === cat);
  return (
    <>
      <Chips
        options={[
          ["all", t("all")],
          ["interview", "Interviews"],
          ["culture", "Culture"],
          ["photography", "Photo"],
          ["locations", "Locations"],
          ["report", "Reports"],
        ]}
        value={cat}
        onChange={setCat}
      />
      <div className="jg">
        {orNone(shown.map((a, i) => <JournalCard key={a.slug} article={a} big={i === 0} />))}
      </div>
    </>
  );
}
