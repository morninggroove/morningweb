import Link from "next/link";
import { t } from "@/content/copy";

export function BackLink({ href }: { href: string }) {
  return (
    <p className="m">
      <Link href={href}>{t("back")}</Link>
    </p>
  );
}
