import { Fragment, type CSSProperties } from "react";

// Splits a line into per-letter spans for the staggered hero entrance (prototype `chars()`).
export function Chars({ text }: { text: string }) {
  return (
    <>
      {text.split("").map((c, i) =>
        c === " " ? (
          <Fragment key={i}> </Fragment>
        ) : (
          <span key={i} className="ch" style={{ "--i": i } as CSSProperties}>
            {c}
          </span>
        ),
      )}
    </>
  );
}
