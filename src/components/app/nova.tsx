import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { ArrowRight, Compass, MessageCircle } from "lucide-react";
import { NovaAvatar } from "@/components/app/nova-avatar";
import { Button } from "@/components/ui/button";
import { useI18n } from "@/lib/i18n";
import type { MessageKey } from "@/lib/i18n/messages";
import { useOrg } from "@/lib/org-context";
import { can } from "@/lib/permissions";
import {
  businessUnderstanding,
  GUIDED_AREAS,
  type Area,
  type GuidedArea,
} from "@/lib/business-understanding";
import { nextNovaKnowledgeArea } from "@/lib/nova";
import { useGuidedData } from "@/components/onboarding/guided";
import { conflictEventsOptions, openConflicts } from "@/components/app/business-understanding";
import type { SectionId } from "@/lib/onboarding/questions";

function knowledgeAreaName(area: Area, t: ReturnType<typeof useI18n>["t"]) {
  const guided = GUIDED_AREAS.includes(area.key as GuidedArea);
  return area.key === "horizon"
    ? t("ob.area.horizon")
    : guided
      ? t(`ob.section.${area.key}.title` as MessageKey)
      : ["website", "objectives", "budget"].includes(area.key)
        ? t(`gx.u.area.${area.key}` as MessageKey)
        : t(`account.field.${area.key}` as MessageKey);
}

/** One proactive, deterministic question from confirmed business knowledge; it costs no credits and saves nothing. */
function NovaKnowledgeQuestion() {
  const { t } = useI18n();
  const o = useOrg();
  const guided = useGuidedData();
  const events = useQuery(conflictEventsOptions(o.org?.id, o.workspace?.id));
  const area = useMemo(() => {
    if (!guided.data || !can(o.workspaceRole, "profile.confirm")) return null;
    const facts = guided.data.facts.flatMap((f) => (f.id ? [{ ...f, id: f.id }] : []));
    const areas = businessUnderstanding(
      guided.data.profile,
      facts,
      openConflicts(facts, events.data),
      guided.data.complete,
    );
    return nextNovaKnowledgeArea(areas);
  }, [guided.data, events.data, o.workspaceRole]);
  if (!area) return null;
  const name = knowledgeAreaName(area, t);
  const guidedArea = GUIDED_AREAS.includes(area.key as GuidedArea);
  const section = (area.key === "horizon" ? "ambitions" : area.key) as SectionId;
  return (
    <div className="mt-4 max-w-2xl rounded-xl border border-primary/20 bg-card/70 p-4">
      <p className="text-xs font-medium text-primary">{t("nova.questionLabel")}</p>
      <p className="mt-1 text-sm leading-relaxed">
        {t(`nova.question.${area.status}` as MessageKey, { area: name })}
      </p>
      <Button variant="outline" size="sm" className="mt-3" asChild>
        {guidedArea ? (
          <Link to="/app/onboarding" search={{ section }}>
            {t("nova.answer")}
            <ArrowRight />
          </Link>
        ) : (
          <Link to="/app/profile">
            {t("nova.review")}
            <ArrowRight />
          </Link>
        )}
      </Button>
    </div>
  );
}

/** Nova's welcome on Today. Both actions reuse the existing destinations and permission checks. */
export function NovaWelcome() {
  const { t } = useI18n();
  const o = useOrg();
  const ask = can(o.workspaceRole, "ai.use");
  const explore = can(o.workspaceRole, "profile.confirm");
  return (
    <section
      className="mb-8 flex flex-col gap-5 rounded-2xl border border-primary/15 bg-accent/35 p-5 shadow-xs sm:flex-row sm:items-start sm:p-6"
      aria-labelledby="nova-welcome-title"
    >
      <NovaAvatar size="lg" />
      <div className="min-w-0 flex-1">
        <p className="section-label mb-1">{t("nova.role")}</p>
        <h2 id="nova-welcome-title" className="text-xl font-semibold">
          {t("nova.welcomeTitle")}
        </h2>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted-foreground">
          {t("nova.welcomeBody")}
        </p>
        <NovaKnowledgeQuestion />
      </div>
      {(ask || explore) && (
        <div className="flex shrink-0 flex-wrap gap-2 sm:max-w-xs sm:justify-end">
          {ask && (
            <Button asChild>
              <Link to="/app/growth-officer">
                <MessageCircle />
                {t("nova.ask")}
              </Link>
            </Button>
          )}
          {explore && (
            <Button variant="outline" asChild>
              <Link to="/app/onboarding">
                <Compass />
                {t("nova.explore")}
                <ArrowRight />
              </Link>
            </Button>
          )}
        </div>
      )}
    </section>
  );
}

/** A quiet guide shown above the existing onboarding flow, without changing its state or persistence. */
export function NovaGuide() {
  const { t } = useI18n();
  return (
    <div className="mx-auto mb-8 flex max-w-4xl items-center gap-4 rounded-2xl border border-border bg-card p-4 shadow-xs">
      <NovaAvatar decorative />
      <div>
        <p className="text-sm font-semibold">{t("nova.guideTitle")}</p>
        <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{t("nova.guideBody")}</p>
      </div>
    </div>
  );
}
