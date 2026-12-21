import { Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { ArrowRight, Check, PlayCircle, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { NovaAvatar } from "@/components/app/nova-avatar";
import { ProductTour } from "@/components/public/product-tour";
import { ClosingCta, Faq, SiteLayout, TrialButton } from "@/components/public/site-layout";
import { FEATURE_GROUPS, SECTORS, STEPS } from "@/components/public/site-data";
import { useI18n } from "@/lib/i18n";
import { publicPlansQuery } from "@/lib/public-plans";

/** A labelled illustration of the Today page; it shows work waiting for approval, never results. */
function HeroPreview() {
  const { t } = useI18n();
  return (
    <div className="relative mx-auto w-full max-w-md lg:max-w-none">
      <div
        aria-hidden="true"
        className="float-slow absolute -right-3 -top-5 hidden rounded-2xl bg-mint px-4 py-2.5 text-sm font-semibold text-mint-foreground shadow-floating sm:block"
      >
        <Check className="mr-1.5 inline size-4" />
        {t("web.tour.s.approved")}
      </div>
      <div className="rounded-3xl border border-border bg-card p-5 shadow-floating sm:p-7">
        <div className="flex items-center gap-3">
          <NovaAvatar decorative />
          <div className="min-w-0">
            <p className="text-xs text-muted-foreground">{t("web.hero.biz")}</p>
            <p className="font-display text-lg font-semibold leading-snug">{t("web.hero.greet")}</p>
          </div>
        </div>
        <div className="mt-5 rounded-2xl bg-sun p-5 text-sun-foreground">
          <p className="text-xs font-semibold uppercase tracking-widest">{t("web.hero.next")}</p>
          <p className="mt-2 font-display text-xl font-semibold leading-snug text-foreground">
            {t("web.hero.task")}
          </p>
          <div className="mt-4 flex flex-wrap gap-2">
            <span className="rounded-lg bg-primary px-3.5 py-2 text-sm font-semibold text-primary-foreground">
              {t("web.hero.approve")}
            </span>
            <span className="rounded-lg border border-sun-foreground/25 bg-card px-3.5 py-2 text-sm font-medium text-foreground">
              {t("web.hero.edit")}
            </span>
          </div>
        </div>
        <p className="section-label mt-6">{t("web.hero.ready")}</p>
        <ul className="mt-3 grid gap-2">
          {([0, 1, 2] as const).map((n) => (
            <li
              key={n}
              className="flex items-center gap-3 rounded-xl border border-border px-3.5 py-3 text-sm"
            >
              <span className="size-2 shrink-0 rounded-full bg-primary-glow" />
              {t(`web.hero.item.${n}`)}
            </li>
          ))}
        </ul>
        <p className="mt-5 flex items-start gap-2 text-sm text-muted-foreground">
          <ShieldCheck className="mt-0.5 size-4 text-primary" />
          {t("web.hero.nova")}
        </p>
        <p className="mt-4 border-t border-border pt-3 text-2xs text-muted-foreground">
          {t("web.example")}
        </p>
      </div>
    </div>
  );
}

export function PublicExperience() {
  const { t, tag } = useI18n();
  const plans = useQuery(publicPlansQuery);
  const lowest = plans.data?.plans.find((p) => p.price_monthly_eur !== null);
  return (
    <SiteLayout>
      <header className="site-wash">
        <div className="page-container grid items-center gap-12 py-14 md:py-20 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)] lg:py-24">
          <div>
            <p className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-3.5 py-1.5 text-sm font-medium shadow-control">
              <span className="size-2 rounded-full bg-primary-glow" aria-hidden="true" />
              {t("web.home.kicker")}
            </p>
            <h1 className="mt-6 text-5xl leading-[1.04] sm:text-6xl xl:text-7xl">
              {t("web.home.h1a")}
              <br />
              <span className="marker">{t("web.home.h1b")}</span>
            </h1>
            <p className="mt-7 max-w-xl text-lg leading-relaxed text-muted-foreground">
              {t("web.home.intro")}
            </p>
            <div className="mt-9 flex flex-wrap items-center gap-3">
              <TrialButton />
              <Button
                variant="outline"
                size="lg"
                className="h-auto min-h-12 whitespace-normal"
                asChild
              >
                <a href="#tour">
                  <PlayCircle />
                  {t("web.cta.tour")}
                </a>
              </Button>
            </div>
            <p className="mt-5 text-sm text-muted-foreground">{t("web.cta.note")}</p>
          </div>
          <HeroPreview />
        </div>
      </header>

      <section className="page-container section-space">
        <h2 className="text-3xl sm:text-4xl">{t("web.home.pain.title")}</h2>
        <ul className="mt-8 grid gap-4 md:grid-cols-3">
          {([0, 1, 2] as const).map((n) => (
            <li
              key={n}
              className="rounded-3xl border border-border bg-card p-6 font-display text-xl font-medium leading-snug shadow-panel"
            >
              {t(`web.home.pain.${n}`)}
            </li>
          ))}
        </ul>
        <p className="mt-8 max-w-3xl text-lg leading-relaxed text-muted-foreground">
          {t("web.home.pain.answer")}
        </p>
      </section>

      <section id="tour" className="scroll-mt-20 bg-surface">
        <div className="page-container section-space">
          <h2 className="max-w-2xl text-3xl sm:text-4xl">{t("web.home.tour.title")}</h2>
          <p className="mt-4 max-w-2xl text-lg leading-relaxed text-muted-foreground">
            {t("web.home.tour.d")}
          </p>
          <ProductTour className="mt-10" />
        </div>
      </section>

      <section className="page-container section-space">
        <h2 className="max-w-2xl text-3xl sm:text-4xl">{t("web.home.steps.title")}</h2>
        <p className="mt-4 max-w-2xl text-lg leading-relaxed text-muted-foreground">
          {t("web.home.steps.d")}
        </p>
        <ol className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {STEPS.map((n) => (
            <li key={n} className="rounded-3xl border border-border bg-card p-5 shadow-panel">
              <span className="flex size-9 items-center justify-center rounded-full bg-primary font-display text-sm font-semibold text-primary-foreground">
                {n + 1}
              </span>
              <h3 className="mt-4 text-xl">{t(`web.step.${n}.t`)}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                {t(`web.step.${n}.d`)}
              </p>
            </li>
          ))}
        </ol>
        <Button variant="link" className="mt-6 px-0 text-base" asChild>
          <Link to="/how-it-works">
            {t("web.nav.how")}
            <ArrowRight />
          </Link>
        </Button>
      </section>

      <section className="bg-surface">
        <div className="page-container section-space">
          <h2 className="max-w-2xl text-3xl sm:text-4xl">{t("web.home.feat.title")}</h2>
          <p className="mt-4 max-w-2xl text-lg leading-relaxed text-muted-foreground">
            {t("web.home.feat.d")}
          </p>
          <ul className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {FEATURE_GROUPS.map(({ key, Icon, tint }) => (
              <li key={key}>
                <Link
                  to="/features"
                  hash={key}
                  className="group flex h-full flex-col rounded-3xl border border-border bg-card p-6 shadow-panel transition-transform duration-200 hover:-translate-y-1"
                >
                  <span className={`flex size-12 items-center justify-center rounded-2xl ${tint}`}>
                    <Icon className="size-6" aria-hidden />
                  </span>
                  <h3 className="mt-5 text-xl">{t(`web.feat.g.${key}.t`)}</h3>
                  <p className="mt-2 text-base leading-relaxed text-muted-foreground">
                    {t(`web.feat.g.${key}.d`)}
                  </p>
                  <span className="mt-auto flex items-center gap-1.5 pt-5 text-sm font-semibold text-primary">
                    {t("web.more")}
                    <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" />
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="page-container section-space">
        <div className="grid items-center gap-10 lg:grid-cols-2">
          <div>
            <h2 className="text-3xl sm:text-4xl">{t("web.home.who.title")}</h2>
            <p className="mt-4 text-lg leading-relaxed text-muted-foreground">
              {t("web.home.who.d")}
            </p>
            <Button variant="outline" className="mt-7" asChild>
              <Link to="/sectors">
                {t("web.home.who.link")}
                <ArrowRight />
              </Link>
            </Button>
          </div>
          <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            {SECTORS.map(({ key, Icon }) => (
              <li
                key={key}
                className="flex flex-col items-start gap-3 rounded-2xl border border-border bg-card p-4 text-sm font-medium shadow-panel"
              >
                <Icon className="size-5 text-primary" aria-hidden />
                {t(`sectors.${key}.n`)}
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="bg-surface">
        <div className="page-container section-space grid gap-5 lg:grid-cols-2">
          <article className="flex flex-col rounded-3xl bg-sun p-7 text-sun-foreground sm:p-9">
            <h2 className="text-3xl text-foreground">{t("web.home.roi.title")}</h2>
            <p className="mt-4 text-base leading-relaxed">{t("web.home.roi.d")}</p>
            <div className="mt-auto pt-7">
              <Button asChild>
                <Link to="/cases" hash="roi">
                  {t("web.home.roi.link")}
                  <ArrowRight />
                </Link>
              </Button>
            </div>
          </article>
          <article className="flex flex-col rounded-3xl border border-border bg-card p-7 shadow-panel sm:p-9">
            <h2 className="text-3xl">{t("web.home.price.title")}</h2>
            <p className="mt-4 text-base leading-relaxed text-muted-foreground">
              {t("web.home.price.d")}
            </p>
            {lowest && (
              <p className="mt-5 font-display text-4xl font-semibold">
                <span className="mr-2 font-sans text-base font-normal text-muted-foreground">
                  {t("web.home.price.from")}
                </span>
                {new Intl.NumberFormat(tag, {
                  style: "currency",
                  currency: "EUR",
                  maximumFractionDigits: 0,
                }).format(Number(lowest.price_monthly_eur))}
                <span className="text-base font-normal text-muted-foreground">
                  {t("pages.pr.perMonth")}
                </span>
              </p>
            )}
            <div className="mt-auto pt-7">
              <Button variant="outline" asChild>
                <Link to="/pricing">
                  {t("web.home.price.link")}
                  <ArrowRight />
                </Link>
              </Button>
            </div>
          </article>
        </div>
      </section>

      <section className="page-container section-space">
        <div className="grid gap-10 rounded-3xl bg-sidebar p-7 text-sidebar-foreground sm:p-12 lg:grid-cols-2">
          <div>
            <ShieldCheck className="size-9 text-sidebar-primary" aria-hidden />
            <h2 className="mt-5 text-3xl sm:text-4xl">{t("web.home.sec.title")}</h2>
            <p className="mt-4 text-lg leading-relaxed text-sidebar-muted">{t("web.home.sec.d")}</p>
            <Button variant="secondary" className="mt-7" asChild>
              <Link to="/security">
                {t("web.home.sec.link")}
                <ArrowRight />
              </Link>
            </Button>
          </div>
          <ul className="grid content-center gap-3">
            {([0, 1, 2] as const).map((n) => (
              <li
                key={n}
                className="flex items-start gap-3 rounded-2xl border border-sidebar-border bg-sidebar-accent p-4 text-base"
              >
                <Check className="mt-1 size-5 text-sidebar-primary" aria-hidden />
                {t(`web.home.sec.${n}`)}
              </li>
            ))}
          </ul>
        </div>
      </section>

      <Faq
        title={t("web.home.faq.title")}
        items={STEPS.map((n) => ({
          q: t(`web.home.faq.${n}.q`),
          a: t(`web.home.faq.${n}.a`),
        }))}
      />
      <ClosingCta />
    </SiteLayout>
  );
}
