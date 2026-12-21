import { supportMailto } from "@/lib/legal";
import { Link } from "@tanstack/react-router";
import { useI18n } from "@/lib/i18n";
import { cn } from "@/lib/utils";

export function LegalLinks({ className }: { className?: string }) {
  const { t } = useI18n();
  const mailto = supportMailto();
  return (
    <nav
      aria-label={t("legal.nav.privacy")}
      className={cn("flex flex-wrap gap-x-5 gap-y-2", className)}
    >
      <Link className="py-2" to="/privacy">
        {t("legal.nav.privacy")}
      </Link>
      <Link className="py-2" to="/cookies">
        {t("legal.nav.cookies")}
      </Link>
      <Link className="py-2" to="/terms">
        {t("legal.nav.terms")}
      </Link>
      {mailto && (
        <a className="py-2" href={mailto}>
          {t("legal.nav.contact")}
        </a>
      )}
    </nav>
  );
}
