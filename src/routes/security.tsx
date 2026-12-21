import { createFileRoute, Link } from "@tanstack/react-router";
import {
  ArrowRight,
  Check,
  FileCheck2,
  Gauge,
  History,
  KeyRound,
  Layers,
  Link2,
  ShieldCheck,
  Users,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { ClosingCta, PageIntro, SiteLayout } from "@/components/public/site-layout";
import { readLocale, useI18n } from "@/lib/i18n";
import { translate } from "@/lib/i18n/messages";
import { supportMailto } from "@/lib/legal";
import { pageHead } from "@/lib/page-head";

export const Route = createFileRoute("/security")({
  head: () => {
    const l = readLocale();
    return pageHead(translate(l, "web.sec.head.t"), translate(l, "web.sec.head.d"), "/security");
  },
  component: Security,
});

const CARDS = [ShieldCheck, Layers, Users, Link2, KeyRound, FileCheck2, History, Gauge] as const;
const FOUR = [0, 1, 2, 3] as const;

function Security() {
  const { t } = useI18n();
  const mailto = supportMailto();
  return (
    <SiteLayout>
      <PageIntro
        label={t("web.nav.security")}
        title={t("web.sec.title")}
        lead={t("web.sec.intro")}
      />

      <section className="page-container section-space">
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {CARDS.map((Icon, n) => (
            <li key={n} className="rounded-3xl border border-border bg-card p-6 shadow-panel">
              <span className="icon-well">
                <Icon className="size-5" aria-hidden />
              </span>
              <h2 className="mt-5 text-xl">
                {t(`web.sec.c.${n as 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7}.t`)}
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                {t(`web.sec.c.${n as 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7}.d`)}
              </p>
            </li>
          ))}
        </ul>
      </section>

      <section className="bg-surface">
        <div className="page-container section-space grid gap-5 lg:grid-cols-2">
          <article className="rounded-3xl border border-border bg-card p-7 shadow-panel sm:p-9">
            <h2 className="text-3xl">{t("web.sec.ai.t")}</h2>
            <ul className="mt-6 grid gap-3">
              {FOUR.map((n) => (
                <li key={n} className="flex items-start gap-3 text-base leading-relaxed">
                  <Check className="mt-1 size-5 text-primary" aria-hidden />
                  {t(`web.sec.ai.${n}`)}
                </li>
              ))}
            </ul>
          </article>
          <article className="rounded-3xl border border-border bg-card p-7 shadow-panel sm:p-9">
            <h2 className="text-3xl">{t("web.sec.priv.t")}</h2>
            <ul className="mt-6 grid gap-3">
              {FOUR.map((n) => (
                <li key={n} className="flex items-start gap-3 text-base leading-relaxed">
                  <Check className="mt-1 size-5 text-primary" aria-hidden />
                  {t(`web.sec.priv.${n}`)}
                </li>
              ))}
            </ul>
            <Button variant="outline" className="mt-7" asChild>
              <Link to="/privacy">
                {t("web.sec.priv.link")}
                <ArrowRight />
              </Link>
            </Button>
          </article>
        </div>
      </section>

      <section className="page-container section-space grid gap-5 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
        <article className="rounded-3xl bg-sun p-7 sm:p-9">
          <h2 className="text-2xl">{t("web.sec.honest.t")}</h2>
          <p className="mt-4 text-base leading-relaxed">{t("web.sec.honest.d")}</p>
        </article>
        <article className="rounded-3xl border border-border bg-card p-7 shadow-panel sm:p-9">
          <h2 className="text-2xl">{t("web.sec.report.t")}</h2>
          <p className="mt-4 text-base leading-relaxed text-muted-foreground">
            {t("web.sec.report.d")}
          </p>
          {mailto && (
            <Button variant="outline" className="mt-6" asChild>
              <a href={mailto}>{t("legal.nav.contact")}</a>
            </Button>
          )}
        </article>
      </section>
      <ClosingCta />
    </SiteLayout>
  );
}
