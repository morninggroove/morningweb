import Link from "next/link";
import { t } from "@/content/copy";
import { NAV } from "@/lib/nav";
import { SITE } from "@/lib/site";
import { SocialLink } from "./SocialLink";

export function Footer() {
  return (
    <footer>
      <div className="w">
        <div className="wm d" aria-hidden="true">
          Morning Groove
        </div>
        <div className="fl m">
          <div>
            {NAV.map((item) => (
              <Link key={item.key} href={item.href}>
                {t(item.key)}
              </Link>
            ))}
            <Link href="/admin">{t("adm")}</Link>
          </div>
          <span className="mu">© 2026 Morning Groove · Georgia</span>
        </div>
        <div className="fl m">
          <div>
            <SocialLink name="Instagram" url={SITE.instagram} />
            <SocialLink name="YouTube" url={SITE.youtube} />
            <a href={`mailto:${SITE.email}`}>{SITE.email}</a>
            <Link href="/partners">{t("partn")}</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
