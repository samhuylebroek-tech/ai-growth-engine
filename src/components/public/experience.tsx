import { useState } from "react";
import { Link } from "@tanstack/react-router";
import {
  ArrowRight,
  Check,
  ChevronRight,
  FileText,
  Mail,
  Megaphone,
  MessageSquare,
  Search,
  ShieldCheck,
  Users,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { LanguagePicker } from "@/components/app/language-picker";
import { Brand } from "@/components/app/brand";
import { NovaAvatar } from "@/components/app/nova-avatar";
import { LegalLinks } from "@/components/public/legal-links";
import { useI18n } from "@/lib/i18n";

function ProductPreview() {
  const { t } = useI18n();
  return (
    <div
      aria-label={t("site.journey.label")}
      className="relative mx-auto w-full max-w-lg rounded-3xl border border-border bg-card p-5 shadow-glow sm:p-7"
    >
      <div className="flex items-center gap-3 border-b border-border pb-5">
        <NovaAvatar decorative />
        <div className="min-w-0 flex-1">
          <p className="font-display text-lg font-semibold">Nova</p>
          <p className="text-xs text-muted-foreground">{t("site.kicker")}</p>
        </div>
        <span className="rounded-full bg-accent px-3 py-1 text-2xs font-medium text-accent-foreground">
          {t("site.step.1.t")}
        </span>
      </div>
      <div className="mt-5 rounded-2xl bg-surface p-5">
        <p className="section-label">{t("site.step.0.t")}</p>
        <p className="mt-2 font-display text-2xl font-medium">{t("site.journey.goal")}</p>
        <p className="mt-2 text-sm text-muted-foreground">{t("site.journey.business")}</p>
      </div>
      <div className="mt-5 space-y-3">
        {([0, 1, 2] as const).map((n) => (
          <div key={n} className="flex items-center gap-3 rounded-xl border border-border p-3">
            <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
              {n === 2 ? <ShieldCheck className="size-4" /> : <Check className="size-4" />}
            </span>
            <div className="min-w-0">
              <p className="text-sm font-medium">{t(`site.step.${n}.t`)}</p>
              <p className="mt-0.5 line-clamp-1 text-xs text-muted-foreground">
                {t(`site.step.${n}.out`)}
              </p>
            </div>
          </div>
        ))}
      </div>
      <p className="mt-5 border-t border-border pt-4 text-2xs leading-relaxed text-muted-foreground">
        {t("site.journey.label")}
      </p>
    </div>
  );
}

export function PublicExperience() {
  const { t } = useI18n();
  const [step, setStep] = useState<0 | 1 | 2 | 3 | 4>(0);
  const steps = [0, 1, 2, 3, 4] as const;
  const start = (
    <Button size="lg" className="h-auto min-h-12 whitespace-normal" asChild>
      <Link to="/auth" search={{ redirect: undefined, mode: "signup" }}>
        {t("site.cta")}
        <ArrowRight />
      </Link>
    </Button>
  );
  return (
    <div className="min-h-screen bg-background text-foreground">
      <a
        href="#main-content"
        className="sr-only z-50 focus:not-sr-only focus:fixed focus:bg-card focus:p-3"
      >
        {t("shell.skip")}
      </a>
      <nav
        aria-label={t("pages.sh.mainNav")}
        className="mx-auto flex min-h-20 max-w-7xl items-center justify-between gap-2 px-5 md:px-10"
      >
        <Link to="/" aria-label="Upnova">
          <Brand nameClassName="hidden min-[430px]:block" />
        </Link>
        <div className="hidden items-center gap-5 text-sm lg:flex">
          <a href="#team" className="py-3 hover:text-primary">
            {t("site.nav.work")}
          </a>
          <a href="#campaign" className="py-3 hover:text-primary">
            {t("site.nav.journey")}
          </a>
          <Link to="/sectors" className="py-3 hover:text-primary">
            {t("sectors.nav")}
          </Link>
          <Link to="/pricing" className="py-3 hover:text-primary">
            {t("pages.pub.plans")}
          </Link>
        </div>
        <div className="flex shrink-0 items-center gap-1 sm:gap-3">
          <LanguagePicker />
          <Button variant="outline" size="sm" asChild>
            <Link to="/auth" search={{ redirect: undefined }}>
              {t("pages.pub.signIn")}
            </Link>
          </Button>
        </div>
      </nav>
      <main id="main-content" tabIndex={-1}>
        <header className="border-y border-border bg-surface">
          <div className="mx-auto grid max-w-7xl items-center gap-12 px-5 py-14 md:px-10 md:py-20 lg:grid-cols-[minmax(0,1.05fr)_minmax(380px,0.95fr)] lg:py-24">
            <div>
              <p className="section-label flex items-center gap-2 text-primary">
                <span className="size-2 rounded-full bg-success" aria-hidden="true" />
                {t("site.kicker")}
              </p>
              <h1 className="mt-5 max-w-3xl text-4xl font-medium leading-[1.08] sm:text-5xl xl:text-6xl">
                {t("site.promise")}
              </h1>
              <p className="mt-6 max-w-xl text-base leading-relaxed text-muted-foreground sm:text-lg">
                {t("site.intro")}
              </p>
              <div className="mt-8 flex flex-wrap items-center gap-3">
                {start}
                <Button
                  variant="outline"
                  size="lg"
                  className="h-auto min-h-12 whitespace-normal"
                  asChild
                >
                  <a href="#campaign">
                    {t("site.see")}
                    <ChevronRight />
                  </a>
                </Button>
              </div>
              <p className="mt-5 text-sm text-muted-foreground">{t("pages.pub.trial")}</p>
            </div>
            <ProductPreview />
          </div>
        </header>
        <section id="activities" className="border-b border-border">
          <div className="mx-auto max-w-7xl px-5 py-14 md:px-10 md:py-20">
            <p className="section-label">Upnova</p>
            <h2 className="mt-3 max-w-3xl text-3xl font-medium sm:text-4xl">
              {t("site.channels.title")}
            </h2>
            <p className="mt-4 max-w-2xl text-base leading-relaxed text-muted-foreground">
              {t("site.channels.intro")}
            </p>
            <div className="mt-10 grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
              {[
                { key: "ads", icon: Megaphone },
                { key: "content", icon: FileText },
                { key: "email", icon: Mail },
                { key: "sales", icon: Users },
              ].map(({ key, icon: Icon }) => (
                <article key={key} className="min-w-0 rounded-2xl border border-border bg-card p-5">
                  <span className="mb-5 flex size-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
                    <Icon className="size-5" />
                  </span>
                  <h3 className="text-lg font-semibold">{t(`site.${key}.t` as "site.ads.t")}</h3>
                  <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                    {t(`site.${key}.d` as "site.ads.d")}
                  </p>
                </article>
              ))}
            </div>
          </div>
        </section>
        <section id="campaign" className="scroll-mt-6 bg-surface">
          <div className="mx-auto max-w-7xl px-5 py-14 md:px-10 md:py-20">
            <h2 className="max-w-3xl text-3xl font-medium sm:text-4xl">
              {t("site.journey.title")}
            </h2>
            <p className="mt-3 text-sm text-muted-foreground">{t("site.journey.label")}</p>
            <div className="mt-8 border-b border-border pb-5">
              <p className="text-sm text-muted-foreground">{t("site.journey.business")}</p>
              <p className="mt-1 text-xl font-semibold">{t("site.journey.goal")}</p>
            </div>
            <div
              role="tablist"
              aria-label={t("site.nav.journey")}
              className="mt-5 flex flex-wrap gap-2"
            >
              {steps.map((n) => (
                <Button
                  key={n}
                  role="tab"
                  id={`campaign-step-${n}`}
                  aria-controls="campaign-stage"
                  aria-selected={step === n}
                  tabIndex={step === n ? 0 : -1}
                  variant={step === n ? "default" : "ghost"}
                  className="h-auto min-h-11 whitespace-normal"
                  onClick={() => setStep(n)}
                  onKeyDown={(e) => {
                    if (!["ArrowRight", "ArrowLeft", "Home", "End"].includes(e.key)) return;
                    e.preventDefault();
                    const next =
                      e.key === "Home"
                        ? 0
                        : e.key === "End"
                          ? 4
                          : (n + (e.key === "ArrowRight" ? 1 : 4)) % 5;
                    const selected = steps[next];
                    if (selected === undefined) return;
                    setStep(selected);
                    document.getElementById(`campaign-step-${selected}`)?.focus();
                  }}
                >
                  {n + 1}. {t(`site.step.${n}.t`)}
                </Button>
              ))}
            </div>
            <div
              id="campaign-stage"
              role="tabpanel"
              tabIndex={0}
              aria-labelledby={`campaign-step-${step}`}
              className="mt-7 min-h-64 max-w-3xl pb-4 sm:min-h-52"
            >
              <h3 className="text-xl font-semibold">{t(`site.step.${step}.t`)}</h3>
              <p className="mt-4 text-base leading-relaxed text-muted-foreground">
                {t(`site.step.${step}.d`)}
              </p>
              <p className="mt-5 flex items-start gap-3 text-sm leading-relaxed">
                <Check className="mt-0.5 size-5 shrink-0 text-primary" />
                {t(`site.step.${step}.out`)}
              </p>
            </div>
          </div>
        </section>
        <section id="team" className="mx-auto max-w-7xl scroll-mt-6 px-5 py-14 md:px-10 md:py-20">
          <div className="grid items-center gap-8 lg:grid-cols-[auto_minmax(0,1fr)]">
            <NovaAvatar size="lg" className="sm:size-24" />
            <div>
              <p className="section-label text-primary">{t("ux.brand.sub")}</p>
              <h2 className="mt-3 max-w-3xl text-3xl font-medium sm:text-4xl">
                {t("site.team.title")}
              </h2>
              <p className="mt-4 max-w-3xl text-base leading-relaxed text-muted-foreground">
                {t("site.team.intro")}
              </p>
            </div>
          </div>
          <div className="mt-10 grid gap-7 md:grid-cols-3">
            {[
              { key: "marketing", icon: Megaphone },
              { key: "sales", icon: MessageSquare },
              { key: "analysis", icon: Search },
            ].map(({ key, icon: Icon }) => (
              <div key={key} className="border-t border-border pt-5">
                <Icon className="mb-3 size-5 text-primary" />
                <h3 className="font-semibold">{t(`site.team.${key}` as "site.team.marketing")}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                  {t(`site.team.${key}.d` as "site.team.marketing.d")}
                </p>
              </div>
            ))}
          </div>
        </section>
        <section className="border-y border-border bg-accent/40">
          <div className="mx-auto max-w-7xl px-5 py-12 md:px-10">
            <ShieldCheck className="mb-4 size-7 text-primary" />
            <h2 className="text-2xl font-semibold">{t("site.control.title")}</h2>
            <p className="mt-4 max-w-3xl text-base leading-relaxed text-muted-foreground">
              {t("site.control.d")}
            </p>
          </div>
        </section>
        <section className="mx-auto max-w-7xl px-5 py-14 md:px-10 md:py-20">
          <h2 className="max-w-3xl text-3xl font-medium sm:text-4xl">{t("site.use.title")}</h2>
          <div className="mt-10 grid gap-8 md:grid-cols-3">
            {["service", "shop", "team"].map((key) => (
              <div key={key}>
                <h3 className="text-lg font-semibold">
                  {t(`site.use.${key}.t` as "site.use.service.t")}
                </h3>
                <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                  {t(`site.use.${key}.d` as "site.use.service.d")}
                </p>
              </div>
            ))}
          </div>
        </section>
        <section className="border-y border-border bg-surface">
          <div className="mx-auto max-w-7xl px-5 py-14 md:px-10">
            <h2 className="text-3xl font-medium">{t("site.pricing.title")}</h2>
            <p className="mt-4 max-w-3xl text-base leading-relaxed text-muted-foreground">
              {t("site.pricing.d")}
            </p>
            <Button variant="outline" className="mt-6 h-auto min-h-11 whitespace-normal" asChild>
              <Link to="/pricing">
                {t("site.pricing.link")}
                <ArrowRight />
              </Link>
            </Button>
          </div>
        </section>
        <section id="questions" className="mx-auto max-w-7xl px-5 py-14 md:px-10 md:py-20">
          <h2 className="text-3xl font-medium sm:text-4xl">{t("site.faq.title")}</h2>
          <div className="mt-7 max-w-3xl">
            {steps.map((n) => (
              <details key={n} className="border-b border-border py-5">
                <summary className="min-h-6 cursor-pointer pr-3 text-base font-medium">
                  {t(`site.faq.${n}.q`)}
                </summary>
                <p className="mt-4 text-sm leading-relaxed text-muted-foreground">
                  {t(`site.faq.${n}.a`)}
                </p>
              </details>
            ))}
          </div>
        </section>
        <section className="border-t border-border bg-surface">
          <div className="mx-auto max-w-7xl px-5 py-14 md:px-10 md:py-20">
            <p className="section-label text-primary">Nova · Upnova</p>
            <h2 className="mt-3 text-3xl font-medium sm:text-4xl">{t("site.close.title")}</h2>
            <p className="mb-7 mt-4 text-base text-muted-foreground">{t("site.close.d")}</p>
            {start}
          </div>
        </section>
      </main>
      <footer className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 border-t border-border px-5 py-7 text-sm text-muted-foreground md:px-10">
        <span>© 2026 Upnova</span>
        <div className="flex gap-5">
          <Link className="py-2" to="/sectors">
            {t("sectors.nav")}
          </Link>
          <Link className="py-2" to="/pricing">
            {t("pages.pub.plans")}
          </Link>
          <a className="py-2" href="#questions">
            {t("site.nav.faq")}
          </a>
          <LegalLinks />
        </div>
      </footer>
    </div>
  );
}
