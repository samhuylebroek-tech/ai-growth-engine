import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ClosingCta, SiteLayout } from "@/components/public/site-layout";
import { SECTORS } from "@/components/public/site-data";
import { useI18n, readLocale } from "@/lib/i18n";
import { pageHead } from "@/lib/page-head";
import { translate } from "@/lib/i18n/messages";

export const Route = createFileRoute("/sectors")({
  head: () => {
    const l = readLocale();
    return pageHead(translate(l, "sectors.title"), translate(l, "sectors.head.d"), "/sectors");
  },
  component: Sectors,
});

function Sectors() {
  const { t } = useI18n();
  return (
    <SiteLayout>
      <div className="site-wash">
        <section className="mx-auto max-w-7xl px-5 py-14 md:px-10 md:py-20">
          <p className="section-label text-primary">{t("sectors.nav")}</p>
          <h1 className="mt-4 max-w-3xl text-4xl leading-[1.08] sm:text-5xl lg:text-6xl">
            {t("sectors.title")}
          </h1>
          <p className="mt-5 max-w-2xl text-lg leading-relaxed text-muted-foreground">
            {t("sectors.intro")}
          </p>
          <ul className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {SECTORS.map(({ key, Icon }) => (
              <li
                key={key}
                className="flex flex-col rounded-3xl border border-border bg-card p-6 shadow-panel"
              >
                <span className="flex size-11 items-center justify-center rounded-xl bg-accent text-accent-foreground">
                  <Icon className="size-5" aria-hidden />
                </span>
                <h2 className="mt-5 text-xl">{t(`sectors.${key}.n`)}</h2>
                <p className="section-label mt-4">{t("sectors.goal")}</p>
                <p className="mt-1 font-medium">{t(`sectors.${key}.g`)}</p>
                <p className="section-label mt-4">{t("sectors.help")}</p>
                <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
                  {t(`sectors.${key}.h`)}
                </p>
                <p className="mt-auto pt-5 text-2xs text-muted-foreground">{t("sectors.label")}</p>
              </li>
            ))}
          </ul>
          <div className="mt-12">
            <Button size="lg" className="h-auto min-h-12 whitespace-normal" asChild>
              <Link to="/auth" search={{ redirect: undefined, mode: "signup" }}>
                {t("sectors.cta")}
                <ArrowRight />
              </Link>
            </Button>
          </div>
        </section>
      </div>
      <ClosingCta />
    </SiteLayout>
  );
}
