import { ContactHistory } from "@/components/crm/contact-history";
import { CrmGuidance } from "@/components/crm/guidance";
import { CustomerCare } from "@/components/crm/customer-care";
import { collectPages } from "@/lib/pagination";
import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { z } from "zod";
import { Field } from "@/components/app/field";
import { PageHeader } from "@/components/app/status";
import { useI18n } from "@/lib/i18n";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Plus } from "lucide-react";
import { toast } from "sonner";
import { useOrg } from "@/lib/org-context";
import { hasRole } from "@/lib/permissions";
import { supabase } from "@/integrations/supabase/client";
import {
  STAGES,
  pipelineSummary,
  pipelineCurrencies,
  nextStage,
  pipelineMatches,
  type Stage,
} from "@/lib/pipeline";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";

const sel =
  "h-9 w-full min-w-0 max-w-full rounded-md border border-input bg-background px-2 text-sm sm:w-auto sm:max-w-56";
const money = (n: number, tag?: string, currency = "EUR") =>
  new Intl.NumberFormat(tag, {
    style: "currency",
    currency,
    maximumFractionDigits: 0,
  }).format(n);

export function Pipeline({
  initialContact,
  initialSale,
}: { initialContact?: string | undefined; initialSale?: boolean | undefined } = {}) {
  const { workspace, org, workspaceRole, loading } = useOrg();
  const { t: tx } = useI18n();
  if (loading) return <p className="p-6 text-muted-foreground">{tx("marketing.crm.loading")}</p>;
  if (!workspace || !org)
    return <p className="p-6 text-muted-foreground">{tx("marketing.crm.chooseWs")}</p>;
  return (
    <Board
      key={`${org.id}/${workspace.id}`}
      orgId={org.id}
      wsId={workspace.id}
      canEdit={hasRole(workspaceRole, "member")}
      initialContact={initialContact}
      initialSale={initialSale}
    />
  );
}

function Board({
  orgId,
  wsId,
  canEdit,
  initialContact,
  initialSale,
}: {
  orgId: string;
  wsId: string;
  canEdit: boolean;
  initialContact?: string | undefined;
  initialSale?: boolean | undefined;
}) {
  const qc = useQueryClient();
  const { t: tx, tag } = useI18n();
  const stageLabel = (s: string) =>
    STAGES.includes(s as Stage) ? tx(`marketing.crm.stage.${s as Stage}`) : s;
  const data = useQuery({
    queryKey: ["pipeline", orgId, wsId],
    queryFn: async () => {
      const watermark = new Date().toISOString();
      const contacts = await collectPages(async (cursor, size) => {
        let query = supabase
          .from("crm_contacts")
          .select("*")
          .eq("org_id", orgId)
          .eq("workspace_id", wsId)
          .lte("created_at", watermark)
          .order("id")
          .limit(size);
        if (cursor) query = query.gt("id", cursor);
        return await query;
      });
      const [deals, goals] = await Promise.all([
        collectPages(async (cursor, size) => {
          let query = supabase
            .from("crm_deals")
            .select("*")
            .eq("org_id", orgId)
            .eq("workspace_id", wsId)
            .lte("created_at", watermark)
            .order("id")
            .limit(size);
          if (cursor) query = query.gt("id", cursor);
          return await query;
        }),
        collectPages(async (cursor, size) => {
          let query = supabase
            .from("growth_goals")
            .select("id,title")
            .eq("org_id", orgId)
            .eq("workspace_id", wsId)
            .neq("status", "archived")
            .order("id")
            .limit(size);
          if (cursor) query = query.gt("id", cursor);
          return await query;
        }),
      ]);
      return {
        contacts: contacts.sort((a, b) => a.name.localeCompare(b.name)),
        deals: deals.sort((a, b) => b.updated_at.localeCompare(a.updated_at)),
        goals,
      };
    },
  });
  const refresh = () => qc.invalidateQueries({ queryKey: ["pipeline", orgId, wsId] });
  const [tab, setTab] = useState<"deals" | "contacts" | "care">(
    initialContact && !initialSale ? "contacts" : "deals",
  );
  const [historyContact, setHistoryContact] = useState<string | null>(null);
  const [contactStatus, setContactStatus] = useState(initialContact ? "all" : "active");
  const [sourceFilter, setSourceFilter] = useState("");
  const [contactScope, setContactScope] = useState(initialContact);
  const [loss, setLoss] = useState<{ id: string; title: string; updatedAt: string } | null>(null);
  const [lossReason, setLossReason] = useState("");
  const [creating, setCreating] = useState(!!initialSale && !!initialContact);
  const [busy, setBusy] = useState(false);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("open");
  const [c, setC] = useState({ name: "", company: "", email: "", phone: "", source: "" });
  const [d, setD] = useState({
    title: "",
    contact: initialSale ? (initialContact ?? "") : "",
    value: "",
    close: "",
    goal: "",
    currency: "EUR",
  });

  const addContact = async () => {
    if (busy || !canEdit) return;
    const valid = z
      .object({
        name: z.string().trim().min(1).max(200),
        company: z.string().trim().max(200),
        email: z.union([z.email().max(255), z.literal("")]),
        phone: z.string().trim().max(60),
        source: z.string().trim().max(80),
      })
      .safeParse({ ...c, email: c.email.trim().toLowerCase() });
    if (!valid.success) return void toast.error(tx("lead.invalid"));
    setBusy(true);
    try {
      const r = await supabase.from("crm_contacts").insert({
        org_id: orgId,
        workspace_id: wsId,
        ...valid.data,
      });
      if (r.error) {
        if (r.error.message.includes("lead_contact_duplicate")) {
          toast.error(tx("marketing.crm.duplicateContact"));
          return;
        }
        throw new Error("contact refused");
      }
      setCreating(false);
      setC({ name: "", company: "", email: "", phone: "", source: "" });
      await refresh();
    } catch {
      toast.error(tx("marketing.crm.contactFailed"));
    } finally {
      setBusy(false);
    }
  };
  const addDeal = async () => {
    if (busy || !canEdit) return;
    if (!d.title.trim() || d.title.trim().length > 200)
      return void toast.error(tx("marketing.crm.nameDeal"));
    const value = d.value.trim() === "" ? 0 : Number(d.value);
    if (!Number.isFinite(value) || value < 0)
      return void toast.error(tx("marketing.crm.validValue"));
    if (!/^[A-Z]{3}$/.test(d.currency)) return void toast.error(tx("marketing.crm.validValue"));
    setBusy(true);
    try {
      const r = await supabase.from("crm_deals").insert({
        org_id: orgId,
        workspace_id: wsId,
        title: d.title.trim(),
        contact_id: d.contact || null,
        goal_id: d.goal || null,
        value,
        currency: d.currency,
        expected_close: d.close || null,
      });
      if (r.error) throw new Error("deal refused");
      setCreating(false);
      setD({ title: "", contact: "", value: "", close: "", goal: "", currency: "EUR" });
      await refresh();
    } catch {
      toast.error(tx("marketing.crm.dealFailed"));
    } finally {
      setBusy(false);
    }
  };
  const setStage = async (id: string, updatedAt: string, stage: string, lost_reason = "") => {
    if (busy || !canEdit) return;
    setBusy(true);
    try {
      const r = await supabase
        .from("crm_deals")
        .update({ stage, lost_reason: lost_reason.trim().slice(0, 500) })
        .eq("updated_at", updatedAt)
        .eq("id", id)
        .eq("org_id", orgId)
        .eq("workspace_id", wsId)
        .select("id")
        .maybeSingle();
      if (r.error) throw new Error("update refused");
      if (!r.data) {
        toast.error(tx("marketing.crm.conflict"));
        await refresh();
        return;
      }
      setLoss(null);
      setLossReason("");
      await refresh();
    } catch {
      toast.error(tx("marketing.crm.updateFailed"));
    } finally {
      setBusy(false);
    }
  };
  const archiveContact = async (id: string) => {
    if (busy || !canEdit) return;
    setBusy(true);
    try {
      const r = await supabase
        .from("crm_contacts")
        .update({ status: "archived" })
        .eq("status", "active")
        .eq("id", id)
        .eq("org_id", orgId)
        .eq("workspace_id", wsId)
        .select("id")
        .single();
      if (r.error || !r.data) throw new Error("archive refused");
      await refresh();
    } catch {
      toast.error(tx("marketing.crm.archiveFailed"));
    } finally {
      setBusy(false);
    }
  };

  if (data.isLoading)
    return <p className="p-6 text-muted-foreground">{tx("marketing.crm.loadingPipe")}</p>;
  if (data.error || !data.data)
    return (
      <div role="alert" className="space-y-4 p-6">
        <p className="text-destructive">{tx("marketing.crm.loadFailed")}</p>
        <Button variant="outline" onClick={() => void refresh()}>
          {tx("lead.retry")}
        </Button>
      </div>
    );
  const { contacts: allContacts, deals, goals } = data.data;
  const contacts = allContacts.filter((contact) => contact.status === "active");
  const s = pipelineSummary(deals.map((d) => ({ stage: d.stage, value: 0 })));
  const currencies = pipelineCurrencies(deals);
  const contactName = (id: string | null) => allContacts.find((x) => x.id === id)?.name;
  const visibleContacts = allContacts.filter(
    (c) =>
      (!contactScope || c.id === contactScope) &&
      (contactStatus === "all" || c.status === contactStatus) &&
      (!sourceFilter || c.source === sourceFilter) &&
      pipelineMatches([c.name, c.company, c.email, c.phone, c.source], search),
  );
  const visibleDeals = deals.filter(
    (d) =>
      (!contactScope || d.contact_id === contactScope) &&
      pipelineMatches(
        [
          d.title,
          contactName(d.contact_id) ?? null,
          ...allContacts
            .filter((c) => c.id === d.contact_id)
            .flatMap((c) => [c.company, c.email, c.source]),
        ],
        search,
      ) &&
      (filter === "all" ||
        (filter === "open" ? d.stage !== "won" && d.stage !== "lost" : d.stage === filter)),
  );

  return (
    <div className="space-y-6">
      <PageHeader
        title={tx("marketing.crm.title")}
        description={tx("marketing.crm.intro")}
        actions={
          <Button variant="outline" asChild>
            <Link to="/app/leads">{tx("lead.title")}</Link>
          </Button>
        }
      />
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        {[
          [
            tx("marketing.crm.openValue"),
            currencies.map((c) => money(c.open, tag, c.currency)).join(" · ") || "—",
            tx("marketing.crm.openDeals", { n: s.openCount }),
          ],
          [
            tx("marketing.crm.wonValue"),
            currencies.map((c) => money(c.won, tag, c.currency)).join(" · ") || "—",
            tx("marketing.crm.wonN", { n: s.wonCount }),
          ],
          [tx("marketing.crm.lost"), String(s.lostCount), tx("marketing.crm.deals")],
          [
            tx("marketing.crm.winRate"),
            s.winRate === null ? "—" : `${s.winRate}%`,
            tx("marketing.crm.ofClosed"),
          ],
        ].map(([l, v, h]) => (
          <div key={l} className="rounded-lg border bg-card p-3">
            <p className="text-xs text-muted-foreground">{l}</p>
            <p className="break-words text-lg font-semibold">{v}</p>
            <p className="text-xs text-muted-foreground">{h}</p>
          </div>
        ))}
      </div>
      <p className="text-xs text-muted-foreground">{tx("marketing.crm.guideNote")}</p>
      {contactScope && (
        <div className="flex flex-wrap items-center gap-3 border-l-2 border-primary pl-4">
          <p className="text-sm">{contactName(contactScope) ?? tx("lead.contactUnavailable")}</p>
          <Button variant="ghost" size="sm" onClick={() => setContactScope(undefined)}>
            {tx("lead.allCustomers")}
          </Button>
        </div>
      )}
      <div className="flex flex-wrap items-center gap-2">
        <Button
          variant={tab === "deals" ? "default" : "outline"}
          size="sm"
          aria-pressed={tab === "deals"}
          onClick={() => {
            setTab("deals");
            setCreating(false);
          }}
        >
          {tx("marketing.crm.dealsTab")}
        </Button>
        <Button
          variant={tab === "contacts" ? "default" : "outline"}
          size="sm"
          aria-pressed={tab === "contacts"}
          onClick={() => {
            setTab("contacts");
            setCreating(false);
          }}
        >
          {tx("marketing.crm.contactsTab", { n: allContacts.length })}
        </Button>
        <Button
          variant={tab === "care" ? "default" : "outline"}
          size="sm"
          aria-pressed={tab === "care"}
          onClick={() => {
            setTab("care");
            setCreating(false);
          }}
        >
          {tx("marketing.care.title")}
        </Button>
        {canEdit && tab !== "care" && (
          <Button
            className="ml-auto"
            variant="outline"
            onClick={() => setCreating((v) => !v)}
            aria-expanded={creating}
          >
            <Plus />
            {tab === "deals" ? tx("marketing.crm.addDeal") : tx("marketing.crm.addContact")}
          </Button>
        )}
      </div>
      {tab !== "care" && (
        <div className="flex flex-wrap items-end gap-4">
          <Field label={tx("lead.searchCrm")} className="w-full sm:max-w-sm">
            <Input
              type="search"
              maxLength={100}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </Field>
          {tab === "contacts" && (
            <>
              <Field label={tx("marketing.crm.contactStatus")}>
                <select
                  className={sel}
                  value={contactStatus}
                  onChange={(e) => setContactStatus(e.target.value)}
                >
                  <option value="active">{tx("marketing.crm.activeContacts")}</option>
                  <option value="archived">{tx("marketing.crm.archivedContacts")}</option>
                  <option value="all">{tx("lead.allCustomers")}</option>
                </select>
              </Field>
              <Field label={tx("marketing.crm.source")}>
                <select
                  className={sel}
                  value={sourceFilter}
                  onChange={(e) => setSourceFilter(e.target.value)}
                >
                  <option value="">{tx("marketing.crm.allSources")}</option>
                  {[...new Set(allContacts.map((c) => c.source).filter(Boolean))]
                    .sort()
                    .map((source) => (
                      <option key={source} value={source}>
                        {source}
                      </option>
                    ))}
                </select>
              </Field>
            </>
          )}
          {tab === "deals" && (
            <Field label={tx("lead.showDeals")}>
              <select className={sel} value={filter} onChange={(e) => setFilter(e.target.value)}>
                <option value="open">{tx("lead.openDeals")}</option>
                <option value="all">{tx("lead.allDeals")}</option>
                <option value="won">{stageLabel("won")}</option>
                <option value="lost">{stageLabel("lost")}</option>
              </select>
            </Field>
          )}
        </div>
      )}

      {tab === "care" ? (
        <CustomerCare
          orgId={orgId}
          wsId={wsId}
          canEdit={canEdit}
          deals={deals}
          contacts={allContacts}
          contactScope={contactScope}
        />
      ) : tab === "deals" ? (
        <>
          {canEdit &&
            creating &&
            (!contactScope || contacts.some((contact) => contact.id === contactScope)) && (
              <form
                className="grid gap-4 border-y border-border py-5 sm:grid-cols-2 lg:grid-cols-3"
                onSubmit={(e) => {
                  e.preventDefault();
                  void addDeal();
                }}
              >
                <Field label={tx("marketing.crm.dealName")}>
                  <Input
                    required
                    maxLength={200}
                    value={d.title}
                    onChange={(e) => setD({ ...d, title: e.target.value })}
                  />
                </Field>
                <Field label={tx("marketing.crm.contact")}>
                  <select
                    className={sel}
                    value={d.contact}
                    onChange={(e) => setD({ ...d, contact: e.target.value })}
                  >
                    <option value="">{tx("marketing.crm.noContact")}</option>
                    {contacts.map((x) => (
                      <option key={x.id} value={x.id}>
                        {x.name}
                      </option>
                    ))}
                  </select>
                </Field>
                <Field label={tx("marketing.crm.value")}>
                  <Input
                    inputMode="decimal"
                    value={d.value}
                    onChange={(e) => setD({ ...d, value: e.target.value })}
                  />
                </Field>
                <Field label={tx("marketing.crm.currency")}>
                  <Input
                    required
                    maxLength={3}
                    value={d.currency}
                    onChange={(e) => setD({ ...d, currency: e.target.value.toUpperCase() })}
                  />
                </Field>
                <Field label={tx("marketing.crm.expectedClose")}>
                  <Input
                    type="date"
                    value={d.close}
                    onChange={(e) => setD({ ...d, close: e.target.value })}
                  />
                </Field>
                <Field label={tx("marketing.crm.goal")}>
                  <select
                    className={sel}
                    value={d.goal}
                    onChange={(e) => setD({ ...d, goal: e.target.value })}
                  >
                    <option value="">{tx("marketing.crm.noGoal")}</option>
                    {goals.map((x) => (
                      <option key={x.id} value={x.id}>
                        {x.title}
                      </option>
                    ))}
                  </select>
                </Field>
                <Button disabled={busy} type="submit">
                  <Plus />
                  {tx("marketing.crm.addDeal")}
                </Button>
              </form>
            )}
          {!visibleDeals.length && (search || filter !== "all") && (
            <p role="status" className="text-sm text-muted-foreground">
              {tx("lead.noMatches")}
            </p>
          )}
          <div className="grid gap-3 md:grid-cols-3 xl:grid-cols-6">
            {STAGES.map((stage) => {
              const list = visibleDeals.filter((x) => x.stage === stage);
              return (
                <section key={stage} className="min-w-0 rounded-lg border bg-muted/40 p-2">
                  <h2 className="mb-2 flex items-center justify-between text-sm font-medium">
                    {stageLabel(stage)}
                    <Badge variant="secondary">{list.length}</Badge>
                  </h2>
                  <div className="space-y-2">
                    {list.length === 0 && (
                      <p className="px-1 text-xs text-muted-foreground">
                        {tx("marketing.crm.noDeals")}
                      </p>
                    )}
                    {list.map((x) => {
                      const n = nextStage(x.stage);
                      return (
                        <article
                          key={x.id}
                          className="space-y-1 rounded-md border bg-card p-2 text-sm"
                        >
                          <p className="break-words font-medium">{x.title}</p>
                          <CrmGuidance kind="crm_deals" id={x.id} stage={x.stage} />
                          <p className="text-xs text-muted-foreground">
                            {money(Number(x.value), tag, x.currency)}
                            {contactName(x.contact_id) ? ` · ${contactName(x.contact_id)}` : ""}
                            {x.expected_close
                              ? tx("marketing.crm.close", {
                                  d: new Date(`${x.expected_close}T12:00:00`).toLocaleDateString(
                                    tag,
                                  ),
                                })
                              : ""}
                          </p>
                          {x.stage === "lost" && x.lost_reason && (
                            <p className="text-xs text-muted-foreground">
                              {tx("marketing.crm.reason", { r: x.lost_reason })}
                            </p>
                          )}
                          {canEdit && (
                            <div className="flex flex-wrap gap-1 pt-1">
                              {n && (
                                <Button
                                  size="sm"
                                  variant="outline"
                                  className="h-7 px-2 text-xs"
                                  onClick={() => setStage(x.id, x.updated_at, n)}
                                  disabled={busy}
                                >
                                  → {stageLabel(n)}
                                </Button>
                              )}
                              {x.stage !== "won" && x.stage !== "lost" ? (
                                <>
                                  <Button
                                    size="sm"
                                    variant="outline"
                                    className="h-7 px-2 text-xs"
                                    onClick={() => setStage(x.id, x.updated_at, "won")}
                                    disabled={busy}
                                  >
                                    {tx("marketing.crm.won")}
                                  </Button>
                                  <Button
                                    size="sm"
                                    variant="ghost"
                                    className="h-7 px-2 text-xs"
                                    disabled={busy}
                                    onClick={() => {
                                      setLoss({
                                        id: x.id,
                                        title: x.title,
                                        updatedAt: x.updated_at,
                                      });
                                      setLossReason("");
                                    }}
                                  >
                                    {tx("marketing.crm.lostBtn")}
                                  </Button>
                                </>
                              ) : (
                                <Button
                                  size="sm"
                                  variant="ghost"
                                  className="h-7 px-2 text-xs"
                                  onClick={() => setStage(x.id, x.updated_at, "negotiation")}
                                  disabled={busy}
                                >
                                  {tx("marketing.crm.reopen")}
                                </Button>
                              )}
                            </div>
                          )}
                        </article>
                      );
                    })}
                  </div>
                </section>
              );
            })}
          </div>
        </>
      ) : (
        <>
          {canEdit && creating && (
            <form
              className="grid gap-4 border-y border-border py-5 sm:grid-cols-2 lg:grid-cols-3"
              onSubmit={(e) => {
                e.preventDefault();
                void addContact();
              }}
            >
              <Field label={tx("marketing.crm.contactName")}>
                <Input
                  required
                  maxLength={200}
                  autoComplete="name"
                  value={c.name}
                  onChange={(e) => setC({ ...c, name: e.target.value })}
                />
              </Field>
              <Field label={tx("marketing.crm.company")}>
                <Input
                  maxLength={200}
                  autoComplete="organization"
                  value={c.company}
                  onChange={(e) => setC({ ...c, company: e.target.value })}
                />
              </Field>
              <Field label={tx("marketing.crm.email")}>
                <Input
                  type="email"
                  maxLength={255}
                  autoComplete="email"
                  value={c.email}
                  onChange={(e) => setC({ ...c, email: e.target.value })}
                />
              </Field>
              <Field label={tx("marketing.crm.phone")}>
                <Input
                  type="tel"
                  maxLength={60}
                  autoComplete="tel"
                  value={c.phone}
                  onChange={(e) => setC({ ...c, phone: e.target.value })}
                />
              </Field>
              <Field label={tx("marketing.crm.source")}>
                <Input
                  maxLength={80}
                  value={c.source}
                  onChange={(e) => setC({ ...c, source: e.target.value })}
                />
              </Field>
              <Button disabled={busy} type="submit">
                <Plus />
                {tx("marketing.crm.addContact")}
              </Button>
            </form>
          )}
          {visibleContacts.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              {search || sourceFilter || contactStatus !== "active"
                ? tx("lead.noMatches")
                : tx("marketing.crm.noContacts")}
            </p>
          ) : (
            <ul className="divide-y rounded-lg border bg-card">
              {visibleContacts.map((x) => {
                const open = deals.filter(
                  (y) => y.contact_id === x.id && y.stage !== "won" && y.stage !== "lost",
                ).length;
                return (
                  <li
                    key={x.id}
                    className="flex flex-wrap items-center justify-between gap-2 p-3 text-sm"
                  >
                    <div className="min-w-0">
                      <p className="font-medium">
                        {x.name}
                        {x.company ? (
                          <span className="text-muted-foreground"> · {x.company}</span>
                        ) : null}
                      </p>
                      <p className="break-all text-xs text-muted-foreground">
                        {[x.email, x.phone, x.source].filter(Boolean).join(" · ") ||
                          tx("marketing.crm.noDetails")}
                      </p>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      <Button size="sm" variant="outline" onClick={() => setHistoryContact(x.id)}>
                        {tx("marketing.crm.history")}
                      </Button>
                      {x.status === "archived" && (
                        <Badge variant="secondary">{tx("marketing.crm.archivedContacts")}</Badge>
                      )}
                      <CrmGuidance kind="crm_contacts" id={x.id} />
                      <Badge variant="outline">
                        {tx("marketing.crm.openDealsBadge", { n: open })}
                      </Badge>
                      {canEdit && x.status === "active" && (
                        <Button
                          size="sm"
                          variant="outline"
                          disabled={busy}
                          onClick={() => {
                            setD({
                              title: "",
                              contact: x.id,
                              value: "",
                              close: "",
                              goal: "",
                              currency: "EUR",
                            });
                            setTab("deals");
                            setCreating(true);
                          }}
                        >
                          <Plus />
                          {tx("marketing.crm.addDeal")}
                        </Button>
                      )}
                      {canEdit && x.status === "active" && (
                        <Button size="sm" variant="ghost" onClick={() => archiveContact(x.id)}>
                          {tx("marketing.crm.archive")}
                        </Button>
                      )}
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </>
      )}
      <Dialog
        open={historyContact !== null}
        onOpenChange={(open) => {
          if (!open) setHistoryContact(null);
        }}
      >
        <DialogContent className="max-h-[85dvh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{tx("marketing.crm.history")}</DialogTitle>
            <DialogDescription>{tx("marketing.crm.historyNote")}</DialogDescription>
          </DialogHeader>
          {historyContact && (
            <ContactHistory
              key={`${orgId}/${wsId}/${historyContact}`}
              orgId={orgId}
              wsId={wsId}
              contactId={historyContact}
            />
          )}
        </DialogContent>
      </Dialog>
      <Dialog
        open={loss !== null}
        onOpenChange={(open) => {
          if (!open && !busy) setLoss(null);
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{tx("marketing.crm.lostBtn")}</DialogTitle>
            <DialogDescription className="break-words">{loss?.title}</DialogDescription>
          </DialogHeader>
          <form
            className="space-y-4"
            onSubmit={(e) => {
              e.preventDefault();
              if (loss) void setStage(loss.id, loss.updatedAt, "lost", lossReason);
            }}
          >
            <Field label={tx("marketing.crm.lostWhy")}>
              <Textarea
                maxLength={500}
                value={lossReason}
                onChange={(e) => setLossReason(e.target.value)}
                disabled={busy}
              />
            </Field>
            <DialogFooter>
              <Button type="button" variant="outline" disabled={busy} onClick={() => setLoss(null)}>
                {tx("marketing.cs.cancel")}
              </Button>
              <Button type="submit" disabled={busy}>
                {tx("lead.record")}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
