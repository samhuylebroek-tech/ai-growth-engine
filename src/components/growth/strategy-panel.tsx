import { useEffect, useRef, useState } from "react";
import { serverErrorText } from "@/lib/server-error";
import { evidenceQuality, fromClassified } from "@/lib/evidence";
import { QualityBadge } from "@/components/bi/evidence";
import { useI18n } from "@/lib/i18n";
import { SingleAIRecovery } from "@/components/app/single-ai-recovery";
import type { MessageKey } from "@/lib/i18n/messages";
import { useServerFn } from "@tanstack/react-start";
import { Link } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { ArrowRight, Compass, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { planGrowthStrategy } from "@/lib/ai.functions";
import { strategySchema, type Strategy } from "@/lib/growth-strategy";
import { growthDb as supabase, isNotInstalled } from "@/lib/pending-schema";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { PlanDetails } from "@/components/growth/plan-details";
import { normalizeSteps } from "@/lib/growth-strategy";
import { preferredStrategySource, recoverPaidStrategy } from "@/lib/strategy-recovery";
import { refreshGrowthJourney } from "@/lib/growth-refresh";

const sel = "h-9 rounded-md border border-input bg-background px-2 text-sm";

/** User-started AI strategy for one goal. Nothing is saved or created until the user chooses to. */
export function StrategyPanel({
  orgId,
  wsId,
  goalId,
  userId,
  initialOpen = false,
  analysisMessageId,
  simple = false,
  autoStart = false,
  canApprove = false,
  onStarted,
}: {
  orgId: string;
  wsId: string;
  goalId: string;
  goalTitle: string;
  userId: string;
  initialOpen?: boolean;
  analysisMessageId?: string;
  /** First-plan view: a short summary, the first steps and one button; everything else stays behind "details". */
  simple?: boolean;
  /** Start one strategy request right away; only set after the person clicked "make my plan". */
  autoStart?: boolean;
  canApprove?: boolean;
  onStarted?: () => void;
}) {
  const run = useServerFn(planGrowthStrategy);
  const qc = useQueryClient();
  const { t: tr, tag, locale } = useI18n();
  const [open, setOpen] = useState(initialOpen);
  const [busy, setBusy] = useState(false);
  const [weeks, setWeeks] = useState(13);
  const [requestKey, setRequestKey] = useState<string>(() => crypto.randomUUID());
  const [result, setResult] = useState<{
    strategy: Strategy;
    key: string;
    saved: boolean;
    edited?: boolean;
  } | null>(null);
  const [editing, setEditing] = useState(false);
  const [strategyId, setStrategyId] = useState<string | null>(null);
  const [creating, setCreating] = useState(false);
  const [planDraftCreated, setPlanDraftCreated] = useState(false);
  const saved = useQuery({
    enabled: open,
    queryKey: ["growth-strategies", wsId, goalId],
    queryFn: async () => {
      const r = await supabase
        .from("growth_strategies")
        .select("id,summary,body,created_at,request_key")
        .eq("org_id", orgId)
        .eq("workspace_id", wsId)
        .eq("goal_id", goalId)
        .order("created_at", { ascending: false })
        .limit(10);
      if (r.error) throw r.error;
      return r.data;
    },
  });

  const paid = useQuery({
    enabled: open,
    queryKey: ["paid-growth-strategies", orgId, wsId, goalId, userId],
    queryFn: async () => {
      const r = await supabase
        .from("single_ai_requests")
        .select("request_key,reply,input")
        .eq("org_id", orgId)
        .eq("workspace_id", wsId)
        .eq("user_id", userId)
        .eq("kind", "strategy")
        .eq("input->>goalId", goalId)
        .eq("status", "succeeded")
        .order("created_at", { ascending: false })
        .limit(10);
      if (r.error) throw r.error;
      return r.data;
    },
  });

  // Returning to this goal reopens its latest saved strategy, unless newer paid work needs recovery.
  // Wait for both reads: an older saved strategy must not win just because it loaded first.
  const latest = saved.data?.[0];
  const recovered = recoverPaidStrategy(
    paid.data ?? [],
    goalId,
    new Set((saved.data ?? []).map((row) => row.request_key)),
  );
  useEffect(() => {
    if (saved.isPending || paid.isPending) return;
    const source = preferredStrategySource(!!result, !!recovered, !!latest);
    if (source === "recovered" && recovered) {
      setResult({ strategy: recovered.strategy, key: recovered.key, saved: false });
      setRequestKey(recovered.key);
      setStrategyId(null);
      setPlanDraftCreated(false);
      return;
    }
    if (source !== "saved" || !latest) return;
    const p = strategySchema.safeParse(latest.body);
    if (!p.success) return;
    setResult({ strategy: p.data, key: latest.request_key, saved: true });
    setStrategyId(latest.id);
  }, [latest, recovered, result, saved.isPending, paid.isPending]);

  const recoveryReady = !saved.isPending && !paid.isPending && !saved.isError && !paid.isError;
  const generate = async () => {
    if (busy || !recoveryReady) return;
    setBusy(true);
    try {
      const r = await run({
        data: {
          orgId,
          workspaceId: wsId,
          goalId,
          requestKey,
          horizonWeeks: weeks,
          locale,
          ...(analysisMessageId ? { analysisMessageId } : {}),
          ...(weeks === 13
            ? { horizonDays: 90 as const }
            : weeks === 26
              ? { horizonDays: 180 as const }
              : {}),
        },
      });
      if (!r.ok) return void toast.error(serverErrorText(r.error));
      const fresh = { strategy: r.data.strategy, key: requestKey, saved: false };
      setResult(fresh);
      setStrategyId(null);
      setPlanDraftCreated(false);
      setRequestKey(crypto.randomUUID());
      toast.success(tr("goals.s.ready", { n: r.data.credits }));
      qc.invalidateQueries({ queryKey: ["credits"] });
      // Keep the paid result right away (same request key, duplicate-safe), so leaving or
      // reloading the page never loses it; nothing becomes work until the plan is approved.
      setBusy(false);
      await save(fresh);
    } catch {
      toast.error(tr("goals.s.unconfirmed"));
    } finally {
      setBusy(false);
    }
  };
  const edit = (change: (s: Strategy) => Strategy) =>
    setResult((current) =>
      current ? { ...current, strategy: change(current.strategy), edited: true } : current,
    );
  const save = async (
    current: { strategy: Strategy; key: string; saved: boolean } | null = result,
  ) => {
    if (!current) return;
    if (
      !current.strategy.summary.trim() ||
      !current.strategy.actions.length ||
      current.strategy.actions.some((a) => !a.title.trim())
    )
      return void toast.error(tr("goals.pd.oneStep"));
    // An edited saved strategy becomes a new strategy (and later a new plan version); saved ones are never changed.
    const key = current.saved ? crypto.randomUUID() : current.key;
    const body = normalizeSteps(current.strategy);
    setBusy(true);
    try {
      const inserted = await supabase
        .from("growth_strategies")
        .insert({
          org_id: orgId,
          workspace_id: wsId,
          goal_id: goalId,
          request_key: key,
          summary: body.summary.slice(0, 4000),
          body: body as never,
          created_by: userId,
        })
        .select("id")
        .single();
      let id = inserted.data?.id ?? null;
      if (inserted.error?.code === "23505") {
        const existing = await supabase
          .from("growth_strategies")
          .select("id,body")
          .eq("org_id", orgId)
          .eq("workspace_id", wsId)
          .eq("request_key", key)
          .maybeSingle();
        if (existing.error || !existing.data)
          throw new Error("Saved strategy could not be recovered.");
        const stored = strategySchema.safeParse(existing.data.body);
        if (
          !stored.success ||
          JSON.stringify(normalizeSteps(stored.data)) !== JSON.stringify(body)
        ) {
          toast.error(tr("goals.s.saveConflict"));
          return;
        }
        id = existing.data.id;
      } else if (inserted.error) {
        throw inserted.error;
      }
      if (!id) throw new Error("Saved strategy ID is missing.");
      setStrategyId(id);
      setResult((prev) => (prev ? { strategy: body, key, saved: true, edited: false } : prev));
      setEditing(false);
      setPlanDraftCreated(false);
      toast.success(tr("goals.s.saved"));
      await saved.refetch();
    } catch {
      toast.error(tr("goals.s.saveFailed"));
    } finally {
      setBusy(false);
    }
  };

  const createPlanDraft = async () => {
    if (!result?.saved || !strategyId || creating || busy) return;
    setCreating(true);
    try {
      const response = await supabase.rpc("create_growth_plan_draft", { _strategy: strategyId });
      if (response.error) throw response.error;
      const receipt = response.data as {
        plan_id?: string;
        version?: number;
        status?: string;
      } | null;
      if (!receipt?.plan_id || !receipt.version)
        throw new Error("The Growth Plan receipt is incomplete.");
      setPlanDraftCreated(true);
      if (receipt.status === "approved")
        toast.success(tr("goals.s.inApproved", { v: receipt.version }));
      else if (receipt.status === "draft")
        toast.success(tr("goals.s.draftReady", { v: receipt.version }));
      else
        toast.success(
          tr("goals.s.exists", {
            v: receipt.version,
            s: receipt.status
              ? tr(`goals.status.${receipt.status}` as MessageKey)
              : tr("goals.s.savedBadge"),
          }),
        );
      await qc.invalidateQueries({ queryKey: ["growth-plan-versions", orgId, wsId, goalId] });
      await qc.invalidateQueries({ queryKey: ["growth-initiatives", orgId, wsId] });
      await refreshGrowthJourney(qc, orgId, wsId);
    } catch (error) {
      toast.error(isNotInstalled(error) ? tr("pg.notOn.plans") : tr("goals.s.draftFailed"));
    } finally {
      setCreating(false);
    }
  };

  // One click by someone who may approve: the same draft, recorded approval and work RPCs as the detailed screen,
  // run in order. Each is idempotent, so a retry only finishes what is still missing.
  const startPlan = async () => {
    if (!result?.saved || result.edited || !strategyId || creating || busy) return;
    setCreating(true);
    try {
      const draft = await supabase.rpc("create_growth_plan_draft", { _strategy: strategyId });
      if (draft.error) throw draft.error;
      const receipt = draft.data as { plan_id?: string; status?: string } | null;
      if (!receipt?.plan_id) throw new Error("The Growth Plan receipt is incomplete.");
      if (receipt.status === "draft") {
        let decided = await supabase.rpc("decide_growth_plan", {
          _plan: receipt.plan_id,
          _decision: "approved",
          _note: "",
        });
        if (decided.error && isNotInstalled(decided.error))
          decided = await supabase.rpc("approve_growth_plan", { _plan: receipt.plan_id });
        if (decided.error) throw decided.error;
      } else if (receipt.status !== "approved") throw new Error("The plan cannot be started.");
      const steps = await supabase
        .from("growth_initiatives")
        .select("id,project_id,status")
        .eq("org_id", orgId)
        .eq("workspace_id", wsId)
        .eq("plan_version_id", receipt.plan_id)
        .order("sort_order");
      if (steps.error) throw steps.error;
      let failed = 0;
      for (const step of steps.data ?? []) {
        if (step.project_id || ["completed", "cancelled"].includes(step.status)) continue;
        const work = await supabase.rpc("create_growth_initiative_work", { _initiative: step.id });
        if (work.error) failed++;
      }
      setPlanDraftCreated(true);
      await qc.invalidateQueries();
      if (failed) toast.error(tr("mp.startPartly", { n: failed }));
      else {
        toast.success(tr("mp.started"));
        onStarted?.();
      }
    } catch {
      toast.error(tr("mp.startFailed"));
    } finally {
      setCreating(false);
    }
  };
  // The click on "make my plan" is the request; a reload never sends a second paid request for the same goal.
  const autoStarted = useRef(false);
  useEffect(() => {
    if (!autoStart || autoStarted.current || !recoveryReady || busy) return;
    if (result || latest || recovered) return;
    const mark = `upnova.plan.autostart.${goalId}`;
    try {
      if (sessionStorage.getItem(mark)) return;
      sessionStorage.setItem(mark, "1");
    } catch {
      // Private browsing without storage: fall back to the in-memory guard only.
    }
    autoStarted.current = true;
    void generate();
  }, [autoStart, recoveryReady, busy, result, latest, recovered, goalId]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!open)
    return (
      <Button size="sm" variant="outline" onClick={() => setOpen(true)}>
        <Compass className="mr-1 h-4 w-4" />
        {tr("goals.s.plan")}
      </Button>
    );
  const view = result?.strategy;
  const advanced = (
    <div className="space-y-3 rounded-md border bg-muted/30 p-3">
      <div className="flex items-center justify-between">
        <h3 className="flex items-center gap-1 text-sm font-semibold">
          <Compass className="h-4 w-4" />
          {tr("goals.s.title")}
        </h3>
        <Button size="sm" variant="ghost" onClick={() => setOpen(false)}>
          {tr("goals.s.close")}
        </Button>
      </div>
      <p className="text-xs text-muted-foreground">{tr("goals.s.intro")}</p>
      {(saved.isPending || paid.isPending) && !result && (
        <p role="status" className="text-xs text-muted-foreground">
          {tr("goals.s.recovering")}
        </p>
      )}
      {(saved.isError || paid.isError) && (
        <div
          role="alert"
          className="rounded-md border border-destructive/30 bg-destructive/5 p-3 text-xs"
        >
          <p className="text-destructive">{tr("goals.s.recoveryFailed")}</p>
          <Button
            size="sm"
            variant="outline"
            className="mt-2"
            onClick={() => {
              void saved.refetch();
              void paid.refetch();
            }}
          >
            {tr("goals.s.retryRecovery")}
          </Button>
        </div>
      )}
      <div className="flex flex-wrap items-center gap-2">
        <select
          aria-label={tr("goals.s.horizon")}
          className={sel}
          value={weeks}
          disabled={busy}
          onChange={(e) => {
            setWeeks(Number(e.target.value));
            setRequestKey(crypto.randomUUID());
          }}
        >
          {[4, 8, 13, 26].map((w) => (
            <option key={w} value={w}>
              {w === 13
                ? tr("mp.days90")
                : w === 26
                  ? tr("mp.days180")
                  : tr("goals.s.weeks", { n: w })}
            </option>
          ))}
        </select>
        <Button size="sm" disabled={busy || !recoveryReady} onClick={generate}>
          {busy ? tr("goals.s.planning") : initialOpen ? tr("mp.generate") : tr("goals.s.generate")}
        </Button>
      </div>
      {view && (
        <div className="space-y-3 text-sm">
          <div className="flex items-center gap-2">
            <Badge variant="secondary">{tr("goals.s.aiSuggestion")}</Badge>
            <QualityBadge q={strategyQuality(view)} />
            {result.saved && <Badge variant="outline">{tr("goals.s.savedBadge")}</Badge>}
          </div>
          {editing ? (
            <div className="space-y-2 rounded-md border bg-background p-2">
              <p className="text-xs text-muted-foreground">{tr("goals.pd.editNote")}</p>
              <label className="block text-xs font-medium">
                {tr("goals.pd.summaryLabel")}
                <Textarea
                  value={view.summary}
                  maxLength={1500}
                  onChange={(e) => edit((st) => ({ ...st, summary: e.target.value }))}
                  className="mt-1 min-h-[60px]"
                />
              </label>
              <ol className="space-y-2">
                {view.actions.map((a, i) => (
                  <li key={i} className="space-y-1 rounded border p-2">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-medium">{i + 1}.</span>
                      <Input
                        aria-label={tr("goals.pd.stepTitle", { n: i + 1 })}
                        value={a.title}
                        maxLength={200}
                        onChange={(e) =>
                          edit((st) => ({
                            ...st,
                            actions: st.actions.map((x, j) =>
                              j === i ? { ...x, title: e.target.value } : x,
                            ),
                          }))
                        }
                        className="h-8"
                      />
                      <Input
                        aria-label={tr("goals.pd.stepWeek", { n: i + 1 })}
                        type="number"
                        min={1}
                        max={26}
                        value={a.week}
                        onChange={(e) =>
                          edit((st) => ({
                            ...st,
                            actions: st.actions.map((x, j) =>
                              j === i
                                ? {
                                    ...x,
                                    week: Math.max(
                                      1,
                                      Math.min(26, Math.round(Number(e.target.value) || 1)),
                                    ),
                                  }
                                : x,
                            ),
                          }))
                        }
                        className="h-8 w-16"
                      />
                      <Button
                        size="sm"
                        variant="ghost"
                        aria-label={tr("goals.pd.removeStep", { n: i + 1 })}
                        disabled={view.actions.length <= 1}
                        onClick={() =>
                          edit((st) => ({
                            ...st,
                            actions: st.actions
                              .filter((_, j) => j !== i)
                              .map((x) => ({
                                ...x,
                                dependsOn: x.dependsOn
                                  .filter((d) => d !== i + 1)
                                  .map((d) => (d > i + 1 ? d - 1 : d)),
                              })),
                          }))
                        }
                      >
                        ×
                      </Button>
                    </div>
                    <Textarea
                      aria-label={tr("goals.pd.stepDetail", { n: i + 1 })}
                      value={a.detail}
                      maxLength={800}
                      onChange={(e) =>
                        edit((st) => ({
                          ...st,
                          actions: st.actions.map((x, j) =>
                            j === i ? { ...x, detail: e.target.value } : x,
                          ),
                        }))
                      }
                      className="min-h-[48px] text-xs"
                    />
                  </li>
                ))}
              </ol>
            </div>
          ) : (
            <>
              <p>{view.summary}</p>
              <PlanDetails strategy={view} />
            </>
          )}
          <p className="text-xs text-muted-foreground">{tr("goals.s.becomeDraft")}</p>
          <div className="flex flex-wrap gap-2">
            <Button
              size="sm"
              variant="ghost"
              disabled={busy || creating}
              aria-pressed={editing}
              onClick={() => setEditing((v) => !v)}
            >
              {editing ? tr("goals.pd.doneEditing") : tr("goals.pd.edit")}
            </Button>
            <Button
              size="sm"
              variant="outline"
              disabled={(result.saved && !result.edited) || busy || creating}
              onClick={() => save()}
            >
              {result.saved && result.edited
                ? tr("goals.pd.saveAsNew")
                : result.saved
                  ? tr("goals.s.savedBadge")
                  : busy
                    ? tr("goals.s.saving")
                    : tr("goals.s.save")}
            </Button>
            <Button
              size="sm"
              disabled={
                !result.saved ||
                !!result.edited ||
                !strategyId ||
                busy ||
                creating ||
                planDraftCreated
              }
              onClick={createPlanDraft}
            >
              {creating
                ? tr("goals.s.creatingDraft")
                : planDraftCreated
                  ? tr("goals.s.draftCreated")
                  : tr("goals.s.createDraft")}
            </Button>
            {planDraftCreated && (
              <Button size="sm" variant="outline" asChild>
                <Link to="/app/goals">{tr("goals.s.reviewDraft")}</Link>
              </Button>
            )}
            <Button
              size="sm"
              variant="ghost"
              disabled={busy || creating}
              onClick={() => {
                setResult(null);
                setStrategyId(null);
                setPlanDraftCreated(false);
                setEditing(false);
              }}
            >
              {tr("goals.s.discard")}
            </Button>
          </div>
          {result.saved && (
            <p className="text-xs text-muted-foreground">{tr("goals.s.needsApproval")}</p>
          )}
        </div>
      )}
      {(saved.data ?? []).length > 0 && (
        <div className="space-y-1 border-t pt-2">
          <p className="text-xs font-medium text-muted-foreground">{tr("goals.s.savedList")}</p>
          {(saved.data ?? []).map((s) => (
            <Button
              key={s.id}
              type="button"
              variant="ghost"
              className="h-auto w-full justify-start whitespace-normal break-words px-1 text-left text-sm"
              onClick={() => {
                const p = strategySchema.safeParse(s.body);
                if (p.success) {
                  setResult({ strategy: p.data, key: s.request_key, saved: true });
                  setStrategyId(s.id);
                  setPlanDraftCreated(false);
                  setEditing(false);
                }
              }}
            >
              {new Date(s.created_at).toLocaleDateString(tag)} — {s.summary}
            </Button>
          ))}
        </div>
      )}
      {/* An interrupted or refused request can block the next one; it is closed or recovered here, never replayed. */}
      <SingleAIRecovery pendingOnly />
    </div>
  );
  if (!simple) return advanced;
  const firstSteps = view?.actions.slice(0, 3) ?? [];
  return (
    <div className="space-y-5">
      {!view && busy && (
        <div role="status" className="rounded-xl border border-primary/30 bg-card p-6 text-center">
          <Loader2 className="mx-auto h-8 w-8 animate-spin text-primary" aria-hidden />
          <p className="mt-4 text-lg font-semibold">{tr("mp.writing")}</p>
          <p className="mt-1 text-sm text-muted-foreground">{tr("mp.writingBody")}</p>
        </div>
      )}
      {!view && !busy && (
        <div className="rounded-xl border bg-card p-5">
          <p className="text-sm text-muted-foreground">{tr("mp.ready")}</p>
          <Button className="mt-4 min-h-11 w-full sm:w-auto" disabled={!recoveryReady} onClick={generate}>
            {tr("mp.generate")}
          </Button>
          <p className="mt-2 text-xs text-muted-foreground">{tr("mp.costNote")}</p>
        </div>
      )}
      {view && (
        <section className="rounded-xl border border-primary/30 bg-card p-5 sm:p-6" aria-labelledby="plan-short">
          <h2 id="plan-short" className="text-lg font-semibold">
            {tr("mp.short")}
          </h2>
          <p className="mt-2 leading-relaxed">{view.summary}</p>
          <h3 className="mt-5 text-sm font-semibold">{tr("mp.firstSteps")}</h3>
          <ol className="mt-2 space-y-2">
            {firstSteps.map((a, i) => (
              <li key={i} className="flex gap-3 rounded-lg border bg-background p-3">
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-primary/10 text-sm font-semibold text-primary">
                  {i + 1}
                </span>
                <span className="min-w-0">
                  <span className="block break-words font-medium">{a.title}</span>
                  <span className="text-xs text-muted-foreground">{tr("mp.week", { n: a.week })}</span>
                </span>
              </li>
            ))}
          </ol>
          {view.actions.length > firstSteps.length && (
            <p className="mt-2 text-xs text-muted-foreground">
              {tr("mp.moreSteps", { n: view.actions.length - firstSteps.length })}
            </p>
          )}
          <div className="mt-5 flex flex-col gap-2 sm:flex-row sm:flex-wrap">
            {canApprove ? (
              <Button
                className="min-h-11 w-full sm:w-auto"
                disabled={!result?.saved || !!result?.edited || !strategyId || busy || creating}
                onClick={startPlan}
              >
                {creating ? tr("mp.starting") : tr("mp.start")} <ArrowRight />
              </Button>
            ) : (
              <Button
                className="min-h-11 w-full sm:w-auto"
                disabled={
                  !result?.saved || !!result?.edited || !strategyId || busy || creating || planDraftCreated
                }
                onClick={createPlanDraft}
              >
                {planDraftCreated ? tr("goals.s.draftCreated") : tr("mp.send")}
              </Button>
            )}
          </div>
          <p className="mt-3 text-xs text-muted-foreground">
            {tr(canApprove ? "mp.startNote" : "mp.sendNote")}
          </p>
        </section>
      )}
      {view && (
        <details className="rounded-xl border bg-card p-4">
          <summary className="cursor-pointer text-sm font-medium">{tr("mp.fullPlan")}</summary>
          <div className="mt-4 min-w-0 overflow-x-auto">{advanced}</div>
        </details>
      )}
    </div>
  );
}

/** An AI strategy cites facts, estimates, hypotheses and assumptions; as AI output none of it is independent evidence. */
function strategyQuality(v: {
  evidence: { facts: string[]; estimates: string[]; hypotheses: string[] };
  assumptions: string[];
}) {
  return evidenceQuality([
    ...v.evidence.facts.map(() => fromClassified("fact", "ai")),
    ...v.evidence.estimates.map(() => fromClassified("estimate", "ai")),
    ...v.evidence.hypotheses.map(() => fromClassified("hypothesis", "ai")),
    ...v.assumptions.map(() => fromClassified("assumption", "ai")),
  ]);
}
