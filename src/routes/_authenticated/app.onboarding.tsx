import { refreshGrowthJourney } from "@/lib/growth-refresh";
import { caughtErrorText, serverErrorText } from "@/lib/server-error";
import { SERVER_MESSAGES } from "@/lib/i18n/server-messages";
import { parseRateLimit } from "@/lib/rate-limit";
import { readLocale, useI18n } from "@/lib/i18n";
import { HelpHint, PageHelp } from "@/components/app/help";
import { translate } from "@/lib/i18n/messages";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { z } from "zod";
import { useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { ArrowRight, Check, Globe2, Loader2, Pencil, Sparkles, X, Bookmark } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { useOrg } from "@/lib/org-context";
import { can } from "@/lib/permissions";
import { discoverBusiness } from "@/lib/ai.functions";
import {
  DISCOVERY_FIELDS,
  DiscoverySchema,
  type Discovery,
  type DiscoveryFact,
} from "@/lib/discovery";
import { pageHead } from "@/lib/page-head";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { StatusChip } from "@/components/app/status";
import {
  GuidedOverview,
  SectionForm,
  UnderstandingSummary,
  useGuidedData,
} from "@/components/onboarding/guided";
import { SECTIONS, type SectionId } from "@/lib/onboarding/questions";
import { GrowthJourney } from "@/components/growth/growth-journey";
import { PlanLaunch } from "@/components/onboarding/plan-launch";
import { ensureSetupGoal, setupNumbers, type SetupGoal } from "@/lib/onboarding/goal";
import { useWorkspaceDraft } from "@/components/onboarding/use-workspace-draft";
import { DraftNotice } from "@/components/onboarding/draft-status";
import { DocumentsWorkspace } from "@/components/documents/workspace";
import { NovaGuide } from "@/components/app/nova";
import { readFactPages } from "@/lib/facts-read";
import {
  confirmedDiscoveryFacts,
  discoverySource,
  type OriginalFactSource,
} from "@/lib/onboarding/discovery-draft";

type Step = "basics" | "documents" | SectionId | "summary" | "plan";
const STEPS: readonly string[] = ["basics", "documents", ...SECTIONS, "summary", "plan"];
export const Route = createFileRoute("/_authenticated/app/onboarding")({
  validateSearch: (
    s: Record<string, unknown>,
  ): {
    section?: Step;
    goal?: string;
    start?: true;
  } => ({
    ...(s["start"] === true || s["start"] === "1" || s["start"] === 1
      ? { start: true as const }
      : {}),
    ...(typeof s["section"] === "string" && STEPS.includes(s["section"])
      ? { section: s["section"] as Step }
      : {}),
    ...(typeof s["goal"] === "string" && z.guid().safeParse(s["goal"]).success
      ? { goal: s["goal"] }
      : {}),
  }),
  head: () =>
    pageHead(
      translate(readLocale(), "account.discovery.headTitle"),
      translate(readLocale(), "account.discovery.headDescription"),
    ),
  component: Onboarding,
});

/**
 * First visit: website and basic details, then the guided questions. Afterwards the page opens on the overview of
 * steps; `?section=` opens one step or the summary. Keyed by business so drafts never cross businesses.
 */
function Onboarding() {
  const { t } = useI18n();
  const { section } = Route.useSearch();
  // The first step shows its own progress and the overview needs none, so the three-part bar appears from the plan on.
  if (!section || section === "basics")
    return (
      <div className="space-y-6">
        <OnboardingContent />
      </div>
    );
  return (
    <div className="space-y-6">
      <header className="mx-auto max-w-4xl border-b border-border pb-6">
        <ol aria-label={t("account.discovery.progress")} className="grid grid-cols-3 gap-2 text-xs">
          {(["business", "plan", "later"] as const).map((item, index) => (
            <li
              key={item}
              aria-current={(section === "plan" ? index === 1 : index === 2) ? "step" : undefined}
              className="border-t-2 border-border pt-3 aria-[current=step]:border-primary aria-[current=step]:font-semibold aria-[current=step]:text-primary"
            >
              {index + 1}. {t(`gx.setup.${item}`)}
            </li>
          ))}
        </ol>
      </header>
      <OnboardingContent />
    </div>
  );
}
function OnboardingContent() {
  const { t } = useI18n();
  const o = useOrg();
  const { section, goal, start } = Route.useSearch();
  const data = useGuidedData();
  const scope = `${o.org?.id ?? ""}:${o.workspace?.id ?? ""}`;
  if (section === "basics") return <BasicsFlow key={scope} />;
  if (section === "documents")
    return (
      <div key={scope} className="mx-auto max-w-4xl space-y-5">
        <DocumentsWorkspace />
        <div className="flex flex-wrap justify-between gap-3">
          <Button variant="outline" asChild>
            <Link to="/app/onboarding" search={{ section: "basics", ...(goal ? { goal } : {}) }}>
              {t("ux.ob.back")}
            </Link>
          </Button>
          <Button asChild>
            <Link to="/app/onboarding" search={{ section: "customers", ...(goal ? { goal } : {}) }}>
              {t("ux.ob.continue")}
              <ArrowRight />
            </Link>
          </Button>
        </div>
      </div>
    );
  if (section === "plan")
    return (
      <PlanLaunch
        key={`${scope}:${goal ?? "main"}`}
        {...(goal ? { goalId: goal } : {})}
        autoStart={start === true}
      />
    );
  if (data.isPending)
    return (
      <p role="status" className="mx-auto max-w-3xl py-10 text-sm text-muted-foreground">
        <Loader2 className="mr-2 inline h-4 w-4 animate-spin" />
        {t("ob.loading")}
      </p>
    );
  if (data.isError || !data.data)
    return (
      <div role="alert" className="mx-auto max-w-3xl space-y-3 py-10 text-sm">
        <p className="text-destructive">{t("ob.readFailed")}</p>
        <Button variant="outline" onClick={() => void data.refetch()}>
          {t("lead.retry")}
        </Button>
      </div>
    );
  // Only editors can save the basics, so everyone else opens the read-only overview instead of a form they cannot use.
  const startHere =
    !data.data.profile?.onboarding_completed_at && can(o.workspaceRole, "profile.confirm");
  if (!section)
    return (
      <>
        <NovaGuide />
        {startHere ? (
          <BasicsFlow key={scope} />
        ) : (
          <GuidedOverview key={scope} data={data.data} {...(goal ? { goalId: goal } : {})} />
        )}
      </>
    );
  if (section === "summary")
    return (
      <div key={scope}>
        <NovaGuide />
        <UnderstandingSummary data={data.data} />
        <div className="mx-auto mt-6 max-w-3xl space-y-3">
          <p className="text-sm text-muted-foreground">{t("ux.ob.analysisNote")}</p>
          <div className="flex flex-wrap gap-3">
            <Button asChild>
              <Link to="/app/intelligence">
                {t("ux.ob.analysis")}
                <ArrowRight />
              </Link>
            </Button>
            <Button variant="outline" asChild>
              <Link to="/app/onboarding" search={{ section: "plan", ...(goal ? { goal } : {}) }}>
                {t("ux.ob.plan")}
              </Link>
            </Button>
          </div>
          <GrowthJourney />
        </div>
      </div>
    );
  return (
    <>
      <NovaGuide />
      <SectionForm
        key={`${scope}:${section}`}
        section={section}
        data={data.data}
        {...(goal ? { goalId: goal } : {})}
      />
    </>
  );
}
type ReviewFact = DiscoveryFact & {
  accepted: boolean;
  original: OriginalFactSource | null;
};
const basicsDraft = z.object({
  step: z.enum(["website", "review", "goals"]),
  website: z.string().max(4000),
  facts: z
    .array(
      DiscoverySchema.shape.facts.element.extend({
        accepted: z.boolean(),
        value: z.string().max(20000),
        original: z
          .object({
            id: z.guid(),
            value: z.string().max(20000),
            source_type: z.string().max(40),
            source_ref: z.string().max(4000).nullable(),
          })
          .nullable()
          .optional()
          .default(null),
      }),
    )
    .max(30),
  suggestions: DiscoverySchema.shape.suggestions,
  choices: z.record(z.string(), z.enum(["accepted", "saved", "rejected"])),
  goals: z.string(),
  budget: z.string(),
  first: z.object({ title: z.string(), metric: z.string(), target: z.string(), due: z.string() }),
  sources: z.array(z.string()),
  moreReview: z.boolean(),
  goalAttempt: z.object({ id: z.string(), fingerprint: z.string() }).nullable(),
});
const GOAL_CHOICES = [
  "gx.goal.customers",
  "gx.goal.enquiries",
  "gx.goal.sales",
  "gx.goal.known",
  "gx.goal.loyal",
] as const;
const list = (text: string) =>
  text
    .split("\n")
    .map((x) => x.trim())
    .filter(Boolean)
    .slice(0, 30);

function BasicsFlow() {
  const { t } = useI18n();
  const o = useOrg();
  const navigate = useNavigate();
  const qc = useQueryClient();
  const discover = useServerFn(discoverBusiness);
  const [step, setStep] = useState<"website" | "review" | "goals">("website");
  const [website, setWebsite] = useState("");
  const [facts, setFacts] = useState<ReviewFact[]>([]);
  const [suggestions, setSuggestions] = useState<Discovery["suggestions"]>([]);
  const [choices, setChoices] = useState<Record<number, "accepted" | "saved" | "rejected">>({});
  const [goals, setGoals] = useState("");
  const [budget, setBudget] = useState("");
  const [first, setFirst] = useState({ title: "", metric: "", target: "", due: "" });
  const [alreadyCompleted, setAlreadyCompleted] = useState(false);
  const goalAttempt = useRef<{ id: string; fingerprint: string } | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [sources, setSources] = useState<string[]>([]);
  const [moreReview, setMoreReview] = useState(false);
  const [profileLoading, setProfileLoading] = useState(true);
  const [profileError, setProfileError] = useState(false);
  const [profileRetry, setProfileRetry] = useState(0);
  const [profileRevision, setProfileRevision] = useState("");
  const editable = can(o.workspaceRole, "profile.confirm");
  const stepIndex = step === "website" ? 0 : step === "review" ? 1 : 2;
  useEffect(() => {
    if (!o.workspace || !o.org) return;
    let active = true;
    setProfileLoading(true);
    setProfileError(false);
    Promise.all([
      Promise.resolve(
        supabase
          .from("business_profiles")
          .select("*")
          .eq("org_id", o.org.id)
          .eq("workspace_id", o.workspace.id)
          .maybeSingle(),
      ),
      readFactPages((cursor, size) => {
        const page = supabase
          .from("business_facts")
          .select("id,key,value,source_type,source_ref,confidence,verified,created_at")
          .eq("org_id", o.org?.id ?? "")
          .eq("workspace_id", o.workspace?.id ?? "")
          .eq("verified", true)
          .in(
            "key",
            DISCOVERY_FIELDS.flatMap((field) => [field.key, field.label]),
          )
          .order("id")
          .limit(size);
        return cursor ? page.gt("id", cursor) : page;
      }),
    ])
      .then(([{ data, error }, knownFacts]) => {
        if (!active) return;
        if (error || !knownFacts.complete) {
          setProfileError(true);
          return;
        }
        setFacts(confirmedDiscoveryFacts(data, knownFacts.rows));
        if (!data) return;
        setProfileRevision(data.updated_at);
        setAlreadyCompleted(!!data.onboarding_completed_at);
        setWebsite(data.website ?? "");
        setGoals(Array.isArray(data.objectives) ? data.objectives.join("\n") : "");
        setBudget(data.monthly_budget_eur ? data.monthly_budget_eur.toString() : "");
      })
      .catch(() => {
        if (active) setProfileError(true);
      })
      .finally(() => {
        if (active) setProfileLoading(false);
      });
    return () => {
      active = false;
    };
  }, [o.org?.id, o.workspace?.id, profileRetry]);

  const basicsValue = {
    step,
    website,
    facts,
    suggestions,
    choices,
    goals,
    budget,
    first,
    sources,
    moreReview,
    goalAttempt: goalAttempt.current,
  };
  const draft = useWorkspaceDraft({
    name: "basics",
    baseline: profileRevision,
    ready: !profileLoading && !profileError,
    editable,
    value: basicsValue,
    restore: (payload) => {
      const d = basicsDraft.parse(payload);
      setStep(d.step);
      setWebsite(d.website);
      setFacts(d.facts);
      setSuggestions(d.suggestions);
      setChoices(d.choices);
      setGoals(d.goals);
      setBudget(d.budget);
      setFirst(d.first);
      setSources(d.sources);
      setMoreReview(d.moreReview);
      goalAttempt.current = d.goalAttempt;
    },
  });

  async function analyze(e: React.FormEvent) {
    e.preventDefault();
    if (!o.workspace || busy || !editable) return;
    if (!(await draft.flush())) return;
    setBusy(true);
    setError("");
    try {
      const url = /^https?:\/\//i.test(website) ? website : `https://${website}`;
      const result = await discover({ data: { workspaceId: o.workspace.id, url } });
      if (!result.ok) {
        // Known refusals are shown in the person's language; anything else is technical and stays in the console.
        if (result.error in SERVER_MESSAGES || parseRateLimit(result.error))
          setError(serverErrorText(result.error));
        else {
          console.error(`[discovery] ${result.error}`);
          setError(t("account.discovery.unreachable"));
        }
        return;
      }
      setWebsite(url);
      setFacts(result.data.facts.map((f) => ({ ...f, accepted: false, original: null })));
      setSuggestions(result.data.suggestions);
      setSources(result.data.sources);
      setChoices({});
      setStep("review");
      toast.success(t("account.discovery.complete", { credits: result.data.credits }));
    } catch {
      setError(t("account.discovery.failed"));
    } finally {
      setBusy(false);
    }
  }
  function manual() {
    if (!facts.length)
      setFacts(
        DISCOVERY_FIELDS.map((f) => ({
          key: f.key,
          value: "",
          confidence: 1,
          source: "",
          provenance: "assumption",
          accepted: false,
          original: null,
        })),
      );
    setStep("review");
  }
  function update(key: DiscoveryFact["key"], patch: Partial<ReviewFact>) {
    setFacts((current) => current.map((f) => (f.key === key ? { ...f, ...patch } : f)));
  }
  async function saveSuggestion(index: number) {
    const suggestion = suggestions[index];
    if (!suggestion || !o.org || !o.workspace || choices[index] === "saved") return;
    setChoices((c) => ({ ...c, [index]: "saved" }));
    const { error } = await supabase.from("business_facts").insert({
      org_id: o.org.id,
      workspace_id: o.workspace.id,
      key: `Opportunity: ${suggestion.title}`,
      value: suggestion.value,
      source_type: "ai_assumption",
      source_ref: suggestion.source || website,
      confidence: suggestion.confidence,
      verified: false,
    });
    if (error) {
      setChoices((c) => {
        const next = { ...c };
        delete next[index];
        return next;
      });
      toast.error(t("account.discovery.saveOpportunityFailed"));
      return;
    }
    toast.success(t("account.discovery.opportunitySaved"));
    void qc.invalidateQueries({ queryKey: ["profile"] });
    void refreshGrowthJourney(qc, o.org.id, o.workspace.id);
  }
  async function confirm() {
    if (!o.org || !o.workspace || busy || !editable) return;
    if (!(await draft.flush())) return;
    const numbers = setupNumbers(budget, first.target);
    if (!numbers || (!alreadyCompleted && !goals.trim() && !first.title.trim())) {
      setError(t("mp.invalid"));
      return;
    }
    const accepted = facts.filter((f) => f.accepted && f.value.trim());
    if (!accepted.length) {
      setError(t("account.discovery.confirmOne"));
      setStep("review");
      return;
    }
    setBusy(true);
    setError("");
    try {
      const values = Object.fromEntries(accepted.map((f) => [f.key, f.value]));
      const profile = {
        website: website || null,
        description: values["description"] || null,
        industry: values["industry"] || null,
        business_model: values["business_model"] || null,
        offerings: list(values["offerings"] ?? ""),
        audiences: list(values["audiences"] ?? ""),
        markets: list(values["markets"] ?? ""),
        competitors: list(values["competitors"] ?? ""),
        objectives: list(goals),
        monthly_budget_eur: numbers.monthly,
      };
      const rows = accepted.map((f) => ({
        org_id: o.org?.id ?? "",
        workspace_id: o.workspace?.id ?? "",
        key: DISCOVERY_FIELDS.find((x) => x.key === f.key)?.label ?? f.key,
        value: f.value,
        verified: true,
        ...discoverySource(f),
        confidence: f.confidence,
      }));
      const acceptedSuggestions = suggestions
        .filter((_, i) => choices[i] === "accepted")
        .map((s) => ({
          org_id: o.org?.id ?? "",
          workspace_id: o.workspace?.id ?? "",
          key: `Opportunity: ${s.title}`,
          value: s.value,
          verified: false,
          source_type: "ai_assumption" as const,
          source_ref: s.source || website,
          confidence: s.confidence,
        }));
      const { error: saveError } = await supabase.rpc("confirm_business_profile", {
        _workspace: o.workspace.id,
        _profile: profile,
        _facts: [...rows, ...acceptedSuggestions],
      });
      if (saveError) throw new Error(t("account.discovery.saveFailedAtomic"));
      const refreshed = await supabase
        .from("business_profiles")
        .select("updated_at")
        .eq("org_id", o.org.id)
        .eq("workspace_id", o.workspace.id)
        .single();
      if (refreshed.error) throw new Error(t("account.discovery.saveFailed"));
      const confirmedRevision = refreshed.data.updated_at;
      setProfileRevision(confirmedRevision);
      if (!(await draft.flush(basicsValue, confirmedRevision)))
        throw new Error(t("ux.ob.draft.failed"));
      const goalTitle = first.title.trim() || (!alreadyCompleted ? (list(goals)[0] ?? "") : "");
      let goalId: string | undefined;
      if (goalTitle) {
        const existing = await supabase
          .from("growth_goals")
          .select("id", { count: "exact", head: true })
          .eq("org_id", o.org.id)
          .eq("workspace_id", o.workspace.id)
          .eq("priority", "primary")
          .neq("status", "archived");
        if (existing.error || existing.count === null)
          throw new Error(t("account.discovery.goalFailed"));
        const fields = {
          org_id: o.org.id,
          workspace_id: o.workspace.id,
          title: goalTitle.slice(0, 200),
          objective: "other",
          metric: first.metric.trim().slice(0, 120),
          target: numbers.goalTarget,
          due_date: first.due || null,
        };
        const fingerprint = JSON.stringify(fields);
        if (!goalAttempt.current || goalAttempt.current.fingerprint !== fingerprint)
          goalAttempt.current = { id: crypto.randomUUID(), fingerprint };
        if (
          !(await draft.flush(
            { ...basicsValue, goalAttempt: goalAttempt.current },
            confirmedRevision,
          ))
        )
          throw new Error(t("ux.ob.draft.failed"));
        const id = goalAttempt.current.id;
        // Preserve priority on retries: once the row exists, the primary-goal count has changed.
        const persisted = await supabase
          .from("growth_goals")
          .select("id,org_id,workspace_id,title,objective,metric,target,due_date,priority")
          .eq("id", id)
          .eq("org_id", o.org.id)
          .eq("workspace_id", o.workspace.id)
          .maybeSingle();
        if (persisted.error) throw new Error(t("account.discovery.goalFailed"));
        const input: SetupGoal = {
          ...fields,
          id,
          priority:
            persisted.data?.priority === "primary" || (existing.count === 0 && !persisted.data)
              ? "primary"
              : "secondary",
        };
        goalId = await ensureSetupGoal(input, {
          read: async () => {
            const r = await supabase
              .from("growth_goals")
              .select("id,org_id,workspace_id,title,objective,metric,target,due_date,priority")
              .eq("id", id)
              .eq("org_id", o.org?.id ?? "")
              .eq("workspace_id", o.workspace?.id ?? "")
              .maybeSingle();
            if (r.error) throw new Error(t("account.discovery.goalFailed"));
            return r.data
              ? {
                  ...r.data,
                  target: r.data.target === null ? null : Number(r.data.target),
                  priority: r.data.priority === "primary" ? "primary" : "secondary",
                }
              : null;
          },
          insert: async (row) => {
            const r = await supabase.from("growth_goals").insert(row);
            if (r.error) throw r.error;
          },
        });
      }
      await qc.invalidateQueries();
      toast.success(
        t(goalId ? "account.discovery.profileGoalSaved" : "account.discovery.profileSaved"),
      );
      navigate({
        to: "/app/onboarding",
        search: { section: "plan", ...(goalId ? { goal: goalId, start: true as const } : {}) },
      });
    } catch (e) {
      setError(caughtErrorText(e, t("account.discovery.saveFailed")));
    } finally {
      setBusy(false);
    }
  }

  if (profileLoading || (draft.status === "loading" && !profileError))
    return (
      <p role="status" className="mx-auto max-w-3xl py-10 text-sm text-muted-foreground">
        {t("ob.loading")}
      </p>
    );
  if (profileError)
    return (
      <div role="alert" className="mx-auto max-w-3xl space-y-3 py-10 text-sm">
        <p className="text-destructive">{t("ob.readFailed")}</p>
        <Button variant="outline" onClick={() => setProfileRetry((value) => value + 1)}>
          {t("lead.retry")}
        </Button>
      </div>
    );
  if (editable && !draft.loaded)
    return (
      <div className="mx-auto max-w-4xl">
        <DraftNotice status={draft.status} save={draft.flush} />
      </div>
    );
  return (
    <div className="mx-auto max-w-4xl">
      {editable && <DraftNotice status={draft.status} save={draft.flush} />}
      <div className="mb-8">
        <p className="flex items-center justify-between gap-3 text-xs text-muted-foreground">
          <span>
            <span className="font-semibold text-primary">
              {t("gx.setup.stepOf", { n: stepIndex + 1 })}
            </span>{" "}
            · {t(`account.discovery.step${stepIndex + 1}` as "account.discovery.step1")}
          </span>
          <span className="flex items-center gap-1">
            <span className="hidden sm:inline">{t("account.discovery.time")}</span>
            <PageHelp page="onboarding" />
          </span>
        </p>
        <div
          role="progressbar"
          aria-label={t("account.discovery.progress")}
          aria-valuemin={1}
          aria-valuemax={3}
          aria-valuenow={stepIndex + 1}
          className="mt-2 h-1 overflow-hidden rounded-full bg-muted"
        >
          <div
            className="h-full rounded-full bg-primary transition-[width] motion-reduce:transition-none"
            style={{ width: `${((stepIndex + 1) / 3) * 100}%` }}
          />
        </div>
      </div>
      {!editable && (
        <p role="alert" className="mb-6 text-destructive">
          {t("account.discovery.permission")}
        </p>
      )}
      {error && (
        <div
          role="alert"
          className="mb-6 rounded-md border border-destructive/30 bg-destructive/5 p-4 text-sm text-destructive"
        >
          {error}
        </div>
      )}
      {step === "website" ? (
        <div className="max-w-2xl py-8">
          <Globe2 className="mb-6 h-10 w-10 text-primary" />
          <h1 className="text-3xl font-semibold">
            {t("account.discovery.start")} <HelpHint term="website" />
          </h1>
          <p className="mt-3 max-w-lg text-muted-foreground">{t("account.discovery.intro")}</p>
          {!can(o.workspaceRole, "approvals.decide") && (
            <p className="mt-4 rounded-md border bg-muted/40 p-3 text-sm text-muted-foreground">
              {t("account.discovery.websiteAdmin")}
            </p>
          )}
          <form onSubmit={analyze} className="mt-8 space-y-3">
            <Label htmlFor="business-website">{t("account.discovery.website")}</Label>
            <div className="flex flex-col gap-3 sm:flex-row">
              <Input
                id="business-website"
                inputMode="url"
                autoComplete="url"
                placeholder={t("account.discovery.url")}
                value={website}
                onChange={(e) => setWebsite(e.target.value)}
                required
                maxLength={500}
                className="min-h-12 flex-1"
                disabled={!can(o.workspaceRole, "approvals.decide")}
              />
              <Button
                disabled={
                  busy ||
                  !editable ||
                  !draft.loaded ||
                  draft.status === "conflict" ||
                  !can(o.workspaceRole, "approvals.decide")
                }
                className="min-h-12"
              >
                {busy ? <Loader2 className="animate-spin" /> : <Sparkles />}
                {busy ? t("account.discovery.busy") : t("account.discovery.discover")}
              </Button>
            </div>
          </form>
          <p className="mt-5 text-sm text-muted-foreground">{t("help.ob.noWebsite")}</p>
          <div className="mt-2 flex items-center justify-between gap-3 text-xs text-muted-foreground">
            <span>{t("account.discovery.public")}</span>
            <Button
              variant="link"
              disabled={busy || !editable || !draft.loaded || draft.status === "conflict"}
              onClick={manual}
            >
              {t("account.discovery.manual")}
            </Button>
          </div>
          {busy && (
            <div
              role="status"
              aria-live="polite"
              className="mt-8 border-t border-border pt-6 text-sm text-muted-foreground"
            >
              {t("account.discovery.reading")}
            </div>
          )}
        </div>
      ) : step === "review" ? (
        <>
          <h1 className="text-3xl font-semibold">
            {t(
              facts.some((f) => f.source)
                ? "account.discovery.confirmTitle"
                : "account.discovery.tellTitle",
            )}{" "}
            <HelpHint term="review" />
          </h1>
          <p className="mt-3 text-muted-foreground">
            {t(
              facts.some((f) => f.source)
                ? "account.discovery.reviewHint"
                : "account.discovery.tellHint",
            )}
          </p>
          <div className="mt-8 divide-y divide-border border-y border-border">
            {DISCOVERY_FIELDS.filter(
              (field) =>
                moreReview ||
                ["description", "industry", "offerings", "audiences", "markets", "usps"].includes(
                  field.key,
                ),
            ).map((field) => {
              const fact = facts.find((f) => f.key === field.key);
              return (
                <div key={field.key} className="grid gap-3 py-5 sm:grid-cols-[180px_1fr]">
                  <Label htmlFor={`discovery-${field.key}`} className="pt-2 text-sm">
                    {t(`account.field.${field.key}`)}
                  </Label>
                  <div>
                    <Textarea
                      id={`discovery-${field.key}`}
                      rows={field.key === "description" ? 3 : 2}
                      maxLength={3000}
                      value={fact?.value ?? ""}
                      placeholder={t("account.discovery.notFound")}
                      disabled={!editable}
                      onChange={(e) => {
                        // Text the owner types themselves is their own statement, so it counts as
                        // confirmed; edits to a discovered finding still need an explicit confirm.
                        if (fact)
                          update(field.key, { value: e.target.value, accepted: !fact.source });
                        else
                          setFacts((current) => [
                            ...current,
                            {
                              key: field.key,
                              value: e.target.value,
                              accepted: true,
                              source: "",
                              confidence: 1,
                              provenance: "assumption",
                              original: null,
                            },
                          ]);
                      }}
                    />
                    {fact?.value && fact.source && (
                      <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
                        <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                          <StatusChip status={fact.accepted ? "approved" : "pending"}>
                            {fact.accepted
                              ? t("account.discovery.userConfirmed")
                              : fact.source
                                ? fact.provenance === "extracted"
                                  ? t("account.discovery.extracted")
                                  : t("account.assumption")
                                : t("account.discovery.entry")}
                          </StatusChip>
                          {fact.source && (
                            <>
                              <span>
                                {t("account.confidence", {
                                  count: Math.round(fact.confidence * 100),
                                })}
                              </span>
                              <a
                                href={fact.source}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="underline"
                              >
                                {t("account.source")}
                              </a>
                            </>
                          )}
                        </div>
                        <div className="flex gap-1">
                          <Button
                            size="sm"
                            variant={fact.accepted ? "secondary" : "outline"}
                            disabled={!editable}
                            onClick={() => update(field.key, { accepted: !fact.accepted })}
                          >
                            <Check />
                            {fact.accepted ? t("account.confirmed") : t("account.confirm")}
                          </Button>
                          <Button
                            size="icon"
                            variant="ghost"
                            aria-label={t("account.discovery.reject", {
                              field: t(`account.field.${field.key}`),
                            })}
                            onClick={() => update(field.key, { value: "", accepted: false })}
                          >
                            <X />
                          </Button>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
          <Button
            variant="ghost"
            className="mt-4"
            aria-expanded={moreReview}
            onClick={() => setMoreReview((v) => !v)}
          >
            {t(moreReview ? "ob.fewer" : "mp.more")}
          </Button>
          {!!suggestions.length && (
            <section className="mt-10">
              <h2 className="text-xl font-semibold">{t("account.discovery.opportunities")}</h2>
              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                {suggestions.map((s, i) => (
                  <article key={i} className="rounded-lg border border-border bg-card p-4">
                    <div className="mb-2 flex items-center justify-between text-xs text-muted-foreground">
                      <span className="capitalize">{t(`account.category.${s.category}`)}</span>
                      <span>
                        {t("account.discovery.hypothesis", {
                          count: Math.round(s.confidence * 100),
                        })}
                      </span>
                    </div>
                    <h3 className="font-semibold">{s.title}</h3>
                    <Textarea
                      className="mt-3"
                      aria-label={t("account.discovery.edit", { title: s.title })}
                      value={s.value}
                      rows={3}
                      onChange={(e) =>
                        setSuggestions((current) =>
                          current.map((item, index) =>
                            index === i ? { ...item, value: e.target.value } : item,
                          ),
                        )
                      }
                    />
                    <div className="mt-3 flex flex-wrap gap-1">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => setChoices((c) => ({ ...c, [i]: "accepted" }))}
                        disabled={!!choices[i]}
                      >
                        <Check />
                        {choices[i] === "accepted" ? t("account.accepted") : t("account.accept")}
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => saveSuggestion(i)}
                        disabled={!!choices[i]}
                      >
                        <Bookmark />
                        {choices[i] === "saved" ? t("account.saved") : t("account.save")}
                      </Button>
                      <Button
                        size="icon"
                        variant="ghost"
                        aria-label={t("account.discovery.rejectOpportunity", { title: s.title })}
                        onClick={() => setChoices((c) => ({ ...c, [i]: "rejected" }))}
                        disabled={!!choices[i]}
                      >
                        <X />
                      </Button>
                      {choices[i] === "rejected" && (
                        <span className="self-center text-xs text-muted-foreground">
                          {t("account.rejected")}
                        </span>
                      )}
                    </div>
                  </article>
                ))}
              </div>
            </section>
          )}
          <div className="mt-8 flex justify-between gap-3">
            <Button variant="ghost" onClick={() => setStep("website")}>
              {t("account.back")}
            </Button>
            <Button
              onClick={() => setStep("goals")}
              disabled={!facts.some((f) => f.accepted && f.value.trim())}
            >
              {t("account.continue")} <ArrowRight />
            </Button>
          </div>
        </>
      ) : (
        <div className="max-w-2xl">
          <h1 className="text-3xl font-semibold">
            {t("account.discovery.direction")} <HelpHint term="goal" />
          </h1>
          <div className="mt-8 space-y-6">
            <div>
              <p className="text-sm text-muted-foreground">{t("gx.goal.pick")}</p>
              <div className="mt-3 flex flex-wrap gap-2">
                {GOAL_CHOICES.map((key) => {
                  const label = t(key);
                  const picked = list(goals).includes(label);
                  return (
                    <Button
                      key={key}
                      type="button"
                      variant="outline"
                      className={cn(
                        "min-h-12 text-base sm:text-sm",
                        picked && "border-primary bg-primary/10 text-primary hover:bg-primary/15",
                      )}
                      aria-pressed={picked}
                      onClick={() =>
                        setGoals(
                          (picked
                            ? list(goals).filter((line) => line !== label)
                            : [...list(goals), label]
                          ).join("\n"),
                        )
                      }
                    >
                      {picked && <Check />}
                      {label}
                    </Button>
                  );
                })}
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="growth-objectives">{t("account.discovery.objectives")}</Label>
              <Textarea
                id="growth-objectives"
                rows={3}
                value={goals}
                onChange={(e) => setGoals(e.target.value)}
                placeholder={t("account.discovery.priorities")}
                maxLength={3000}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="growth-budget">{t("account.discovery.budget")}</Label>
              <Input
                id="growth-budget"
                type="number"
                min={0}
                max={100000000}
                value={budget === "0" ? "" : budget}
                placeholder="0"
                onChange={(e) => setBudget(e.target.value)}
              />
            </div>
            <details className="border-t border-border pt-4">
              <summary className="cursor-pointer text-sm font-medium">{t("mp.details")}</summary>
              <fieldset className="mt-4 space-y-3">
                <legend className="px-1 text-sm font-medium">
                  {t("account.discovery.firstGoal")}
                </legend>
                <div className="space-y-2">
                  <Label htmlFor="first-goal">{t("account.goal")}</Label>
                  <Input
                    id="first-goal"
                    maxLength={200}
                    placeholder={t("account.discovery.example")}
                    value={first.title}
                    onChange={(e) => setFirst((f) => ({ ...f, title: e.target.value }))}
                  />
                </div>
                <div className="grid gap-3 sm:grid-cols-3">
                  <div className="space-y-2">
                    <Label htmlFor="first-metric">{t("account.discovery.measured")}</Label>
                    <Input
                      id="first-metric"
                      maxLength={120}
                      placeholder={t("account.discovery.metric")}
                      value={first.metric}
                      onChange={(e) => setFirst((f) => ({ ...f, metric: e.target.value }))}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="first-target">{t("account.target")}</Label>
                    <Input
                      id="first-target"
                      type="number"
                      min={0}
                      value={first.target}
                      onChange={(e) => setFirst((f) => ({ ...f, target: e.target.value }))}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="first-due">{t("account.by")}</Label>
                    <Input
                      id="first-due"
                      type="date"
                      value={first.due}
                      onChange={(e) => setFirst((f) => ({ ...f, due: e.target.value }))}
                    />
                  </div>
                </div>
              </fieldset>
            </details>
            <div className="border-t border-border pt-5 text-sm text-muted-foreground">
              {t("account.discovery.summary", {
                details: facts.filter((f) => f.accepted).length,
                opportunities: Object.values(choices).filter((c) => c === "accepted").length,
              })}
            </div>
          </div>
          <div className="mt-8 flex flex-col-reverse gap-3 sm:flex-row sm:justify-between">
            <Button variant="ghost" onClick={() => setStep("review")} disabled={busy}>
              <Pencil />
              {t("account.review")}
            </Button>
            <Button
              size="lg"
              onClick={confirm}
              disabled={busy || !editable || !draft.loaded || draft.status === "conflict"}
            >
              {busy ? <Loader2 className="animate-spin" /> : <Check />}
              {busy ? t("account.saving") : t("mp.confirm")}
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
