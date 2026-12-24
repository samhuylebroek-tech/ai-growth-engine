import { Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { ArrowRight, Check, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { NovaAvatar } from "@/components/app/nova-avatar";
import { ExplainerPlayer } from "@/components/public/explainer-player";
import { explainerMedia } from "@/components/public/explainer-media";
import { ClosingCta, Faq, SiteLayout, TrialButton } from "@/components/public/site-layout";
import { FEATURE_GROUPS, STEPS } from "@/components/public/site-data";
import { useI18n } from "@/lib/i18n";
import { publicPlansQuery } from "@/lib/public-plans";
import { MarketingHub } from "@/components/public/marketing-hub";

/** A labelled illustration of the Today page; it shows work waiting for approval, never results. */
function HeroPreview() {
  const { t } = useI18n();
  return (
    <div className="mx-auto w-full max-w-md rounded-3xl border border-border bg-card p-5 shadow-floating sm:p-7 lg:max-w-none">
      <div className="flex items-center gap-3">
        <NovaAvatar decorative />
        <div className="min-w-0">
          <p className="text-xs text-muted-foreground">{t("web.hero.biz")}</p>
          <p className="font-display text-lg font-semibold leading-snug">{t("web.hero.greet")}</p>
        </div>
      </div>
      <div className="mt-5 rounded-2xl bg-surface p-5">
        <p className="section-label">{t("web.hero.next")}</p>
        <p className="mt-2 font-display text-xl font-semibold leading-snug">{t("web.hero.task")}</p>
        <div className="mt-4 flex flex-wrap gap-2">
          <span className="rounded-full bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground">
            {t("web.hero.approve")}
          </span>
          <span className="rounded-full border border-border bg-card px-4 py-2 text-sm font-medium">
            {t("web.hero.edit")}
          </span>
        </div>
      </div>
      <p className="mt-5 border-t border-border pt-3 text-2xs text-muted-foreground">
        {t("web.example")}
      </p>
    </div>
  );
}

/** What a business adds after its first goal, in the order most do. */
const LATER_KEYS = ["research", "work", "results", "team"] as const;
const LATER = LATER_KEYS.map((key) => ({
  key,
  Icon: FEATURE_GROUPS.find((g) => g.key === key)?.Icon ?? ArrowRight,
}));

export function PublicExperience() {
  const { t, tag, locale } = useI18n();
  const plans = useQuery(publicPlansQuery);
  const lowest = plans.data?.plans.find((p) => p.price_monthly_eur !== null);
  return (
    <SiteLayout>
      <header className="site-wash overflow-hidden border-b border-border">
        <div className="page-container pt-12 md:pt-20">
          <p className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-4 py-1.5 text-sm font-medium shadow-panel">
            <span className="size-1.5 rounded-full bg-primary-glow" aria-hidden="true" />
            {t("web.home.kicker")}
          </p>
          <h1 className="mt-7 max-w-5xl text-[2.6rem] leading-[1.02] sm:text-7xl lg:text-[5.25rem]">
            {t("web.home.h1a")}
            <br />
            <span className="marker">{t("web.home.h1b")}</span>
          </h1>
          <p className="mt-7 max-w-2xl text-lg leading-relaxed text-muted-foreground sm:text-2xl sm:leading-relaxed">
            {t("web.home.intro")}
          </p>
          <div className="mt-9 flex flex-wrap items-center gap-3">
            <TrialButton />
            <Button
              variant="outline"
              size="lg"
              className="h-auto min-h-12 whitespace-normal bg-card"
              asChild
            >
              <Link to="/how-it-works">
                {t("web.home.cta2")}
                <ArrowRight />
              </Link>
            </Button>
          </div>
        </div>
        <div className="page-container pb-16 pt-12 md:pb-24">
          <ExplainerPlayer key={locale} media={explainerMedia(locale)} autoPlay />
        </div>
      </header>

      <MarketingHub />

      <section className="page-container section-space">
        <h2 className="max-w-3xl text-3xl sm:text-5xl lg:text-6xl">{t("web.home.start.title")}</h2>
        <ol className="mt-12 grid gap-10 border-t border-border pt-10 md:grid-cols-3 md:gap-8">
          {([0, 1, 2] as const).map((n) => (
            <li key={n}>
              <span
                className="font-display text-5xl font-bold tabular-nums text-primary-glow"
                aria-hidden="true"
              >
                {n + 1}
              </span>
              <h3 className="mt-5 text-2xl">{t(`web.home.start.${n}.t`)}</h3>
              <p className="mt-2 text-lg leading-relaxed text-muted-foreground">
                {t(`web.home.start.${n}.d`)}
              </p>
            </li>
          ))}
        </ol>
      </section>

      <section className="bg-surface">
        <div className="page-container section-space grid items-center gap-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,0.9fr)]">
          <div>
            <h2 className="text-3xl sm:text-5xl">{t("web.home.day.title")}</h2>
            <ul className="mt-8 border-b border-border">
              {([0, 1, 2, 3] as const).map((n) => (
                <li
                  key={n}
                  className="flex items-start gap-4 border-t border-border py-5 text-lg font-medium leading-snug sm:text-xl"
                >
                  <Check className="mt-1 size-5 shrink-0 text-primary-glow" aria-hidden />
                  {t(`web.home.day.${n}`)}
                </li>
              ))}
            </ul>
            <TrialButton className="mt-9" />
          </div>
          <HeroPreview />
        </div>
      </section>

      <section className="page-container section-space">
        <div className="max-w-3xl">
          <h2 className="text-3xl sm:text-5xl lg:text-6xl">{t("web.home.grow.title")}</h2>
          <p className="mt-5 text-lg leading-relaxed text-muted-foreground sm:text-xl">
            {t("web.home.grow.d")}
          </p>
        </div>
        <div className="mt-12 grid gap-5 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)]">
          <article className="flex flex-col rounded-3xl bg-foreground p-8 text-background sm:p-10">
            <p className="section-label text-background/70">{t("web.home.grow.start.label")}</p>
            <h3 className="mt-5 text-3xl sm:text-4xl">{t("web.home.grow.start.t")}</h3>
            <p className="mt-4 text-lg leading-relaxed text-background/80">
              {t("web.home.grow.start.d")}
            </p>
            <div className="mt-auto pt-8">
              <TrialButton className="bg-background text-foreground hover:bg-background/90" />
            </div>
          </article>
          <div className="rounded-3xl border border-border bg-card p-6 shadow-panel sm:p-8">
            <p className="section-label">{t("web.home.grow.later")}</p>
            <ul className="mt-3">
              {LATER.map(({ key, Icon }) => (
                <li key={key} className="border-b border-border last:border-b-0">
                  <Link
                    to="/features"
                    hash={key}
                    className="group grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-4 py-4"
                  >
                    <span className="flex size-10 items-center justify-center rounded-lg bg-surface">
                      <Icon className="size-5" aria-hidden />
                    </span>
                    <span className="min-w-0">
                      <span className="block text-lg font-semibold leading-snug">
                        {t(`web.feat.g.${key}.t`)}
                      </span>
                      <span className="block text-sm text-muted-foreground">
                        {t(`web.home.grow.${key}`)}
                      </span>
                    </span>
                    <ArrowRight
                      className="size-4 text-muted-foreground transition-transform group-hover:translate-x-1"
                      aria-hidden
                    />
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <section className="page-container grid gap-5 pb-4 lg:grid-cols-2">
        <article className="flex flex-col rounded-3xl border border-border bg-surface p-8 sm:p-11">
          <h2 className="text-3xl sm:text-4xl">{t("web.home.roi.title")}</h2>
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
                <Check className="mt-1 size-5 shrink-0 text-sidebar-primary" aria-hidden />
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
