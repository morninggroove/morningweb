import { t } from "@/content/copy";
import { safeUrl } from "@/lib/site";

// Prototype `soc()`: a real link when the URL is set, otherwise a dashed "link to be added" label.
export function SocialLink({ name, url }: { name: string; url: string }) {
  const href = safeUrl(url);
  if (href) {
    return (
      <a href={href} target="_blank" rel="noopener">
        {`${name} ↗`}
      </a>
    );
  }
  return (
    <span className="phl" title={t("soon")}>
      {`${name} · ${t("soon")}`}
    </span>
  );
}
