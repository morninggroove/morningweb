import type { ReactNode } from "react";

// Standard inner-page opening (prototype `pageHead()`): big display title, then content.
export function PageShell({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <section>
      <div className="w">
        <div className="sh">
          <h1 className="d">{title}</h1>
        </div>
        {children}
      </div>
    </section>
  );
}

// Shown on pages whose content is rebuilt in a later phase. Removed before go-live.
export function Pending({ phase }: { phase: number }) {
  return <div className="note m">Being rebuilt. Content arrives in phase {phase}.</div>;
}
