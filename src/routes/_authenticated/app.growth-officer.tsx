import { requestAttemptKey } from "@/lib/single-ai-request";
import type { MessageKey } from "@/lib/i18n/messages";
import { factKeyLabel } from "@/lib/fact-label";
import { serverErrorText } from "@/lib/server-error";
import { PageHeader } from "@/components/app/status";
import { AiMarkdown } from "@/components/ai/ai-markdown";
import { useI18n } from "@/lib/i18n";
import { SingleAIRecovery } from "@/components/app/single-ai-recovery";
import { DeepAnalysisRecovery } from "@/components/app/deep-analysis-recovery";
import { localHead } from "@/lib/page-head";
import { createFileRoute, getRouteApi, Link } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useCallback, useEffect, useRef, useState } from "react";
import { z } from "zod";
import { toast } from "sonner";
import {
  Sparkles,
  Send,
  Plus,
  BookOpen,
  ArrowUpRight,
  Copy,
  Download,
  CheckSquare,
  FileText,
  SlidersHorizontal,
} from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useOrg } from "@/lib/org-context";
import { can } from "@/lib/permissions";
import { askGrowthOfficer, runCoordinatedAnalysis } from "@/lib/ai.functions";
import { COORDINATION_LIMITS } from "@/lib/coordination";
import { CREDIT_WEIGHTS } from "@/lib/credits";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { cn } from "@/lib/utils";
import { PlanReview } from "@/components/execution/plan-review";
import { ExecutionContextPicker } from "@/components/execution/context-picker";
import type { ExecutionRef } from "@/lib/execution-context";
import { consumeGrowthDraft, consumeGrowthContext, growthDraftKey } from "@/lib/growth-draft";
import { NovaAvatar } from "@/components/app/nova-avatar";
import { NOVA_NAME } from "@/lib/nova";
import { ConversationHistoryStatus } from "@/components/app/conversation-history-status";
import { Input } from "@/components/ui/input";
import { Field } from "@/components/app/field";
import { newestFirst, readFactPages } from "@/lib/facts-read";
import type { PublicResearchCountry } from "@/lib/public-research";

export const Route = createFileRoute("/_authenticated/app/growth-officer")({
  validateSearch: z.object({ conversation: z.string().optional() }),
  head: () => localHead("officer"),
  component: GrowthOfficer,
});

/** Stored titles start with the internal agent key ("growth_officer: …"); people only need the question. */
// Titles written by the server start with a fixed English prefix; show it in the person's language.
const conversationTitle = (title: string, t?: (key: MessageKey) => string) => {
  const plain = title.replace(/^[a-z_]+:\s*/, "");
  if (!t) return plain;
  if (plain.startsWith("Growth strategy: "))
    return `${t("officer.title.plan")}: ${plain.slice("Growth strategy: ".length)}`;
  if (plain.startsWith("Task: "))
    return `${t("officer.title.task")}: ${plain.slice("Task: ".length)}`;
  return plain;
};

const STARTERS = [
  "officer.starter.opportunities",
  "officer.starter.plan30",
  "officer.starter.missing",
  "officer.starter.strategy",
] as const;

export function GrowthOfficer() {
  const o = useOrg();
  const qc = useQueryClient();
  const ask = useServerFn(askGrowthOfficer);
  const deepRun = useServerFn(runCoordinatedAnalysis);
  const { t } = useI18n();
  const route = getRouteApi("/_authenticated/app/growth-officer");
  const search = route.useSearch();
  const navigate = route.useNavigate();
  const selectedConversation = z.guid().safeParse(search.conversation);
  const conv = selectedConversation.success ? selectedConversation.data : null;
  const setConv = useCallback(
    (id: string | null) => {
      void navigate({ to: "/app/growth-officer", search: id ? { conversation: id } : {} });
    },
    [navigate],
  );
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const [pending, setPending] = useState<string | null>(null);
  const [deepAnalysis, setDeepAnalysis] = useState(false);
  const [publicResearch, setPublicResearch] = useState(false);
  const [publicQuery, setPublicQuery] = useState("");
  const [publicCountry, setPublicCountry] = useState<PublicResearchCountry | "">("");
  const end = useRef<HTMLDivElement>(null);
  const restoredDraft = useRef<string | null>(null);
  const [executionContext, setExecutionContext] = useState<ExecutionRef[]>([]);
  const [moreOptions, setMoreOptions] = useState(false);
  // Advanced choices stay folded away until someone asks for them or one is already in use.
  const optionsOpen = moreOptions || deepAnalysis || publicResearch || executionContext.length > 0;
  const [contextOpen, setContextOpen] = useState(false);
  const orgId = o.org?.id;
  const workspaceId = o.workspace?.id;
  useEffect(() => {
    if (!orgId || !workspaceId) {
      setText("");
      return;
    }
    const key = growthDraftKey(orgId, workspaceId);
    if (restoredDraft.current === key) return;
    // A URL restores a private conversation on reload, never carries it to a different business.
    if (restoredDraft.current !== null) setConv(null);
    restoredDraft.current = key;
    setPending(null);
    setExecutionContext([]);
    setPublicResearch(false);
    setPublicQuery("");
    setPublicCountry("");
    const question = consumeGrowthDraft(sessionStorage, orgId, workspaceId);
    setText(question);
    setExecutionContext(consumeGrowthContext(sessionStorage, orgId, workspaceId, question));
  }, [orgId, workspaceId, setConv]);
  useEffect(() => {
    if (!orgId || !workspaceId) return;
    const onDraft = () => {
      const question = consumeGrowthDraft(sessionStorage, orgId, workspaceId);
      if (question) setText(question);
    };
    window.addEventListener("upnova:growth-draft", onDraft);
    return () => window.removeEventListener("upnova:growth-draft", onDraft);
  }, [orgId, workspaceId]);
  const convs = useQuery({
    queryKey: ["convs", o.org?.id, o.workspace?.id, o.userId],
    enabled: !!o.org && !!o.workspace,
    queryFn: async () => {
      if (!o.org || !o.workspace) return [];
      const r = await supabase
        .from("conversations")
        .select("id,title,created_at")
        .eq("org_id", o.org.id)
        .eq("workspace_id", o.workspace.id)
        .eq("user_id", o.userId)
        .order("created_at", { ascending: false })
        .limit(30);
      if (r.error) throw r.error;
      return r.data ?? [];
    },
  });
  const msgs = useQuery({
    queryKey: ["msgs", conv, o.workspace?.id, o.org?.id, o.userId],
    enabled: !!conv && !!o.org && !!o.workspace,
    queryFn: async () => {
      if (!conv || !o.org || !o.workspace) return [];
      const owner = await supabase
        .from("conversations")
        .select("id")
        .eq("id", conv)
        .eq("org_id", o.org.id)
        .eq("workspace_id", o.workspace.id)
        .eq("user_id", o.userId)
        .maybeSingle();
      if (owner.error) throw owner.error;
      if (!owner.data) throw new Error("Conversation unavailable in this workspace.");
      const r = await supabase
        .from("messages")
        .select("id,role,content,created_at")
        .eq("org_id", o.org.id)
        .eq("conversation_id", owner.data.id)
        .order("created_at");
      if (r.error) throw r.error;
      return r.data ?? [];
    },
  });
  const context = useQuery({
    queryKey: ["officer-context", o.org?.id, o.workspace?.id],
    enabled: !!o.org && !!o.workspace,
    queryFn: async () => {
      if (!o.org || !o.workspace) return [];
      const r = await readFactPages((cursor, size) => {
        let query = supabase
          .from("business_facts")
          .select("id,key,value,verified,created_at")
          .eq("org_id", o.org!.id)
          .eq("workspace_id", o.workspace!.id)
          .order("id")
          .limit(size);
        if (cursor) query = query.gt("id", cursor);
        return query;
      });
      if (!r.complete) throw new Error("Business knowledge read is incomplete.");
      return newestFirst(r.rows);
    },
  });
  useEffect(() => {
    // The page scrolls (the question box is pinned below), so bring the start of the newest message into view.
    end.current?.scrollIntoView({
      behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth",
      block: "start",
    });
  }, [msgs.data, pending]);

  async function send(message: string) {
    if (!o.org || !o.workspace || !message.trim() || busy || !can(o.workspaceRole, "ai.use"))
      return;
    if (publicResearch && (publicQuery.trim().length < 3 || deepAnalysis)) {
      toast.error(t("ux.research.publicQueryNeeded"));
      return;
    }
    const requestScope = growthDraftKey(o.org.id, o.workspace.id);
    setBusy(true);
    setPending(message);
    setText("");
    try {
      if (deepAnalysis) {
        const requestKey = requestAttemptKey(
          sessionStorage,
          `${o.userId}/${o.org.id}/${o.workspace.id}/officer-deep`,
          JSON.stringify({ conv, message, executionContext }),
          () => crypto.randomUUID(),
        );
        const result = await deepRun({
          data: {
            orgId: o.org.id,
            workspaceId: o.workspace.id,
            requestKey,
            conversationId: conv,
            mode: "auto",
            request: message,
            executionContext,
          },
        });
        if (restoredDraft.current !== requestScope) return;
        if (!result.ok) {
          toast.error(serverErrorText(result.error));
          setText(message);
          return;
        }
        setConv(result.data.conversationId);
        setDeepAnalysis(false);
        toast.success(t("officer.deepDone", { n: result.data.credits }));
        qc.invalidateQueries({ queryKey: ["msgs", result.data.conversationId] });
        qc.invalidateQueries({ queryKey: ["convs"] });
        qc.invalidateQueries({ queryKey: ["officer-deep-analysis-recovery"] });
        qc.invalidateQueries({ queryKey: ["coordination"] });
        qc.invalidateQueries({ queryKey: ["overview"] });
        qc.invalidateQueries({ queryKey: ["command-center"] });
        qc.invalidateQueries({ queryKey: ["notification-center"] });
      } else {
        const r = await ask({
          data: {
            orgId: o.org.id,
            workspaceId: o.workspace.id,
            requestKey: requestAttemptKey(
              sessionStorage,
              `${o.userId}/${o.org.id}/${o.workspace.id}/officer`,
              JSON.stringify({
                conv,
                message,
                executionContext,
                ...(publicResearch ? { publicResearchQuery: publicQuery.trim() } : {}),
                ...(publicResearch && publicCountry
                  ? { publicResearchCountry: publicCountry }
                  : {}),
              }),
              () => crypto.randomUUID(),
            ),
            conversationId: conv,
            message,
            executionContext,
            ...(publicResearch ? { publicResearchQuery: publicQuery.trim() } : {}),
            ...(publicResearch && publicCountry ? { publicResearchCountry: publicCountry } : {}),
          },
        });
        if (restoredDraft.current !== requestScope) return;
        if (!r.ok) {
          toast.error(serverErrorText(r.error));
          setText(message);
          return;
        }
        setConv(r.data.conversationId);
        if (r.data.proposals) toast.success(t("officer.proposalsSent", { n: r.data.proposals }));
        qc.invalidateQueries({ queryKey: ["msgs", r.data.conversationId] });
        qc.invalidateQueries({ queryKey: ["convs"] });
        qc.invalidateQueries({ queryKey: ["single-ai-history"] });
        qc.invalidateQueries({ queryKey: ["overview"] });
        qc.invalidateQueries({ queryKey: ["billing"] });
      }
    } catch {
      toast.error(t("officer.answerFailed"));
      setText(message);
    } finally {
      setBusy(false);
      setPending(null);
      qc.invalidateQueries({ queryKey: ["single-ai-history"] });
      qc.invalidateQueries({ queryKey: ["officer-deep-analysis-recovery"] });
      qc.invalidateQueries({ queryKey: ["billing"] });
    }
  }
  function startNewConversation() {
    setConv(null);
    setText("");
    setExecutionContext([]);
    setDeepAnalysis(false);
    setPublicResearch(false);
    setPublicQuery("");
    setPublicCountry("");
    setPending(null);
  }
  const allowed = can(o.workspaceRole, "ai.use");
  const list = msgs.data ?? [];
  const verified = context.data?.filter((f) => f.verified) ?? [];
  const rawTitle = convs.data?.find((c) => c.id === conv)?.title;
  const title = rawTitle ? conversationTitle(rawTitle, t) : undefined;
  async function exportConversation() {
    if (!list.length) return;
    const text = list
      .map((m) => `## ${m.role === "user" ? t("officer.you") : NOVA_NAME}\n\n${m.content}`)
      .join("\n\n---\n\n");
    const url = URL.createObjectURL(
      new Blob([`# ${title ?? t("officer.conversationFallback")}\n\n${text}`], {
        type: "text/markdown",
      }),
    );
    const a = document.createElement("a");
    a.href = url;
    a.download = "growth-conversation.md";
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
  return (
    <div>
      <PageHeader
        help="nova"
        eyebrow={t("officer.workspaceLabel", { name: o.workspace?.name ?? "" })}
        title={NOVA_NAME}
        description={t("ph.officer")}
        actions={
          <>
            <Button
              variant="ghost"
              size="icon"
              aria-label={t("officer.viewContext")}
              title={t("officer.contextTitle")}
              onClick={() => setContextOpen(!contextOpen)}
            >
              <BookOpen />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              aria-label={t("officer.export")}
              title={t("officer.export")}
              disabled={!list.length || busy}
              onClick={exportConversation}
            >
              <Download />
            </Button>
            <Button variant="outline" size="sm" disabled={busy} onClick={startNewConversation}>
              <Plus />
              {t("officer.newConversation")}
            </Button>
          </>
        }
      />
      <div className="grid min-h-[560px] gap-6 lg:grid-cols-[176px_minmax(0,1fr)] xl:grid-cols-[176px_minmax(0,1fr)_224px]">
        <aside className="hidden min-w-0 flex-col border-r border-border pr-4 lg:flex">
          <p className="section-label mb-4">{t("officer.conversations")}</p>
          <ConversationHistoryStatus
            loading={convs.isLoading}
            error={convs.isError}
            empty={!convs.data?.length}
            onRetry={() => void convs.refetch()}
          />
          <div className="max-h-[600px] space-y-1 overflow-y-auto">
            {convs.data?.map((c) => (
              <Button
                key={c.id}
                variant="ghost"
                disabled={busy}
                onClick={() => setConv(c.id)}
                className={cn(
                  "h-auto w-full justify-start whitespace-normal break-words px-2 py-3 text-left text-xs text-muted-foreground",
                  conv === c.id && "bg-secondary text-foreground",
                )}
              >
                <span className="line-clamp-3">{conversationTitle(c.title, t)}</span>
              </Button>
            ))}
          </div>
          <Button variant="link" size="sm" className="mt-5 justify-start px-0" asChild>
            <Link to="/app/activity">
              {t("officer.activity")} <ArrowUpRight />
            </Link>
          </Button>
        </aside>
        <div className="flex min-w-0 flex-col">
          <div className="mb-4 lg:hidden" data-testid="mobile-conversation-history">
            <select
              aria-label={t("officer.conversation")}
              className="min-h-11 w-full min-w-0 rounded-md border border-border bg-card px-3 text-sm"
              disabled={busy}
              value={conv ?? ""}
              onChange={(e) => {
                if (e.target.value) setConv(e.target.value);
                else startNewConversation();
              }}
            >
              <option value="">{t("officer.newConversation")}</option>
              {convs.data?.map((c) => (
                <option key={c.id} value={c.id}>
                  {conversationTitle(c.title, t)}
                </option>
              ))}
            </select>
            <ConversationHistoryStatus
              loading={convs.isLoading}
              error={convs.isError}
              empty={!convs.data?.length}
              onRetry={() => void convs.refetch()}
            />
          </div>
          <div className="min-h-[200px] flex-1 lg:min-h-[310px]">
            {msgs.isLoading && (
              <p role="status" className="py-5 text-sm text-muted-foreground">
                {t("officer.opening")}
              </p>
            )}
            {msgs.isError && (
              <p role="alert" className="text-sm text-destructive">
                {t("officer.conversationFailed")}
                <Button variant="link" onClick={() => msgs.refetch()}>
                  {t("officer.retry")}
                </Button>
              </p>
            )}
            {!conv && !pending ? (
              <div className="py-4 sm:py-10">
                <NovaAvatar size="lg" className="mb-4 sm:mb-6" />
                <h2 className="max-w-lg text-xl font-semibold leading-snug sm:text-2xl">
                  {t("officer.heroA")}
                  <br />
                  {t("officer.heroB")}
                </h2>
                <p className="mt-4 max-w-lg text-sm leading-relaxed text-muted-foreground">
                  {context.isLoading
                    ? t("officer.opening")
                    : context.isError
                      ? t("officer.contextFailed")
                      : verified.length
                        ? t("officer.factsAvailable", {
                            n: verified.length,
                            name: o.workspace?.name ?? "",
                          })
                        : t("officer.noFacts")}
                </p>
                <div className="mt-5 grid gap-2 sm:mt-7 sm:grid-cols-2">
                  {STARTERS.map((starter) => (
                    <Button
                      key={starter}
                      variant="outline"
                      className="h-auto min-h-12 justify-between whitespace-normal p-3 text-left text-xs sm:min-h-16"
                      disabled={!allowed || busy}
                      onClick={() => setText(t(starter))}
                    >
                      {t(starter)}
                      <ArrowUpRight className="shrink-0 text-muted-foreground" />
                    </Button>
                  ))}
                </div>
              </div>
            ) : (
              <div className="space-y-6 pb-4">
                {list.map((m, i) => (
                  <div
                    key={m.id}
                    ref={!pending && i === list.length - 1 ? end : undefined}
                    className="scroll-mt-24"
                  >
                    <Bubble role={m.role} content={m.content} at={m.created_at} />
                    {m.role === "assistant" && allowed && (
                      <div className="mt-3">
                        <PlanReview sourceId={m.id} content={m.content} />
                        <Button asChild variant="outline" className="mt-3 min-h-11">
                          <Link to="/app/goals" search={{ analysis: m.id }}>
                            {t("goals.analysis.use")}
                          </Link>
                        </Button>
                      </div>
                    )}
                  </div>
                ))}
                {pending && (
                  <div ref={end} className="scroll-mt-24">
                    <Bubble role="user" content={pending} />
                    <div
                      role="status"
                      className="flex items-center gap-2 text-sm text-muted-foreground"
                    >
                      <Sparkles className="h-4 w-4 text-primary" />
                      {t("officer.working")}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
          {allowed ? (
            <div className="sticky bottom-0 z-10 -mx-4 mt-3 border-t border-border bg-background/95 px-4 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-3 backdrop-blur supports-[backdrop-filter]:bg-background/80 md:-mx-8 md:px-8 lg:mx-0 lg:mt-5 lg:px-0">
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  send(text);
                }}
                className="rounded-lg border border-border bg-card p-2 focus-within:border-primary/50 sm:p-3"
              >
                <Textarea
                  aria-label={t("officer.questionLabel")}
                  value={text}
                  onChange={(e) => setText(e.target.value)}
                  rows={2}
                  maxLength={4000}
                  placeholder={t("officer.placeholder")}
                  className="min-h-14 resize-none border-0 bg-transparent p-1 text-base shadow-none focus-visible:ring-0 sm:min-h-20 sm:text-sm"
                  onKeyDown={(e) => {
                    if (
                      e.key === "Enter" &&
                      !e.shiftKey &&
                      !e.nativeEvent.isComposing &&
                      e.keyCode !== 229
                    ) {
                      e.preventDefault();
                      send(text);
                    }
                  }}
                />
                <div className="mt-2 flex items-center gap-2">
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    aria-expanded={optionsOpen}
                    aria-controls="nova-options"
                    onClick={() => setMoreOptions(!optionsOpen)}
                  >
                    <SlidersHorizontal />
                    {t("gx.nova.options")}
                  </Button>
                  <span className="hidden items-center gap-1.5 text-xs text-muted-foreground sm:flex">
                    <BookOpen className="h-3.5 w-3.5" />
                    {t("officer.factsScoped", { n: verified.length })}
                  </span>
                  <Button
                    type="submit"
                    size="icon"
                    className="ml-auto"
                    disabled={busy || !text.trim()}
                    aria-label={t("officer.send")}
                    title={t("officer.sendTitle")}
                  >
                    <Send />
                  </Button>
                </div>
                <div
                  id="nova-options"
                  hidden={!optionsOpen}
                  className="mt-2 flex flex-wrap items-center gap-2"
                >
                  <ExecutionContextPicker
                    value={executionContext}
                    onChange={setExecutionContext}
                    disabled={busy}
                  />
                  <label
                    htmlFor="growth-officer-deep-analysis"
                    className={cn(
                      "inline-flex min-h-9 cursor-pointer items-center gap-2 rounded-md border px-2.5 text-xs",
                      deepAnalysis ? "border-primary/50 bg-primary/5" : "border-border",
                    )}
                  >
                    <Checkbox
                      id="growth-officer-deep-analysis"
                      checked={deepAnalysis}
                      onCheckedChange={(v) => {
                        setDeepAnalysis(v === true);
                        if (v === true) setPublicResearch(false);
                      }}
                      disabled={busy}
                      aria-describedby="growth-officer-deep-analysis-cost"
                    />
                    <span className="font-medium">{t("officer.deepTitle")}</span>
                  </label>
                  <label
                    className="flex min-h-9 items-center gap-2 text-xs"
                    htmlFor="nova-public-research"
                  >
                    <Checkbox
                      id="nova-public-research"
                      checked={publicResearch}
                      disabled={busy}
                      onCheckedChange={(v) => {
                        setPublicResearch(v === true);
                        if (v === true) setDeepAnalysis(false);
                      }}
                    />
                    {t("ux.research.live")}
                  </label>
                </div>
                {publicResearch && (
                  <div className="space-y-2 pb-2">
                    <Field label={t("ux.research.publicQuery")}>
                      <Input
                        aria-label={t("ux.research.publicQuery")}
                        value={publicQuery}
                        disabled={busy}
                        maxLength={300}
                        minLength={3}
                        required
                        onChange={(e) => setPublicQuery(e.target.value)}
                        placeholder={t("ux.research.publicPlaceholder")}
                      />
                    </Field>
                    <Field
                      label={t("ux.research.publicCountry")}
                      hint={t("ux.research.publicCountryNote")}
                    >
                      <select
                        aria-label={t("ux.research.publicCountry")}
                        value={publicCountry}
                        disabled={busy}
                        onChange={(e) =>
                          setPublicCountry(e.target.value as PublicResearchCountry | "")
                        }
                        className="min-h-11 w-full rounded-md border border-input bg-background px-3 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                      >
                        <option value="">{t("ux.research.publicCountryAny")}</option>
                        <option value="BE">BE</option>
                        <option value="NL">NL</option>
                        <option value="FR">FR</option>
                        <option value="DE">DE</option>
                        <option value="GB">GB</option>
                        <option value="US">US</option>
                      </select>
                    </Field>
                    <p className="text-xs text-muted-foreground">{t("ux.research.publicNotice")}</p>
                  </div>
                )}
                <p
                  id="growth-officer-deep-analysis-cost"
                  className={cn(
                    "mt-2 text-xs leading-relaxed text-muted-foreground",
                    !deepAnalysis && "sr-only",
                  )}
                >
                  {t("officer.deepBody", { n: COORDINATION_LIMITS.maxCredits })}
                </p>
              </form>
            </div>
          ) : (
            <p className="mt-5 text-sm text-muted-foreground">{t("officer.viewerOnly")}</p>
          )}
          <p className="mt-3 text-xs text-muted-foreground">
            {t("officer.creditsApply", {
              n: CREDIT_WEIGHTS.novaQuestion,
              r: CREDIT_WEIGHTS.novaResearch,
            })}{" "}
            ·{" "}
            <Link to="/app/billing" className="underline">
              {t("officer.viewUsage")}
            </Link>{" "}
            · {t("officer.verify")}
          </p>
        </div>
        <aside
          className={cn(
            "min-w-0 border-t border-border pt-5 lg:col-span-2 xl:col-span-1 xl:block xl:border-l xl:border-t-0 xl:pl-5 xl:pt-0",
            !contextOpen && "hidden",
          )}
        >
          <p className="section-label mb-4">{t("officer.contextTitle")}</p>
          <p className="text-sm font-semibold">{o.workspace?.name}</p>
          {context.isLoading ? (
            <p role="status" className="mt-3 text-xs text-muted-foreground">
              {t("officer.opening")}
            </p>
          ) : context.isError ? (
            <p role="alert" className="mt-3 text-xs text-destructive">
              {t("officer.contextFailed")}
            </p>
          ) : (
            <>
              <p className="mt-2 text-2xs text-muted-foreground">
                {t("officer.factCounts", {
                  v: verified.length,
                  p: (context.data?.length ?? 0) - verified.length,
                })}
              </p>
              <div className="mt-4 space-y-4">
                {verified.slice(0, 4).map((f) => (
                  <div key={f.id}>
                    <h3 className="text-2xs font-semibold">{factKeyLabel(f.key, t)}</h3>
                    <p className="mt-1 line-clamp-3 text-2xs leading-relaxed text-muted-foreground">
                      {f.value}
                    </p>
                  </div>
                ))}
              </div>
              {!verified.length && (
                <p className="mt-4 text-xs leading-relaxed text-muted-foreground">
                  {t("officer.unconfirmed")}
                </p>
              )}
            </>
          )}
          <Button variant="link" size="sm" className="mt-3 px-0" asChild>
            <Link to="/app/profile">
              {t("officer.reviewKnowledge")} <ArrowUpRight />
            </Link>
          </Button>
          <div className="mt-6 border-t border-border pt-5">
            <p className="section-label mb-3">{t("officer.related")}</p>
            <Button variant="ghost" size="sm" className="w-full justify-start px-0" asChild>
              <Link to="/app/documents">
                <FileText />
                {t("officer.documents")}
              </Link>
            </Button>
            <Button variant="ghost" size="sm" className="w-full justify-start px-0" asChild>
              <Link to="/app/approvals">
                <CheckSquare />
                {t("officer.approvals")}
              </Link>
            </Button>
          </div>
          <p className="mt-6 text-2xs leading-relaxed text-muted-foreground">
            {t("officer.sideNote")}
          </p>
        </aside>
      </div>
      <DeepAnalysisRecovery />
      <SingleAIRecovery onRecovered={setConv} />
    </div>
  );
}

function Bubble({ role, content, at }: { role: string; content: string; at?: string }) {
  const { t } = useI18n();
  async function copy() {
    try {
      await navigator.clipboard.writeText(content);
      toast.success(t("officer.copied"));
    } catch {
      toast.error(t("officer.copyFailed"));
    }
  }
  return (
    <article
      className={cn(
        "min-w-0 break-words",
        role === "user" ? "ml-6 rounded-lg bg-secondary p-4" : "border-b border-border py-4",
      )}
    >
      <div className="mb-3 flex items-center justify-between">
        <span className="flex items-center gap-2 text-2xs font-semibold">
          {role === "user" ? (
            t("officer.you")
          ) : (
            <>
              <NovaAvatar size="sm" decorative />
              {NOVA_NAME}
            </>
          )}
        </span>
        {role !== "user" && (
          <Button
            variant="ghost"
            size="icon"
            aria-label={t("officer.copy")}
            title={t("officer.copy")}
            onClick={copy}
          >
            <Copy />
          </Button>
        )}
      </div>
      <div
        className={cn(
          "text-sm leading-relaxed",
          role === "user" ? "whitespace-pre-wrap" : "prose-chat",
        )}
      >
        {role === "user" ? content : <AiMarkdown content={content} asOf={at ?? null} summary />}
      </div>
    </article>
  );
}
