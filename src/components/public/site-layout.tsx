import { useState, type ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import { ArrowRight, Menu, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Brand } from "@/components/app/brand";
import { LanguagePicker } from "@/components/app/language-picker";
import { LegalLinks } from "@/components/public/legal-links";
import { useI18n } from "@/lib/i18n";
import { cn } from "@/lib/utils";

const NAV = [
  { to: "/features", key: "web.nav.features" },
  { to: "/how-it-works", key: "web.nav.how" },
  { to: "/cases", key: "web.nav.cases" },
  { to: "/pricing", key: "web.nav.pricing" },
  { to: "/security", key: "web.nav.security" },
] as const;

/** Sign-up button used across the public website. */
export function TrialButton({ className, label }: { className?: string; label?: string }) {
  const { t } = useI18n();
  return (
    <Button size="lg" className={cn("h-auto min-h-12 whitespace-normal", className)} asChild>
      <Link to="/auth" search={{ redirect: undefined, mode: "signup" }}>
        {label ?? t("web.cta.trial")}
        <ArrowRight />
      </Link>
    </Button>
  );
}

/** Shared frame of every public page: one header with the page tabs, one footer. */
export function SiteLayout({ children }: { children: ReactNode }) {
  const { t } = useI18n();
  const [open, setOpen] = useState(false);
  return (
    <div className="site min-h-dvh bg-background text-foreground">
      <a
        href="#main-content"
        className="sr-only z-50 focus:not-sr-only focus:fixed focus:bg-card focus:p-3"
      >
        {t("shell.skip")}
      </a>
      <header className="sticky top-0 z-40 border-b border-border bg-background/90 backdrop-blur-md">
        <div className="mx-auto max-w-(--layout-width)">
          <div className="page-container flex min-h-[4.5rem] items-center justify-between gap-3">
            <Link to="/" aria-label="Upnova" onClick={() => setOpen(false)}>
              <Brand />
            </Link>
            <nav aria-label={t("pages.sh.mainNav")} className="hidden items-center gap-1 lg:flex">
              {NAV.map((item) => (
                <Link
                  key={item.to}
                  to={item.to}
                  className="rounded-lg px-3.5 py-2 text-base font-semibold text-foreground transition-colors hover:bg-accent hover:text-accent-foreground"
                  activeProps={{
                    className: "bg-secondary",
                  }}
                >
                  {t(item.key)}
                </Link>
              ))}
            </nav>
            <div className="flex shrink-0 items-center gap-2">
              <LanguagePicker className="hidden sm:block" />
              <Button variant="ghost" size="sm" className="hidden sm:inline-flex" asChild>
                <Link to="/auth" search={{ redirect: undefined }}>
                  {t("pages.pub.signIn")}
                </Link>
              </Button>
              <Button size="sm" className="hidden min-[400px]:inline-flex" asChild>
                <Link to="/auth" search={{ redirect: undefined, mode: "signup" }}>
                  {t("web.nav.try")}
                </Link>
              </Button>
              <Button
                variant="outline"
                size="icon"
                className="lg:hidden"
                aria-expanded={open}
                aria-controls="site-menu"
                aria-label={open ? t("web.nav.close") : t("web.nav.menu")}
                onClick={() => setOpen((v) => !v)}
              >
                {open ? <X /> : <Menu />}
              </Button>
            </div>
          </div>
          {open && (
            <nav
              id="site-menu"
              aria-label={t("pages.sh.mainNav")}
              className="page-container border-t border-border/70 pb-5 pt-3 lg:hidden"
            >
              <ul className="grid gap-1">
                {NAV.map((item) => (
                  <li key={item.to}>
                    <Link
                      to={item.to}
                      onClick={() => setOpen(false)}
                      className="flex min-h-12 items-center rounded-xl px-3 text-base font-medium hover:bg-accent"
                      activeProps={{ className: "bg-accent text-accent-foreground" }}
                    >
                      {t(item.key)}
                    </Link>
                  </li>
                ))}
                <li>
                  <Link
                    to="/sectors"
                    onClick={() => setOpen(false)}
                    className="flex min-h-12 items-center rounded-xl px-3 text-base font-medium hover:bg-accent"
                    activeProps={{ className: "bg-accent text-accent-foreground" }}
                  >
                    {t("web.nav.sectors")}
                  </Link>
                </li>
              </ul>
              <div className="mt-4 flex flex-wrap items-center gap-3 border-t border-border/70 pt-4">
                <LanguagePicker />
                <Button variant="outline" asChild>
                  <Link to="/auth" search={{ redirect: undefined }} onClick={() => setOpen(false)}>
                    {t("pages.pub.signIn")}
                  </Link>
                </Button>
                <Button asChild>
                  <Link
                    to="/auth"
                    search={{ redirect: undefined, mode: "signup" }}
                    onClick={() => setOpen(false)}
                  >
                    {t("web.nav.try")}
                  </Link>
                </Button>
              </div>
            </nav>
          )}
        </div>
      </header>
      <main id="main-content" tabIndex={-1} className="outline-hidden">
        {children}
      </main>
      <footer className="border-t border-border bg-surface">
        <div className="page-container grid gap-10 py-12 sm:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1fr]">
          <div>
            <Brand />
            <p className="mt-4 max-w-xs text-sm leading-relaxed text-muted-foreground">
              {t("web.foot.tag")}
            </p>
            <LanguagePicker className="mt-5" />
          </div>
          <FooterColumn title={t("web.foot.product")}>
            {NAV.slice(0, 2).map((item) => (
              <FooterLink key={item.to} to={item.to}>
                {t(item.key)}
              </FooterLink>
            ))}
            <FooterLink to="/pricing">{t("web.nav.pricing")}</FooterLink>
            <FooterLink to="/sectors">{t("web.nav.sectors")}</FooterLink>
          </FooterColumn>
          <FooterColumn title={t("web.foot.more")}>
            <FooterLink to="/cases">{t("web.nav.cases")}</FooterLink>
            <FooterLink to="/security">{t("web.nav.security")}</FooterLink>
            <Link
              className="py-1.5 hover:text-foreground"
              to="/auth"
              search={{ redirect: undefined }}
            >
              {t("web.foot.signin")}
            </Link>
          </FooterColumn>
          <div>
            <p className="section-label">{t("web.foot.legal")}</p>
            <LegalLinks className="mt-3 flex-col gap-y-0 text-sm text-muted-foreground" />
          </div>
        </div>
        <div className="page-container border-t border-border py-5 text-xs text-muted-foreground">
          © 2026 Upnova
        </div>
      </footer>
    </div>
  );
}

function FooterColumn({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div>
      <p className="section-label">{title}</p>
      <div className="mt-3 flex flex-col text-sm text-muted-foreground">{children}</div>
    </div>
  );
}

function FooterLink({
  to,
  children,
}: {
  to: "/features" | "/how-it-works" | "/cases" | "/pricing" | "/security" | "/sectors";
  children: ReactNode;
}) {
  return (
    <Link className="py-1.5 hover:text-foreground" to={to}>
      {children}
    </Link>
  );
}

/** Opening block of a public page: label, one heading, a short lead. */
export function PageIntro({
  label,
  title,
  lead,
  children,
}: {
  label: string;
  title: string;
  lead: string;
  children?: ReactNode;
}) {
  return (
    <header className="site-wash border-b border-border">
      <div className="page-container pb-14 pt-14 md:pb-20 md:pt-24">
        <p className="section-label text-primary-glow">{label}</p>
        <h1 className="mt-5 max-w-4xl text-4xl sm:text-6xl lg:text-7xl">{title}</h1>
        <p className="mt-7 max-w-3xl text-lg leading-relaxed text-muted-foreground sm:text-2xl sm:leading-relaxed">
          {lead}
        </p>
        {children}
      </div>
    </header>
  );
}

/** Closing invitation shared by the public pages. */
export function ClosingCta() {
  const { t } = useI18n();
  return (
    <section className="page-container section-space">
      <div className="rounded-3xl bg-foreground px-6 py-14 text-center text-background sm:px-12 sm:py-20">
        <div>
          <h2 className="mx-auto max-w-2xl text-3xl sm:text-5xl">{t("web.home.close.title")}</h2>
          <p className="mx-auto mt-5 max-w-xl text-lg leading-relaxed text-background/80">
            {t("web.home.close.d")}
          </p>
          <div className="mt-9 flex justify-center">
            <TrialButton className="bg-background text-foreground hover:bg-background/90" />
          </div>
          <p className="mt-5 text-sm text-background/70">{t("web.cta.note")}</p>
        </div>
      </div>
    </section>
  );
}

/** Questions and answers as native disclosures: readable without scripts and by search engines. */
export function Faq({ title, items }: { title: string; items: { q: string; a: string }[] }) {
  return (
    <section className="page-container section-space">
      <div className="grid gap-8 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)]">
        <h2 className="text-3xl sm:text-4xl">{title}</h2>
        <div>
          {items.map((item) => (
            <details key={item.q} className="group border-b border-border py-5 first:border-t">
              <summary className="flex cursor-pointer list-none items-start justify-between gap-4 text-lg font-medium [&::-webkit-details-marker]:hidden">
                {item.q}
                <span
                  aria-hidden
                  className="mt-1 flex size-6 shrink-0 items-center justify-center rounded-full border border-border text-foreground transition-transform group-open:rotate-45"
                >
                  +
                </span>
              </summary>
              <p className="mt-3 max-w-2xl text-base leading-relaxed text-muted-foreground">
                {item.a}
              </p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
