import { Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { ArrowRight, Check, MousePointerClick, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { NovaAvatar } from "@/components/app/nova-avatar";
import { ExplainerPlayer } from "@/components/public/explainer-player";
import { explainerMedia } from "@/components/public/explainer-media";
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

/** Bento widths of the six product parts on wide screens. */
const FEATURE_SPANS = [
  "lg:col-span-4",
  "lg:col-span-2",
  "lg:col-span-2",
  "lg:col-span-4",
  "lg:col-span-3",
  "lg:col-span-3",
] as const;

function SectionHead({ title, lead }: { title: string; lead?: string }) {
  return (
    <div className="max-w-3xl">
      <h2 className="text-3xl sm:text-5xl lg:text-6xl">{title}</h2>
      {lead && (
        <p className="mt-5 text-lg leading-relaxed text-muted-foreground sm:text-xl">{lead}</p>
      )}
    </div>
  );
}

export function PublicExperience() {
  const { t, tag, locale } = useI18n();
  const plans = useQuery(publicPlansQuery);
  const lowest = plans.data?.plans.find((p) => p.price_monthly_eur !== null);
  return (
    <SiteLayout>
      <header className="site-wash overflow-hidden border-b border-border">
        <div className="page-container pt-12 md:pt-24">
          <p className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-4 py-1.5 text-sm font-medium shadow-panel">
            <span className="size-1.5 rounded-full bg-primary-glow" aria-hidden="true" />
            {t("web.home.kicker")}
          </p>
          <h1 className="mt-7 max-w-5xl text-[2.75rem] leading-[1.02] sm:text-7xl lg:text-[5.5rem]">
            {t("web.home.h1a")}
            <br />
            <span className="marker">{t("web.home.h1b")}</span>
          </h1>
          <p className="mt-8 max-w-3xl text-lg leading-relaxed text-muted-foreground sm:text-2xl sm:leading-relaxed">
            {t("web.home.intro")}
          </p>
          <div className="mt-10 flex flex-wrap items-center gap-3">
            <TrialButton />
            <Button
              variant="outline"
              size="lg"
              className="h-auto min-h-12 whitespace-normal bg-card"
              asChild
            >
              <a href="#tour">
                <MousePointerClick />
                {t("web.video.interactive")}
              </a>
            </Button>
          </div>
          <p className="mt-5 text-sm font-medium text-muted-foreground">{t("web.cta.note")}</p>
        </div>
        <div className="page-container pb-16 pt-12 md:pb-24">
          <div>
            <ExplainerPlayer key={locale} media={explainerMedia(locale)} />
          </div>
        </div>
      </header>

      <section className="page-container section-space">
        <div className="grid items-center gap-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,0.9fr)]">
          <div>
            <h2 className="text-3xl sm:text-5xl">{t("web.home.pain.title")}</h2>
            <ul className="mt-8 border-b border-border">
              {([0, 1, 2] as const).map((n) => (
                <li
                  key={n}
                  className="flex gap-5 border-t border-border py-5 text-lg font-medium leading-snug sm:text-xl"
                >
                  <span className="pt-1 text-sm font-bold tabular-nums text-primary-glow">
                    0{n + 1}
                  </span>
                  {t(`web.home.pain.${n}`)}
                </li>
              ))}
            </ul>
            <p className="mt-8 text-lg leading-relaxed text-muted-foreground">
              {t("web.home.pain.answer")}
            </p>
          </div>
          <HeroPreview />
        </div>
      </section>

      <section className="bg-surface">
        <div className="page-container section-space">
          <SectionHead title={t("web.home.steps.title")} lead={t("web.home.steps.d")} />
          <ol className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
            {STEPS.map((n) => (
              <li
                key={n}
                className="flex flex-col rounded-2xl border border-border bg-card p-6 shadow-panel"
              >
                <span
                  className="text-sm font-bold tabular-nums text-primary-glow"
                  aria-hidden="true"
                >
                  0{n + 1}
                </span>
                <h3 className="mt-8 text-xl">{t(`web.step.${n}.t`)}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                  {t(`web.step.${n}.d`)}
                </p>
              </li>
            ))}
          </ol>
          <div className="mt-8">
            <Button variant="outline" className="bg-card" asChild>
              <Link to="/how-it-works">
                {t("web.nav.how")}
                <ArrowRight />
              </Link>
            </Button>
          </div>
        </div>
      </section>

      <section id="tour" className="page-container section-space scroll-mt-24">
        <SectionHead title={t("web.home.tour.title")} lead={t("web.home.tour.d")} />
        <ProductTour className="mt-12" />
      </section>

      <section className="bg-surface">
        <div className="page-container section-space">
          <SectionHead title={t("web.home.feat.title")} lead={t("web.home.feat.d")} />
          <ul className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-6">
            {FEATURE_GROUPS.map(({ key, Icon }, i) => (
              <li key={key} className={FEATURE_SPANS[i]}>
                <Link
                  to="/features"
                  hash={key}
                  className="group flex h-full flex-col rounded-3xl border border-border bg-card p-7 shadow-panel transition-transform duration-200 hover:-translate-y-1"
                >
                  <span className="flex size-12 items-center justify-center rounded-xl bg-foreground text-background">
                    <Icon className="size-6" aria-hidden />
                  </span>
                  <h3 className="mt-6 text-2xl">{t(`web.feat.g.${key}.t`)}</h3>
                  <p className="mt-2 max-w-xl text-base leading-relaxed text-muted-foreground">
                    {t(`web.feat.g.${key}.d`)}
                  </p>
                  <span className="mt-auto flex items-center gap-1.5 pt-6 text-sm font-bold text-primary">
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
        <SectionHead title={t("web.home.who.title")} lead={t("web.home.who.d")} />
        <ul className="mt-10 flex flex-wrap gap-3">
          {SECTORS.map(({ key, Icon }) => (
            <li
              key={key}
              className="inline-flex items-center gap-2.5 rounded-lg border border-border bg-card px-5 py-3 text-base font-medium shadow-panel"
            >
              <Icon className="size-5 text-primary" aria-hidden />
              {t(`sectors.${key}.n`)}
            </li>
          ))}
        </ul>
        <Button variant="outline" className="mt-9" asChild>
          <Link to="/sectors">
            {t("web.home.who.link")}
            <ArrowRight />
          </Link>
        </Button>
      </section>

      <section className="page-container grid gap-5 pb-4 lg:grid-cols-2">
        <article className="flex flex-col rounded-3xl border border-border bg-surface p-8 sm:p-11">
          <h2 className="text-3xl text-foreground sm:text-4xl">{t("web.home.roi.title")}</h2>
          <p className="mt-4 text-lg leading-relaxed text-muted-foreground">
            {t("web.home.roi.d")}
          </p>
          <div className="mt-auto pt-8">
            <Button asChild>
              <Link to="/cases" hash="roi">
                {t("web.home.roi.link")}
                <ArrowRight />
              </Link>
            </Button>
          </div>
        </article>
        <article className="flex flex-col rounded-3xl border border-border bg-card p-8 shadow-panel sm:p-11">
          <h2 className="text-3xl sm:text-4xl">{t("web.home.price.title")}</h2>
          <p className="mt-4 text-lg leading-relaxed text-muted-foreground">
            {t("web.home.price.d")}
          </p>
          {lowest && (
            <p className="mt-6 font-display text-5xl">
              <span className="mr-2 font-sans text-base font-medium text-muted-foreground">
                {t("web.home.price.from")}
              </span>
              {new Intl.NumberFormat(tag, {
                style: "currency",
                currency: "EUR",
                maximumFractionDigits: 0,
              }).format(Number(lowest.price_monthly_eur))}
              <span className="font-sans text-base font-medium text-muted-foreground">
                {t("pages.pr.perMonth")}
              </span>
            </p>
          )}
          <div className="mt-auto pt-8">
            <Button asChild>
              <Link to="/pricing">
                {t("web.home.price.link")}
                <ArrowRight />
              </Link>
            </Button>
          </div>
        </article>
      </section>

      <section className="page-container section-space">
        <div className="grid gap-10 rounded-3xl bg-sidebar p-8 text-sidebar-foreground sm:p-14 lg:grid-cols-2">
          <div>
            <ShieldCheck className="size-10 text-sidebar-primary" aria-hidden />
            <h2 className="mt-6 text-3xl sm:text-5xl">{t("web.home.sec.title")}</h2>
            <p className="mt-5 text-lg leading-relaxed text-sidebar-muted">{t("web.home.sec.d")}</p>
            <Button variant="secondary" className="mt-8" asChild>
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
                className="flex items-start gap-3 rounded-2xl border border-sidebar-border bg-sidebar-accent p-5 text-base"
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
