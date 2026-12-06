import Link from "next/link";
import { t } from "@/content/copy";
import { getSettings } from "@/lib/content";
import { NAV } from "@/lib/nav";
import { SocialLink } from "./SocialLink";

export const LEGAL_LINKS = [
  ["/privacy", "Privacy"],
  ["/terms", "Terms"],
  ["/shipping-returns", "Shipping & returns"],
] as const;

export async function Footer() {
  const settings = await getSettings();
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
            <SocialLink name="Instagram" url={settings.instagram} />
            <SocialLink name="YouTube" url={settings.youtube} />
            {settings.email ? <a href={`mailto:${settings.email}`}>{settings.email}</a> : null}
            <Link href="/partners">{t("partn")}</Link>
            {LEGAL_LINKS.map(([href, label]) => (
              <Link key={href} href={href}>
                {label}
              </Link>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
}
