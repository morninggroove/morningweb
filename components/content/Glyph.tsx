// Small animated drawings on the "Our world" rows (prototype `glyph()`).
export function Glyph({ kind }: { kind: "m1" | "m2" | "m3" | "m4" }) {
  const [cls, count] = { m1: ["eq", 7], m2: ["cc", 2], m3: ["ar3", 3], m4: ["rg", 3] }[kind] as [
    string,
    number,
  ];
  return (
    <div className={`gl ${cls}`} aria-hidden="true">
      {Array.from({ length: count }, (_, i) => (
        <i key={i} />
      ))}
    </div>
  );
}
