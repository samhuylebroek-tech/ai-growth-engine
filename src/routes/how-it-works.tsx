import { createFileRoute } from "@tanstack/react-router";
import { User } from "lucide-react";
import { NovaAvatar } from "@/components/app/nova-avatar";
import { ExplainerPlayer } from "@/components/public/explainer-player";
import { explainerMedia } from "@/components/public/explainer-media";
import { ProductTour } from "@/components/public/product-tour";
import { ClosingCta, Faq, PageIntro, SiteLayout } from "@/components/public/site-layout";
import { STEPS } from "@/components/public/site-data";
import { readLocale, useI18n } from "@/lib/i18n";
import { translate } from "@/lib/i18n/messages";
import { pageHead } from "@/lib/page-head";

export const Route = createFileRoute("/how-it-works")({
  head: () => {
    const l = readLocale();
    return pageHead(
      translate(l, "web.how.head.t"),
      translate(l, "web.how.head.d"),
      "/how-it-works",
    );
  },
  component: HowItWorks,
});

function HowItWorks() {
  const { t, locale } = useI18n();
  return (
    <SiteLayout>
      <PageIntro label={t("web.nav.how")} title={t("web.how.title")} lead={t("web.how.intro")} />
      <section className="page-container section-space">
        <ExplainerPlayer
          media={explainerMedia(locale)}
          key={locale}
          className="mx-auto max-w-5xl"
        />
        <h2 className="mt-16 text-center text-3xl sm:text-4xl">{t("web.video.interactive")}</h2>
        <ProductTour className="mt-8" />
      </section>
      <section className="bg-surface">
        <div className="page-container section-space">
          <h2 className="text-3xl sm:text-4xl">{t("web.how.steps")}</h2>
          <ol className="mt-10 grid gap-5">
            {STEPS.map((n) => (
              <li
                key={n}
                className="grid gap-6 rounded-3xl border border-border bg-card p-6 shadow-panel sm:p-8 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)]"
              >
                <div className="flex gap-5">
                  <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-primary font-display text-lg font-semibold text-primary-foreground">
                    {n + 1}
                  </span>
                  <div>
                    <h3 className="text-2xl">{t(`web.step.${n}.t`)}</h3>
                    <p className="mt-2 text-base leading-relaxed text-muted-foreground">
                      {t(`web.step.${n}.d`)}
                    </p>
                  </div>
                </div>
                <div className="grid content-start gap-3">
                  <p className="flex items-start gap-3 rounded-2xl bg-sun p-4 text-sm leading-relaxed text-foreground">
                    <User className="mt-0.5 size-5 text-sun-foreground" aria-hidden />
                    {t(`web.step.${n}.you`)}
                  </p>
                  <p className="flex items-start gap-3 rounded-2xl bg-accent p-4 text-sm leading-relaxed text-foreground">
                    <NovaAvatar size="sm" decorative />
                    {t(`web.step.${n}.nova`)}
                  </p>
                </div>
              </li>
            ))}
          </ol>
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
