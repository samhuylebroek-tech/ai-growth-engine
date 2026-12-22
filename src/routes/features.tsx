import { createFileRoute } from "@tanstack/react-router";
import { Check, X } from "lucide-react";
import { NovaAvatar } from "@/components/app/nova-avatar";
import { ClosingCta, PageIntro, SiteLayout, TrialButton } from "@/components/public/site-layout";
import { FEATURE_GROUPS } from "@/components/public/site-data";
import { readLocale, useI18n } from "@/lib/i18n";
import { translate } from "@/lib/i18n/messages";
import { pageHead } from "@/lib/page-head";
import { MarketingHub } from "@/components/public/marketing-hub";

export const Route = createFileRoute("/features")({
  head: () => {
    const l = readLocale();
    return pageHead(translate(l, "web.feat.head.t"), translate(l, "web.feat.head.d"), "/features");
  },
  component: Features,
});

const LABELS = [
  "bg-mint text-mint-foreground",
  "bg-sky text-sky-foreground",
  "bg-sun text-sun-foreground",
  "bg-accent text-accent-foreground",
  "bg-nova text-nova-foreground",
  "bg-secondary text-secondary-foreground",
] as const;

function Features() {
  const { t } = useI18n();
  return (
    <SiteLayout>
      <PageIntro
        label={t("web.nav.features")}
        title={t("web.feat.title")}
        lead={t("web.feat.intro")}
      >
        <nav aria-label={t("web.feat.tabs")} className="mt-9 flex flex-wrap gap-2">
          {FEATURE_GROUPS.map(({ key, Icon }) => (
            <a
              key={key}
              href={`#${key}`}
              className="inline-flex min-h-11 items-center gap-2 rounded-full border border-border bg-card px-4 text-sm font-medium shadow-control transition-colors hover:border-primary/50 hover:bg-accent"
            >
              <Icon className="size-4 text-primary" aria-hidden />
              {t(`web.feat.g.${key}.t`)}
            </a>
          ))}
        </nav>
      </PageIntro>

      <MarketingHub />
      <section className="page-container section-space grid gap-5 md:grid-cols-2">
        {FEATURE_GROUPS.map(({ key, Icon, tint }) => (
          <article
            key={key}
            id={key}
            className="scroll-mt-24 rounded-3xl border border-border bg-card p-7 shadow-panel sm:p-9"
          >
            <span className={`flex size-14 items-center justify-center rounded-2xl ${tint}`}>
              <Icon className="size-7" aria-hidden />
            </span>
            <h2 className="mt-6 text-3xl">{t(`web.feat.g.${key}.t`)}</h2>
            <p className="mt-3 text-lg leading-relaxed text-muted-foreground">
              {t(`web.feat.g.${key}.d`)}
            </p>
            <ul className="mt-6 grid gap-3">
              {([0, 1, 2, 3] as const).map((n) => (
                <li key={n} className="flex items-start gap-3 text-base leading-relaxed">
                  <Check className="mt-1 size-5 text-primary" aria-hidden />
                  {t(`web.feat.g.${key}.${n}`)}
                </li>
              ))}
            </ul>
          </article>
        ))}
      </section>

      <section className="bg-surface">
        <div className="page-container section-space grid items-center gap-10 lg:grid-cols-[auto_minmax(0,1fr)]">
          <NovaAvatar size="lg" className="sm:size-28" />
          <div>
            <h2 className="text-3xl sm:text-4xl">{t("web.feat.nova.t")}</h2>
            <p className="mt-4 max-w-3xl text-lg leading-relaxed text-muted-foreground">
              {t("web.feat.nova.d")}
            </p>
            <ul className="mt-6 flex flex-wrap gap-2">
              {LABELS.map((tone, n) => (
                <li
                  key={tone}
                  className={`rounded-full px-3.5 py-1.5 text-sm font-semibold ${tone}`}
                >
                  {t(`web.feat.lab.${n as 0 | 1 | 2 | 3 | 4 | 5}`)}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <section className="page-container section-space">
        <div className="rounded-3xl border border-border bg-card p-7 shadow-panel sm:p-10">
          <h2 className="text-3xl">{t("web.feat.not.t")}</h2>
          <p className="mt-3 text-lg text-muted-foreground">{t("web.feat.not.d")}</p>
          <ul className="mt-6 grid gap-3">
            {([0, 1, 2] as const).map((n) => (
              <li key={n} className="flex items-start gap-3 text-base leading-relaxed">
                <X className="mt-1 size-5 text-muted-foreground" aria-hidden />
                {t(`web.feat.not.${n}`)}
              </li>
            ))}
          </ul>
          <p className="mt-6 max-w-3xl text-base leading-relaxed text-muted-foreground">
            {t("web.feat.not.after")}
          </p>
          <TrialButton className="mt-8" />
        </div>
      </section>
      <ClosingCta />
    </SiteLayout>
  );
}
