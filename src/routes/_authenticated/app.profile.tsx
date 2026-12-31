import { newestFirst, readFactPages } from "@/lib/facts-read";
import { factKeyLabel } from "@/lib/fact-label";
import { userErrorText } from "@/lib/server-error";
import { refreshGrowthJourney } from "@/lib/growth-refresh";
import { readLocale, useI18n } from "@/lib/i18n";
import { translate } from "@/lib/i18n/messages";
import { pageHead } from "@/lib/page-head";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { FACT_SOURCE_LABEL } from "@/lib/fact-source";
import { toast } from "sonner";
import { Check, ChevronDown, Trash2, Pencil, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { supabase } from "@/integrations/supabase/client";
import { growthDb } from "@/lib/pending-schema";
import { REPORTING_CURRENCIES } from "@/lib/org/consolidation";
import { useOrg } from "@/lib/org-context";
import { can } from "@/lib/permissions";
import { PageHeader, StatusChip, EmptyState } from "@/components/app/status";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Field } from "@/components/app/field";
import { Textarea } from "@/components/ui/textarea";
import { FactConflicts } from "@/components/app/fact-conflicts";
import { BusinessUnderstanding } from "@/components/app/business-understanding";
import { BrainMap } from "@/components/app/brain-map";

export const Route = createFileRoute("/_authenticated/app/profile")({
  head: () =>
    pageHead(
      translate(readLocale(), "account.profile.headTitle"),
      translate(readLocale(), "account.profile.headDescription"),
    ),
  component: Profile,
});

const FACT_PAGE = 8;
const SOURCE_LABEL = FACT_SOURCE_LABEL;

function Profile() {
  const { t } = useI18n();
  const o = useOrg();
  const qc = useQueryClient();
  const ws = o.workspace?.id;
  const edit = can(o.workspaceRole, "profile.edit");
  const confirmFacts = can(o.workspaceRole, "profile.confirm");
  const [k, setK] = useState("");
  const [v, setV] = useState("");
  const [filter, setFilter] = useState("all");
  const [search, setSearch] = useState("");
  const [editing, setEditing] = useState<string | null>(null);
  const [value, setValue] = useState("");
  const [pending, setPending] = useState<string | null>(null);
  const q = useQuery({
    queryKey: ["profile", ws],
    enabled: !!ws,
    queryFn: async () => {
      const [bp, facts] = await Promise.all([
        growthDb
          .from("business_profiles")
          .select("*")
          .eq("workspace_id", ws ?? "")
          .maybeSingle(),
        // Every fact, in keyset pages: conflict checks need the full set, not the newest few hundred.
        readFactPages((cursor, size) => {
          const page = supabase
            .from("business_facts")
            .select("*")
            .eq("org_id", o.org?.id ?? "")
            .eq("workspace_id", ws ?? "")
            .order("id")
            .limit(size);
          return cursor ? page.gt("id", cursor) : page;
        }),
      ]);
      if (bp.error) throw bp.error;
      return { bp: bp.data, facts: newestFirst(facts.rows), complete: facts.complete };
    },
  });
  const refresh = () =>
    Promise.all([
      qc.invalidateQueries({ queryKey: ["profile", ws] }),
      qc.invalidateQueries({ queryKey: ["overview"] }),
      refreshGrowthJourney(qc, o.org?.id, ws),
    ]);

  async function addFact(e: React.FormEvent) {
    e.preventDefault();
    if (!o.org || !ws || pending || !k.trim() || !v.trim()) return;
    setPending("add");
    try {
      // Members add suggestions; only editors and above add confirmed facts (enforced in the database).
      const { error } = await supabase.from("business_facts").insert({
        org_id: o.org.id,
        workspace_id: ws,
        key: k.trim(),
        value: v.trim(),
        source_type: "user",
        verified: confirmFacts,
      });
      if (error) toast.error(t("account.profile.addFailed"));
      else {
        setK("");
        setV("");
        toast.success(t("account.saved"));
        await refresh();
      }
    } finally {
      setPending(null);
    }
  }
  async function setCurrency(cur: string) {
    if (!ws) return;
    const { error } = await growthDb.rpc("set_business_currency", {
      _workspace: ws,
      _currency: cur,
    });
    if (error) toast.error(userErrorText(error.message));
    else {
      toast.success(t("account.profile.currencySet", { currency: cur }));
      refresh();
    }
  }
  async function verify(id: string) {
    if (pending) return;
    setPending(`verify:${id}`);
    try {
      const { data, error } = await supabase
        .from("business_facts")
        .update({ verified: true })
        .eq("id", id)
        .select("id");
      if (error || !data.length) toast.error(t("account.notAllowed"));
      else toast.success(t("account.confirmed"));
      await refresh();
    } finally {
      setPending(null);
    }
  }
  async function remove(id: string) {
    if (pending) return;
    setPending(`delete:${id}`);
    try {
      const { data, error } = await supabase
        .from("business_facts")
        .delete()
        .eq("id", id)
        .select("id");
      if (error || !data.length) toast.error(t("account.notAllowed"));
      else toast.success(t("account.profile.deleted"));
      await refresh();
    } finally {
      setPending(null);
    }
  }
  async function saveFact(fact: { id: string; key: string }) {
    if (!o.org || !ws || !value.trim() || pending) return;
    setPending(`save:${fact.id}`);
    try {
      // A correction is a new reviewable user fact. The original value and source stay intact;
      // the existing conflict decision flow records the eventual keep/reject decision.
      const { error } = await supabase.from("business_facts").insert({
        org_id: o.org.id,
        workspace_id: ws,
        key: fact.key,
        value: value.trim(),
        source_type: "user",
        source_ref: `Customer correction of fact ${fact.id}`,
        verified: false,
      });
      if (error) toast.error(t("account.profile.saveFailed"));
      else {
        setEditing(null);
        toast.success(t("account.profile.correctionSaved"));
        await refresh();
      }
    } finally {
      setPending(null);
    }
  }

  // Long knowledge bases open with the first facts; searching or "show all" lists every match.
  const [allFacts, setAllFacts] = useState(false);
  const visibleFacts =
    q.data?.facts.filter(
      (f) =>
        (filter === "all" || (filter === "confirmed" ? f.verified : !f.verified)) &&
        `${f.key} ${factKeyLabel(f.key, t)} ${f.value}`
          .toLowerCase()
          .includes(search.toLowerCase()),
    ) ?? [];
  const bp = q.data?.bp;
  // Beginners see the map only; every fact and its source sits one tap away.
  const [details, setDetails] = useState(false);
  const showFacts = () => {
    setDetails(true);
    requestAnimationFrame(() =>
      requestAnimationFrame(() => document.getElementById("facts")?.scrollIntoView()),
    );
  };
  useEffect(() => {
    if (window.location.hash === "#facts") showFacts();
  }, []);
  const list = (x: unknown) => (Array.isArray(x) ? (x as string[]) : []);
  return (
    <>
      <PageHeader
        help="profile"
        title={t("ux.brain.title")}
        description={t("ux.brain.intro")}
        actions={
          edit && (
            <Button asChild>
              <Link to="/app/onboarding" search={{ section: "basics" }}>
                {t("account.profile.edit")}
              </Link>
            </Button>
          )
        }
      />
      {q.data && (
        <BrainMap
          profile={q.data.bp}
          facts={q.data.facts}
          complete={q.data.complete}
          onFacts={showFacts}
        />
      )}
      {q.isLoading && (
        <div role="status" className="py-12 text-sm text-muted-foreground">
          {t("account.profile.loading")}
        </div>
      )}
      {q.isError && (
        <div
          role="alert"
          className="flex flex-wrap items-center gap-2 py-4 text-sm text-destructive"
        >
          <p>{t("account.profile.failed")}</p>
          <Button variant="outline" size="sm" onClick={() => void q.refetch()}>
            {t("account.retry")}
          </Button>
        </div>
      )}
      {!q.isLoading && (
        <div className="mb-6">
          <Button
            variant="outline"
            className="w-full justify-between sm:w-auto"
            aria-expanded={details}
            aria-controls="brain-details"
            onClick={() => setDetails((v) => !v)}
          >
            {t("ux.brain.details")}
            <ChevronDown
              aria-hidden
              className={cn(
                "transition-transform motion-reduce:transition-none",
                details && "rotate-180",
              )}
            />
          </Button>
          <p className="mt-2 text-xs text-muted-foreground">{t("ux.brain.detailsHint")}</p>
        </div>
      )}
      <div id="brain-details" hidden={!details}>
        {q.data && (
          <Button variant="link" className="mb-4 px-0" asChild>
            <Link to="/app/intelligence">{t("ux.ob.analysis")}</Link>
          </Button>
        )}
        {q.data && (
          <BusinessUnderstanding
            profile={q.data.bp}
            facts={q.data.facts}
            complete={q.data.complete}
            canConfirm={confirmFacts}
          />
        )}
        {bp && (
          <div>
            <p className="mb-4 text-xs text-muted-foreground">{t("account.profile.hint")}</p>
            {"reporting_currency" in bp && (
              <div className="mb-4 flex flex-wrap items-center gap-2 text-sm">
                <span className="text-xs text-muted-foreground">
                  {t("account.profile.currency")}
                </span>
                {confirmFacts ? (
                  <select
                    aria-label={t("account.profile.currency")}
                    className="min-h-11 rounded-md border border-input bg-background px-3 text-sm focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring"
                    value={bp.reporting_currency}
                    onChange={(e) => setCurrency(e.target.value)}
                  >
                    {[...new Set([bp.reporting_currency, ...REPORTING_CURRENCIES])].map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                ) : (
                  <span className="font-medium">{bp.reporting_currency}</span>
                )}
                <span className="text-xs text-muted-foreground">
                  {t("account.profile.currencyHint")}
                </span>
              </div>
            )}
            <div className="grid gap-x-8 gap-y-6 border-y border-border py-6 md:grid-cols-3">
              <div className="md:col-span-2">
                <div className="text-xs text-muted-foreground">
                  {t("account.profile.description")}
                </div>
                <p className="mt-1 text-sm">{bp.description || "—"}</p>
                <div className="mt-4 grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <div className="text-xs text-muted-foreground">
                      {t("account.profile.industry")}
                    </div>
                    {bp.industry || "—"}
                  </div>
                  <div>
                    <div className="text-xs text-muted-foreground">
                      {t("account.profile.model")}
                    </div>
                    {bp.business_model || "—"}
                  </div>
                  <div>
                    <div className="text-xs text-muted-foreground">
                      {t("account.profile.website")}
                    </div>
                    <span className="break-all">{bp.website || "—"}</span>
                  </div>
                  <div>
                    <div className="text-xs text-muted-foreground">
                      {t("account.profile.budget")}
                    </div>
                    {bp.monthly_budget_eur ? `€${bp.monthly_budget_eur}` : "—"}
                  </div>
                </div>
              </div>
              <div>
                <div className="text-xs text-muted-foreground">
                  {t("account.profile.objectives")}
                </div>
                <ul className="mt-1 space-y-1 text-sm">
                  {list(bp.objectives).map((x) => (
                    <li key={x}>• {x}</li>
                  ))}
                </ul>
                {!list(bp.objectives).length && t("account.notSet")}
              </div>
              {(["offerings", "audiences", "markets", "competitors"] as const).map((key) => (
                <div key={key}>
                  <div className="text-xs capitalize text-muted-foreground">
                    {t(`account.field.${key}`)}
                  </div>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {list(bp[key]).map((x) => (
                      <span key={x} className="rounded-md bg-secondary px-2 py-0.5 text-xs">
                        {x}
                      </span>
                    ))}
                    {!list(bp[key]).length && <span className="text-sm">—</span>}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
        <h2 id="facts" className="mb-3 mt-10 scroll-mt-20 font-semibold">
          {t("account.profile.knowledge")}
        </h2>
        {q.data && (
          <FactConflicts
            facts={q.data.facts}
            complete={q.data.complete}
            canDecide={confirmFacts}
            onResolved={refresh}
            sourceLabel={(st) =>
              st in SOURCE_LABEL ? t(SOURCE_LABEL[st as keyof typeof SOURCE_LABEL]) : st
            }
          />
        )}
        <p className="mb-4 text-sm text-muted-foreground">{t("account.profile.trust")}</p>
        <div className="mb-5 flex flex-wrap gap-3">
          <Input
            aria-label={t("account.profile.searchLabel")}
            placeholder={t("account.profile.search")}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="max-w-sm"
          />
          <select
            aria-label={t("account.profile.status")}
            className="min-h-11 rounded-md border border-border bg-card px-3 text-xs focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring"
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
          >
            <option value="all">{t("account.profile.all")}</option>
            <option value="confirmed">{t("account.confirmed")}</option>
            <option value="review">{t("account.reviewNeeded")}</option>
          </select>
        </div>
        {edit && (
          <form onSubmit={addFact} className="mb-4 flex flex-wrap items-end gap-2">
            <Field label={t("account.profile.topicLabel")} className="w-full sm:max-w-xs">
              <Input
                placeholder={t("account.profile.topicPh")}
                value={k}
                onChange={(e) => setK(e.target.value)}
                required
                maxLength={120}
              />
            </Field>
            <Field label={t("account.profile.fact")} className="min-w-0 flex-1">
              <Input value={v} onChange={(e) => setV(e.target.value)} required maxLength={1000} />
            </Field>
            <Button type="submit" disabled={!!pending}>
              {pending === "add" ? t("account.saving") : t("account.profile.add")}
            </Button>
          </form>
        )}
        {visibleFacts.length ? (
          <div className="divide-y divide-border border-y border-border">
            {(allFacts || search ? visibleFacts : visibleFacts.slice(0, FACT_PAGE)).map((f) => (
              <article
                key={f.id}
                className="grid gap-3 py-4 md:grid-cols-[180px_minmax(0,1fr)_auto] md:py-5"
              >
                <div>
                  <h3 className="text-sm font-semibold">{factKeyLabel(f.key, t)}</h3>
                  <div className="mt-2">
                    <StatusChip status={f.verified ? "approved" : "pending"}>
                      {f.verified
                        ? t("account.confirmed")
                        : f.source_type === "ai_assumption"
                          ? t("account.hypothesis")
                          : t("account.reviewNeeded")}
                    </StatusChip>
                  </div>
                </div>
                <div className="min-w-0">
                  {editing === f.id ? (
                    <div>
                      <Textarea
                        aria-label={t("account.profile.editValue")}
                        maxLength={3000}
                        value={value}
                        onChange={(e) => setValue(e.target.value)}
                      />
                      <p className="mt-2 text-xs text-muted-foreground">
                        {t("account.profile.correctionNote")}
                      </p>
                    </div>
                  ) : (
                    <p className="break-words text-sm leading-relaxed">{f.value}</p>
                  )}
                  <p className="mt-2 break-all text-2xs text-muted-foreground">
                    {f.source_type in SOURCE_LABEL
                      ? t(SOURCE_LABEL[f.source_type as keyof typeof SOURCE_LABEL])
                      : f.source_type}
                    {f.source_ref ? ` · ${f.source_ref}` : ""}
                    {f.confidence !== null
                      ? ` · ${t("account.confidence", { count: Math.round(f.confidence * 100) })}`
                      : ""}
                  </p>
                </div>
                {edit && (confirmFacts || !f.verified) && (
                  <div className="flex items-start gap-1">
                    {editing === f.id ? (
                      <>
                        <Button
                          size="sm"
                          variant="outline"
                          disabled={!!pending}
                          onClick={() => saveFact(f)}
                        >
                          {t("account.profile.saveCorrection")}
                        </Button>
                        <Button
                          size="icon"
                          variant="ghost"
                          aria-label={t("account.profile.cancel")}
                          onClick={() => setEditing(null)}
                        >
                          <X />
                        </Button>
                      </>
                    ) : (
                      <>
                        <Button
                          size="icon"
                          variant="ghost"
                          onClick={() => {
                            setEditing(f.id);
                            setValue(f.value);
                          }}
                          aria-label={t("account.profile.editFact")}
                          title={t("account.profile.editFact")}
                        >
                          <Pencil />
                        </Button>
                        {!f.verified && confirmFacts && (
                          <Button
                            size="icon"
                            variant="ghost"
                            onClick={() => verify(f.id)}
                            aria-label={t("account.profile.confirmFact")}
                            title={t("account.profile.confirmFact")}
                          >
                            <Check />
                          </Button>
                        )}
                        <Button
                          size="icon"
                          variant="ghost"
                          onClick={() => remove(f.id)}
                          aria-label={t("account.delete")}
                          title={t("account.profile.deleteFact")}
                        >
                          <Trash2 />
                        </Button>
                      </>
                    )}
                  </div>
                )}
              </article>
            ))}
          </div>
        ) : null}
        {visibleFacts.length > FACT_PAGE && !search && (
          <Button
            variant="link"
            size="sm"
            className="mt-2 px-0"
            aria-expanded={allFacts}
            onClick={() => setAllFacts((v) => !v)}
          >
            {allFacts
              ? t("signals.less")
              : t("signals.more", { n: visibleFacts.length - FACT_PAGE })}
          </Button>
        )}
        {visibleFacts.length ? null : !q.isLoading && !q.isError ? (
          <EmptyState
            title={
              q.data?.facts.length ? t("account.profile.noMatch") : t("account.profile.foundation")
            }
            text={
              q.data?.facts.length
                ? t("account.profile.noKnowledge")
                : t("account.profile.emptyHint")
            }
            action={
              <Button variant="outline" asChild>
                <Link to="/app/onboarding">{t("account.profile.discover")}</Link>
              </Button>
            }
          />
        ) : null}
      </div>
    </>
  );
}
