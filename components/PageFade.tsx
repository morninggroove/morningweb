"use client";

import { useEffect, useState, type ReactNode } from "react";

let firstPage = true;

// Fades each newly opened page in, like the prototype's route change (#app.fo). The first page of
// a visit shows at once: nothing to fade from, and it keeps the first paint fast.
export function PageFade({ children }: { children: ReactNode }) {
  const [fade] = useState(() => !firstPage);
  useEffect(() => {
    firstPage = false;
  }, []);
  return <div className={fade ? "page-in" : undefined}>{children}</div>;
}
