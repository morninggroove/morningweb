import { t, type CopyKey } from "@/content/copy";
import type { Settings } from "@/lib/content";
import { safeUrl } from "@/lib/site";

function FollowTile({
  name,
  url,
  title,
  text,
}: {
  name: string;
  url: string;
  title: CopyKey;
  text: CopyKey;
}) {
  const inner = (
    <>
      <span className="m">{name}</span>
      <h3 className="d">{t(title)}</h3>
      <p>{t(text)}</p>
      <span className="m ac">{url ? "↗" : t("soon")}</span>
    </>
  );
  return url ? (
    <a className="ft" href={url} target="_blank" rel="noopener">
      {inner}
    </a>
  ) : (
    <div className="ft off">{inner}</div>
  );
}

// YouTube / Instagram band (prototype `followBand()`).
export function FollowBand({ settings }: { settings: Settings }) {
  return (
    <section style={{ paddingTop: 0 }}>
      <div className="w rv">
        <div className="ftg">
          <FollowTile name="YouTube" url={safeUrl(settings.youtube)} title="yt_h" text="yt_d" />
          <FollowTile name="Instagram" url={safeUrl(settings.instagram)} title="ig_h" text="ig_d" />
        </div>
      </div>
    </section>
  );
}
