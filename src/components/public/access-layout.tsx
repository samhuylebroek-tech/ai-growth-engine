import type { ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import { ShieldCheck } from "lucide-react";
import { Brand } from "@/components/app/brand";
import { LanguagePicker } from "@/components/app/language-picker";
import { NovaAvatar } from "@/components/app/nova-avatar";
import { LegalLinks } from "@/components/public/legal-links";
import { useI18n } from "@/lib/i18n";

/** Shared, calm access experience for sign-in, registration and password recovery. */
export function AccessLayout({ children }: { children: ReactNode }) {
  const { t } = useI18n();
  return (
    <div className="min-h-dvh bg-background lg:grid lg:grid-cols-[minmax(0,1.05fr)_minmax(480px,0.95fr)]">
      <aside className="hidden min-h-dvh flex-col justify-between bg-sidebar p-10 text-sidebar-foreground lg:flex xl:p-14">
        <Link to="/" aria-label="AI Growth Engine" className="self-start">
          <Brand
            subtitle={t("ux.brand.sub")}
            markClassName="bg-sidebar-primary text-sidebar-primary-foreground"
            subtitleClassName="text-sidebar-muted"
          />
        </Link>
        <div className="max-w-xl py-12">
          <NovaAvatar size="lg" />
          <p className="section-label mt-8 text-sidebar-primary">{t("site.kicker")}</p>
          <p className="mt-4 font-display text-4xl font-medium leading-tight xl:text-5xl">
            {t("site.promise")}
          </p>
          <p className="mt-5 max-w-lg text-base leading-relaxed text-sidebar-muted">
            {t("site.intro")}
          </p>
          <div className="mt-10 rounded-2xl border border-sidebar-border bg-sidebar-accent p-5">
            <p className="flex items-center gap-2 font-medium">
              <ShieldCheck className="size-5 text-sidebar-primary" />
              {t("site.control.title")}
            </p>
            <p className="mt-3 text-sm leading-relaxed text-sidebar-muted">{t("site.control.d")}</p>
          </div>
        </div>
        <p className="text-xs text-sidebar-muted">© 2026 AI Growth Engine</p>
      </aside>
      <main id="main-content" tabIndex={-1} className="flex min-h-dvh flex-col px-5 py-5 sm:px-8">
        <a
          href="#main-content"
          className="sr-only z-50 focus:not-sr-only focus:fixed focus:bg-card focus:p-3"
        >
          {t("shell.skip")}
        </a>
        <div className="flex items-center justify-between gap-3 lg:justify-end">
          <Link to="/" aria-label="AI Growth Engine" className="lg:hidden">
            <Brand />
          </Link>
          <LanguagePicker />
        </div>
        <div className="flex flex-1 items-center justify-center py-10 sm:py-14">
          <div className="w-full max-w-md">{children}</div>
        </div>
        <LegalLinks className="justify-center pb-2 text-xs" />
      </main>
    </div>
  );
}
