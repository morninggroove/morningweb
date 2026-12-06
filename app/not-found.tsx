import Link from "next/link";
import { PageShell } from "@/components/PageShell";
import { t } from "@/content/copy";

export default function NotFound() {
  return (
    <PageShell title="404">
      <p className="m">{t("none")}</p>
      <Link className="btn" href="/">
        {t("back")}
      </Link>
    </PageShell>
  );
}
