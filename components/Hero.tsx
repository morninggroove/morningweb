import { t } from "@/content/copy";
import { Chars } from "./Chars";
import { Ring } from "./Ring";

// Homepage hero: rising sun, rotating ring, spinning square and half-circle, per-letter headline.
export function Hero() {
  const slogan = `${t("s1")} • ${t("s2")} • `;
  return (
    <div className="hero2">
      <div className="sq" />
      <div className="half" />
      <Ring id="ra" text={slogan + slogan} />
      <div className="sun2" />
      <div className="vl" />
      <div className="w hin">
        <div className="m">
          <span className="dot" />
          {`Morning Groove · ${t("tag")}`}
        </div>
        <h1 className="d hl2" aria-label={`${t("s1")} ${t("s2")}`}>
          <span className="l1" data-px="-.05" aria-hidden="true">
            <Chars text={t("s1")} />
          </span>
          <span className="l2" data-px=".1" aria-hidden="true">
            <Chars text={t("s2")} />
          </span>
        </h1>
        <p>{t("hero")}</p>
      </div>
      <div className="scr m">
        <span>{t("scroll")}</span>
        <i />
      </div>
    </div>
  );
}
