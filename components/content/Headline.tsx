import { Fragment } from "react";

// Prototype `hl()`: every other word is drawn as an outline.
export function Headline({ text }: { text: string }) {
  return (
    <>
      {text.split(" ").map((word, i) => (
        <Fragment key={i}>
          {i ? " " : null}
          <span className={i % 2 ? "ol" : undefined}>{word}</span>
        </Fragment>
      ))}
    </>
  );
}
