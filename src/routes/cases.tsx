import { createFileRoute } from "@tanstack/react-router";
import { Info, Scissors, ShoppingBag, Wrench } from "lucide-react";
import { RoiCalculator } from "@/components/public/roi-calculator";
import { ClosingCta, PageIntro, SiteLayout, TrialButton } from "@/components/public/site-layout";
import { readLocale, useI18n } from "@/lib/i18n";
import { translate } from "@/lib/i18n/messages";
import { pageHead } from "@/lib/page-head";

export const Route = createFileRoute("/cases")({
  head: () => {
    const l = readLocale();
    return pageHead(translate(l, "web.case.head.t"), translate(l, "web.case.head.d"), "/cases");
  },
  component: Cases,
});

const EXAMPLES = [
  { key: "salon", Icon: Scissors, tint: "bg-blush text-blush-foreground" },
  { key: "plumber", Icon: Wrench, tint: "bg-sky text-sky-foreground" },
  { key: "shop", Icon: ShoppingBag, tint: "bg-mint text-mint-foreground" },
] as const;

function Cases() {
  const { t } = useI18n();
  return (
    <SiteLayout>
      <PageIntro
        label={t("web.nav.cases")}
        title={t("web.case.title")}
        lead={t("web.case.intro")}
      />

      <section id="roi" className="page-container section-space scroll-mt-20">
        <h2 className="text-3xl sm:text-4xl">{t("web.roi.title")}</h2>
        <p className="mb-9 mt-3 text-lg text-muted-foreground">{t("web.roi.d")}</p>
        <RoiCalculator />
      </section>

      <section className="bg-surface">
        <div className="page-container section-space">
          <h2 className="max-w-2xl text-3xl sm:text-4xl">{t("web.case.track.t")}</h2>
          <p className="mt-4 max-w-2xl text-lg leading-relaxed text-muted-foreground">
            {t("web.case.track.d")}
          </p>
          <ul className="mt-10 grid gap-4 md:grid-cols-3">
            {([0, 1, 2] as const).map((n) => (
              <li key={n} className="rounded-3xl border border-border bg-card p-6 shadow-panel">
                <span className="font-display text-sm font-semibold text-primary">0{n + 1}</span>
                <h3 className="mt-3 text-xl">{t(`web.case.track.${n}.t`)}</h3>
                <p className="mt-2 text-base leading-relaxed text-muted-foreground">
                  {t(`web.case.track.${n}.d`)}
                </p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="page-container section-space">
        <h2 className="max-w-2xl text-3xl sm:text-4xl">{t("web.case.ex.title")}</h2>
        <p className="mt-4 max-w-2xl text-lg leading-relaxed text-muted-foreground">
          {t("web.case.ex.d")}
        </p>
        <ul className="mt-10 grid gap-5 lg:grid-cols-3">
          {EXAMPLES.map(({ key, Icon, tint }) => (
            <li
              key={key}
              className="flex flex-col rounded-3xl border border-border bg-card p-6 shadow-panel sm:p-7"
            >
              <span className={`flex size-12 items-center justify-center rounded-2xl ${tint}`}>
                <Icon className="size-6" aria-hidden />
              </span>
              <h3 className="mt-5 text-2xl">{t(`web.case.ex.${key}.n`)}</h3>
              <dl className="mt-5 grid gap-4 text-base leading-relaxed">
                {(["s", "u", "m"] as const).map((part) => (
                  <div key={part}>
                    <dt className="section-label">{t(`web.case.ex.l.${part}`)}</dt>
                    <dd className="mt-1">{t(`web.case.ex.${key}.${part}`)}</dd>
                  </div>
                ))}
              </dl>
              <p className="mt-auto pt-6 text-2xs text-muted-foreground">{t("web.example")}</p>
            </li>
          ))}
        </ul>
      </section>

      <section className="page-container pb-4">
        <div className="grid gap-8 rounded-3xl bg-sun p-7 sm:p-10 lg:grid-cols-2">
          <div>
            <Info className="size-7 text-sun-foreground" aria-hidden />
            <h2 className="mt-4 text-2xl">{t("web.case.honest.t")}</h2>
            <p className="mt-3 text-base leading-relaxed">{t("web.case.honest.d")}</p>
          </div>
          <div>
            <h2 className="text-2xl">{t("web.case.first.t")}</h2>
            <p className="mt-3 text-base leading-relaxed">{t("web.case.first.d")}</p>
            <TrialButton className="mt-6" />
          </div>
        </div>
      </section>
      <ClosingCta />
    </SiteLayout>
  );
}
