import { Link } from "@tanstack/react-router";
import { factKeyLabel } from "@/lib/fact-label";
import { useState } from "react";
import { researchFoundation, type ResearchTopic } from "@/lib/brain/research-foundation";
import type { FactRow } from "@/lib/fact-conflicts";
import { useI18n } from "@/lib/i18n";
import { Button } from "@/components/ui/button";
import { GrowthQuestion } from "@/components/app/growth-question";
import { Field } from "@/components/app/field";
import { INDUSTRY_FRAMEWORKS } from "@/lib/marketing-framework";

const SECTORS = INDUSTRY_FRAMEWORKS.filter((f) =>
  ["hospitality", "fitness", "saas_b2b", "ecommerce", "local_services"].includes(f.industry),
);
const SECTOR_LABEL = {
  hospitality: "ux.research.hospitality",
  fitness: "ux.research.fitness",
  saas_b2b: "ux.research.saas_b2b",
  ecommerce: "ux.research.ecommerce",
  local_services: "ux.research.local_services",
  healthcare: "ux.research.generic",
  professional_b2b: "ux.research.generic",
} as const;
const SECTOR_QUESTION = {
  hospitality: "ux.research.question.hospitality",
  fitness: "ux.research.question.fitness",
  saas_b2b: "ux.research.question.saas_b2b",
  ecommerce: "ux.research.question.ecommerce",
  local_services: "ux.research.question.local_services",
  healthcare: "ux.research.question",
  professional_b2b: "ux.research.question",
} as const;

const SOURCE_LABEL = {
  user: "account.profile.source.user",
  document: "account.profile.source.document",
  website: "account.profile.source.website",
  ai_assumption: "account.profile.source.ai_assumption",
} as const;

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
  const [sector, setSector] = useState("");
  const selected = SECTORS.find((f) => f.industry === sector);
  const question = selected
    ? `${t("ux.research.question")}\n\n${t(SECTOR_QUESTION[selected.industry])}`
    : t("ux.research.question");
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
                  row.state === "unknown"
                    ? "ux.brain.state.unknown"
                    : row.state === "known"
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
                    <span className="font-medium">{factKeyLabel(f.key, t)}: </span>
                    {f.value}
                    <p className="mt-1 text-xs text-muted-foreground">
                      {t("ux.research.source")}:{" "}
                      {f.source_type in SOURCE_LABEL
                        ? t(SOURCE_LABEL[f.source_type as keyof typeof SOURCE_LABEL])
                        : t("ux.research.sourceUnknown")}
                      {f.source_ref?.trim() ? ` · ${f.source_ref}` : ""}
                    </p>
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
            {row.conflicting && (
              <p className="mt-3 text-xs text-warning">{t("ux.research.conflict")}</p>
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
          <Field
            label={t("ux.research.sector")}
            hint={t("ux.research.sectorNote")}
            className="mb-3"
          >
            <select
              aria-label={t("ux.research.sector")}
              value={sector}
              onChange={(e) => setSector(e.target.value)}
              className="min-h-11 w-full rounded-md border border-input bg-background px-3 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <option value="">{t("ux.research.generic")}</option>
              {SECTORS.map((f) => (
                <option key={f.industry} value={f.industry}>
                  {t(SECTOR_LABEL[f.industry])}
                </option>
              ))}
            </select>
          </Field>
          <GrowthQuestion key={sector} compact initialQuestion={question} />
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
