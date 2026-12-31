import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { Check, Minus, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ClosingCta, Faq, PageIntro, SiteLayout } from "@/components/public/site-layout";
import { readLocale, useI18n } from "@/lib/i18n";
import { translate, type MessageKey } from "@/lib/i18n/messages";
import { pageHead } from "@/lib/page-head";
import { publicPlansQuery } from "@/lib/public-plans";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/pricing")({
  head: () => {
    const l = readLocale();
    return pageHead(translate(l, "web.price.head.t"), translate(l, "web.price.head.d"), "/pricing");
  },
  component: Pricing,
});

const FEATURES = ["workspaces", "seats", "documents", "integrations", "client_orgs"] as const;
const isFeature = (k: string): k is (typeof FEATURES)[number] =>
  (FEATURES as readonly string[]).includes(k);
const DESCRIBED = [
  "essential",
  "growth",
  "pro",
  "starter",
  "professional",
  "business",
  "agency",
  "enterprise",
] as const;
const isDescribed = (k: string): k is (typeof DESCRIBED)[number] =>
  (DESCRIBED as readonly string[]).includes(k);

function Pricing() {
  const { t, tag } = useI18n();
  const q = useQuery(publicPlansQuery);
  const [yearly, setYearly] = useState(false);
  const plans = q.data?.plans ?? [];
  const hasYearly = plans.some((p) => p.price_yearly_eur !== null);
  const eur = (n: number) =>
    new Intl.NumberFormat(tag, {
      style: "currency",
      currency: "EUR",
      maximumFractionDigits: 0,
    }).format(n);
  const list = (prefix: string, count: number) =>
    Array.from({ length: count }, (_, n) => t(`${prefix}.${n}` as MessageKey));

  return (
    <SiteLayout>
      <PageIntro
        label={t("web.nav.pricing")}
        title={t("web.price.title")}
        lead={t("web.price.sub")}
      >
        {hasYearly && (
          <div
            role="group"
            aria-label={t("web.price.period")}
            className="mt-8 inline-flex rounded-full border border-border bg-card p-1 shadow-control"
          >
            {[false, true].map((value) => (
              <button
                key={String(value)}
                type="button"
                aria-pressed={yearly === value}
                onClick={() => setYearly(value)}
                className={cn(
                  "min-h-11 rounded-full px-5 text-sm font-semibold transition-colors",
                  yearly === value
                    ? "bg-primary text-primary-foreground"
                    : "text-muted-foreground hover:text-foreground",
                )}
              >
                {t(value ? "web.price.yearly" : "web.price.monthly")}
              </button>
            ))}
          </div>
        )}
      </PageIntro>

      <section className="page-container pb-6 pt-12">
        {q.isPending && (
          <p role="status" className="text-sm text-muted-foreground">
            {t("site.plans.loading")}
          </p>
        )}
        {q.isError && (
          <div role="alert">
            <p className="text-sm text-destructive">{t("site.plans.failed")}</p>
            <Button variant="outline" className="mt-3" onClick={() => q.refetch()}>
              {t("work.retry")}
            </Button>
          </div>
        )}
        {!q.isPending && !q.isError && plans.length === 0 && (
          <p role="status" className="text-sm text-muted-foreground">
            {t("site.plans.empty")}
          </p>
        )}
        <div className="grid items-stretch gap-5 md:grid-cols-2 xl:grid-cols-4">
          {plans.map((p) => {
            const monthly = p.price_monthly_eur === null ? null : Number(p.price_monthly_eur);
            const perYear = p.price_yearly_eur === null ? null : Number(p.price_yearly_eur);
            const showYear = yearly && perYear !== null;
            const saving = monthly !== null && perYear !== null ? monthly * 12 - perYear : 0;
            const popular = p.key === "growth" || p.key === "professional";
            return (
              <article
                key={p.key}
                className={cn(
                  "relative flex min-w-0 flex-col rounded-3xl border bg-card p-6 shadow-panel",
                  popular ? "border-primary shadow-floating" : "border-border",
                )}
              >
                {popular && (
                  <span className="absolute -top-3 left-6 inline-flex items-center gap-1 rounded-full bg-primary px-3 py-1 text-xs font-semibold text-primary-foreground">
                    <Sparkles className="size-3.5" aria-hidden />
                    {t("web.price.popular")}
                  </span>
                )}
                <h2 className="text-2xl">{p.name}</h2>
                <p className="mt-2 min-h-10 text-sm leading-relaxed text-muted-foreground">
                  {isDescribed(p.key) ? t(`web.price.plan.${p.key}.d`) : p.description}
                </p>
                <p className="mt-5 font-display text-5xl font-semibold tabular-nums">
                  {monthly === null
                    ? t("pages.pr.custom")
                    : eur(showYear && perYear !== null ? perYear : monthly)}
                  {monthly !== null && (
                    <span className="font-sans text-base font-normal text-muted-foreground">
                      {showYear ? t("web.price.perYear") : t("pages.pr.perMonth")}
                    </span>
                  )}
                </p>
                <p className="mt-1 min-h-5 text-sm font-medium text-success">
                  {showYear && saving > 0 && t("web.price.save", { amount: eur(saving) })}
                </p>
                <ul className="mt-5 flex-1 space-y-2.5 text-sm">
                  {p.monthly_credits > 0 && (
                    <li className="flex gap-2 font-medium">
                      <Check className="size-4 text-primary" aria-hidden />
                      {t("pages.pr.credits", { n: p.monthly_credits.toLocaleString(tag) })}
                    </li>
                  )}
                  {(q.data?.ents ?? [])
                    .filter((e) => e.plan_key === p.key && isFeature(e.feature_key))
                    .map((e) => (
                      <li key={e.feature_key} className="flex gap-2">
                        <Check className="size-4 text-primary" aria-hidden />
                        {e.limit_value === null
                          ? t("pages.pr.unlimited")
                          : e.limit_value.toLocaleString(tag)}{" "}
                        {isFeature(e.feature_key) && t(`pages.pr.f.${e.feature_key}`)}
                      </li>
                    ))}
                </ul>
                <Button
                  variant={popular ? "default" : "outline"}
                  className="mt-6 h-auto min-h-11 whitespace-normal"
                  asChild
                >
                  <Link to="/auth" search={{ redirect: undefined, mode: "signup" }}>
                    {t("pages.pr.start")}
                  </Link>
                </Button>
              </article>
            );
          })}
        </div>
        <p className="mt-6 max-w-3xl text-sm leading-relaxed text-muted-foreground">
          {t("web.price.note")}
        </p>
      </section>

      <section className="page-container section-space grid gap-5 lg:grid-cols-2">
        <article className="rounded-3xl border border-border bg-card p-7 shadow-panel sm:p-9">
          <h2 className="text-2xl">{t("web.price.incl.t")}</h2>
          <ul className="mt-5 grid gap-3">
            {list("web.price.incl", 6).map((item) => (
              <li key={item} className="flex items-start gap-3 text-base">
                <Check className="mt-1 size-5 text-primary" aria-hidden />
                {item}
              </li>
            ))}
          </ul>
        </article>
        <article className="rounded-3xl bg-sun p-7 sm:p-9">
          <h2 className="text-2xl">{t("web.price.extra.t")}</h2>
          <p className="mt-4 text-base leading-relaxed">{t("web.price.extra.d")}</p>
        </article>
      </section>

      <section className="bg-surface">
        <div className="page-container section-space">
          <h2 className="text-3xl sm:text-4xl">{t("web.price.credits.t")}</h2>
          <p className="mt-4 max-w-3xl text-lg leading-relaxed text-muted-foreground">
            {t("web.price.credits.d")}
          </p>
          <div className="mt-9 grid gap-5 md:grid-cols-2">
            <article className="rounded-3xl border border-border bg-card p-6 shadow-panel">
              <h3 className="text-xl">{t("web.price.yes.t")}</h3>
              <ul className="mt-4 grid gap-3">
                {list("web.price.yes", 3).map((item) => (
                  <li key={item} className="flex items-start gap-3 text-base">
                    <Sparkles className="mt-1 size-5 text-primary" aria-hidden />
                    {item}
                  </li>
                ))}
              </ul>
            </article>
            <article className="rounded-3xl border border-border bg-card p-6 shadow-panel">
              <h3 className="text-xl">{t("web.price.no.t")}</h3>
              <ul className="mt-4 grid gap-3">
                {list("web.price.no", 3).map((item) => (
                  <li key={item} className="flex items-start gap-3 text-base">
                    <Minus className="mt-1 size-5 text-muted-foreground" aria-hidden />
                    {item}
                  </li>
                ))}
              </ul>
            </article>
          </div>
        </div>
      </section>

      <section className="page-container section-space">
        <h2 className="text-3xl sm:text-4xl">{t("web.price.rules.t")}</h2>
        <ul className="mt-9 grid gap-4 md:grid-cols-3">
          {([0, 1, 2] as const).map((n) => (
            <li key={n} className="rounded-3xl border border-border bg-card p-6 shadow-panel">
              <h3 className="text-xl">{t(`web.price.rules.${n}.t`)}</h3>
              <p className="mt-2 text-base leading-relaxed text-muted-foreground">
                {t(`web.price.rules.${n}.d`)}
              </p>
            </li>
          ))}
        </ul>
      </section>

      <Faq
        title={t("web.home.faq.title")}
        items={([0, 1, 2, 3] as const).map((n) => ({
          q: t(`web.price.faq.${n}.q`),
          a: t(`web.price.faq.${n}.a`),
        }))}
      />
      <ClosingCta />
    </SiteLayout>
  );
}
