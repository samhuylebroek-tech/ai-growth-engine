import { Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { ArrowUpRight } from "lucide-react";
import { useI18n } from "@/lib/i18n";
import type { MessageKey } from "@/lib/i18n/messages";
import { useOrg } from "@/lib/org-context";
import { growthDb } from "@/lib/pending-schema";
import type { FactRow } from "@/lib/fact-conflicts";
import type { ProfileLike } from "@/lib/business-understanding";
import {
  brainOverview,
  brainProgress,
  type BrainCounts,
  type BrainSectionKey,
  type BrainState,
} from "@/lib/brain/overview";
import { cn } from "@/lib/utils";

const TONE: Record<BrainState, string> = {
  known: "border-success/30 bg-success/10 text-success",
  review: "border-warning/30 bg-warning/10 text-warning",
  missing: "border-border bg-muted text-muted-foreground",
  unknown: "border-border bg-muted text-muted-foreground",
};

type Dest =
  | {
      to: "/app/onboarding";
      section?: "basics" | "documents" | "customers" | "constraints" | "ambitions";
    }
  | { to: "/app/competitors" | "/app/seo" | "/app/documents" | "/app/goals" }
  | { to: null };
const DEST: Record<BrainSectionKey, Dest> = {
  profile: { to: "/app/onboarding", section: "basics" },
  offerings: { to: "/app/onboarding", section: "basics" },
  audiences: { to: "/app/onboarding", section: "customers" },
  icp: { to: "/app/onboarding", section: "customers" },
  region: { to: "/app/onboarding", section: "constraints" },
  market: { to: "/app/onboarding", section: "basics" },
  competitors: { to: "/app/competitors" },
  website: { to: "/app/seo" },
  documents: { to: "/app/documents" },
  goals: { to: "/app/goals" },
  facts: { to: null },
};

/** Workspace record counts under the caller's RLS; a failed read stays null (unknown), never zero. */
function useBrainCounts(org: string | undefined, ws: string | undefined) {
  return useQuery({
    queryKey: ["brain-counts", org, ws],
    enabled: !!org && !!ws,
    queryFn: async (): Promise<BrainCounts> => {
      const count = async (table: "documents" | "competitors" | "growth_goals" | "seo_audits") => {
        const r = await growthDb
          .from(table)
          .select("id", { count: "exact", head: true })
          .eq("org_id", org!)
          .eq("workspace_id", ws!);
        return r.error ? null : (r.count ?? null);
      };
      const [documents, competitors, goals, websiteChecks] = await Promise.all([
        count("documents"),
        count("competitors"),
        count("growth_goals"),
        count("seo_audits"),
      ]);
      return { documents, competitors, goals, websiteChecks };
    },
  });
}

/** Company brain overview: what Upnova knows per section, where it came from, and where to complete it. */
export function BrainMap({
  profile,
  facts,
  complete,
}: {
  profile: ProfileLike | null | undefined;
  facts: readonly FactRow[];
  complete: boolean;
}) {
  const { t } = useI18n();
  const o = useOrg();
  const counts = useBrainCounts(o.org?.id, o.workspace?.id);
  const c: BrainCounts = counts.data ?? {
    documents: null,
    competitors: null,
    goals: null,
    websiteChecks: null,
  };
  const sections = brainOverview(profile, facts, complete, c);
  const progress = brainProgress(sections);
  const pct = Math.round((progress.known / progress.total) * 100);
  return (
    <section
      aria-labelledby="brain-title"
      className="mb-8 rounded-2xl border border-border bg-card p-5 md:p-6"
    >
      <div className="grid gap-4 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-end">
        <div className="min-w-0">
          <h2 id="brain-title" className="font-display text-lg font-semibold">
            {t("ux.brain.title")}
          </h2>
          <p className="mt-1 max-w-2xl text-sm text-muted-foreground">{t("ux.brain.intro")}</p>
        </div>
        <div className="min-w-48">
          <p className="text-sm font-medium">
            {t("ux.brain.progress", { k: progress.known, n: progress.total })}
          </p>
          <div
            role="progressbar"
            aria-label={t("ux.brain.progressLabel")}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={pct}
            className="mt-2 h-2 overflow-hidden rounded-full bg-muted"
          >
            <div className="h-full rounded-full bg-primary" style={{ width: `${pct}%` }} />
          </div>
        </div>
      </div>
      <p className="mt-4 text-xs text-muted-foreground">{t("ux.brain.legend")}</p>
      <ul className="mt-4 grid gap-3 md:grid-cols-2 xl:grid-cols-3">
        {sections.map((s) => {
          const d = DEST[s.key];
          const body = (
            <>
              <div className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-2">
                <span className="min-w-0 text-sm font-medium">
                  {t(`ux.brain.s.${s.key}` as MessageKey)}
                </span>
                <span
                  className={cn(
                    "shrink-0 rounded-full border px-2 py-0.5 text-xs font-medium",
                    TONE[s.state],
                  )}
                >
                  {t(`ux.brain.state.${s.state}` as MessageKey)}
                </span>
              </div>
              <span className="text-xs text-muted-foreground">
                {t(`ux.brain.s.${s.key}Body` as MessageKey)}
              </span>
              <span className="mt-auto flex flex-wrap gap-x-3 gap-y-1 pt-1 text-xs text-muted-foreground">
                <span>{t("ux.brain.prov.confirmed", { n: s.provenance.confirmed })}</span>
                <span>{t("ux.brain.prov.external", { n: s.provenance.external })}</span>
                <span>{t("ux.brain.prov.ai", { n: s.provenance.ai })}</span>
                {s.records > 0 && <span>{t("ux.brain.records", { n: s.records })}</span>}
              </span>
              <span className="mt-1 inline-flex items-center gap-1 text-xs font-medium text-primary">
                {t(d.to === null || s.state === "known" ? "ux.brain.fix" : "ux.brain.add")}
                <ArrowUpRight className="h-3.5 w-3.5" aria-hidden />
              </span>
            </>
          );
          const cls =
            "flex h-full flex-col gap-2 rounded-xl border border-border bg-background p-4 transition-colors";
          return (
            <li key={s.key}>
              {d.to === null ? (
                <a
                  href="#facts"
                  className={cn(
                    cls,
                    "hover:border-primary/50 focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring",
                  )}
                >
                  {body}
                </a>
              ) : (
                <Link
                  to={d.to}
                  {...(d.to === "/app/onboarding" && "section" in d && d.section
                    ? { search: { section: d.section } }
                    : {})}
                  aria-label={`${t(`ux.brain.s.${s.key}` as MessageKey)} — ${t(s.state === "known" ? "ux.brain.fix" : "ux.brain.add")}`}
                  className={cn(
                    cls,
                    "hover:border-primary/50 focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring",
                  )}
                >
                  {body}
                </Link>
              )}
            </li>
          );
        })}
      </ul>
    </section>
  );
}
