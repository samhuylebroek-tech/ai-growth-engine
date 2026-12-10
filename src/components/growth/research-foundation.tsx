import { Link } from "@tanstack/react-router";
import { researchFoundation, type ResearchTopic } from "@/lib/brain/research-foundation";
import type { FactRow } from "@/lib/fact-conflicts";
import { useI18n } from "@/lib/i18n";
import { Button } from "@/components/ui/button";
import { GrowthQuestion } from "@/components/app/growth-question";

const SECTION: Record<ResearchTopic, "basics" | "customers" | "constraints"> = {
  offering: "basics",
  audience: "customers",
  region: "constraints",
  positioning: "basics",
};
const LABEL = {
  offering: "ux.brain.s.offerings",
  audience: "ux.brain.s.audiences",
  region: "ux.brain.s.region",
  positioning: "ux.brain.s.market",
} as const;

/** An actionable bridge from confirmed business knowledge to research and existing strategy work. */
export function ResearchFoundation({ facts }: { facts: readonly FactRow[] }) {
  const { t } = useI18n();
  return (
    <section
      aria-labelledby="research-foundation-title"
      className="mb-8 rounded-2xl border border-border bg-card p-5 sm:p-6"
    >
      <h2 id="research-foundation-title" className="font-display text-lg font-semibold">
        {t("ux.research.title")}
      </h2>
      <p className="mt-2 max-w-3xl text-sm text-muted-foreground">{t("ux.research.intro")}</p>
      <ul className="mt-5 grid gap-3 md:grid-cols-2">
        {researchFoundation(facts, true).map((row) => (
          <li key={row.key} className="min-w-0 rounded-xl border border-border bg-background p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-sm font-semibold">{t(LABEL[row.key])}</h3>
              <span className="text-xs text-muted-foreground">
                {t(
                  row.state === "known"
                    ? "ux.brain.state.known"
                    : row.state === "review"
                      ? "ux.brain.state.review"
                      : "ux.brain.state.missing",
                )}
              </span>
            </div>
            {row.confirmed.length ? (
              <ul className="mt-3 space-y-2 text-sm">
                {row.confirmed.slice(0, 3).map((f) => (
                  <li key={f.id} className="break-words">
                    <span className="font-medium">{f.key}: </span>
                    {f.value}
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-3 text-sm text-muted-foreground">{t("ux.research.missing")}</p>
            )}
            {row.pending.length > 0 && (
              <p className="mt-3 text-xs text-muted-foreground">
                {t("ux.research.pending", { n: row.pending.length })}
              </p>
            )}
            <div className="mt-3 flex flex-wrap gap-2">
              <Button variant="outline" className="min-h-11" asChild>
                <Link to="/app/onboarding" search={{ section: SECTION[row.key] }}>
                  {t("ux.research.complete")}
                </Link>
              </Button>
              {(row.confirmed.length > 0 || row.pending.length > 0) && (
                <Button variant="ghost" className="min-h-11" asChild>
                  <Link to="/app/profile">{t("ux.research.sources")}</Link>
                </Button>
              )}
            </div>
          </li>
        ))}
      </ul>
      <div className="mt-5 grid gap-6 border-t border-border pt-5 lg:grid-cols-2">
        <div>
          <h3 className="text-sm font-semibold">{t("ux.research.ask")}</h3>
          <p className="mb-3 mt-2 text-sm text-muted-foreground">{t("ux.research.note")}</p>
          <GrowthQuestion compact initialQuestion={t("ux.research.question")} />
        </div>
        <div className="space-y-3">
          <h3 className="text-sm font-semibold">{t("ux.research.strategy")}</h3>
          <p className="text-sm text-muted-foreground">{t("ux.research.strategyNote")}</p>
          <div className="flex flex-wrap gap-2">
            <Button className="min-h-11" asChild>
              <Link to="/app/goals">{t("ux.research.goals")}</Link>
            </Button>
            <Button variant="outline" className="min-h-11" asChild>
              <Link to="/app/competitors">{t("ux.research.competitors")}</Link>
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
}
