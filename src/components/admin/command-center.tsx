import { useMemo, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import {
  getOwnerAuditLog,
  getOwnerCustomer,
  getOwnerInvoices,
  type getOwnerOverview,
} from "@/lib/admin.functions";
import {
  attentionList,
  costPerCredit,
  creditAlertLevel,
  grossMargin,
  marginStatus,
  planEconomics,
  simulatePlan,
  type MarginStatus,
} from "@/lib/command-center/economics";
import { downloadCsv, toCsv } from "@/lib/command-center/csv";
import { parseAmount } from "@/lib/roi";
import { getStripeEnvironment, paymentsConfigured, paymentsTestMode } from "@/lib/stripe";
import { useI18n } from "@/lib/i18n";
import type { MessageKey } from "@/lib/i18n/messages";
import { Panel } from "@/components/app/status";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { CreditPrices } from "@/components/admin/credit-prices";
import { SecurityPanel } from "@/components/admin/security-panel";
import { CommCenter } from "@/components/admin/comm-center";

type Overview = Extract<Awaited<ReturnType<typeof getOwnerOverview>>, { ok: true }>;
type Row = Overview["rows"][number];

const STATUS_TONE: Record<MarginStatus, string> = {
  healthy: "border-success/30 bg-success/10 text-success",
  below_target: "border-border bg-muted text-foreground",
  warning: "border-warning/30 bg-warning/10 text-warning",
  critical: "border-destructive/30 bg-destructive/10 text-destructive",
  insufficient: "border-border bg-muted text-muted-foreground",
};

function Chip({ tone, children }: { tone: string; children: React.ReactNode }) {
  return (
    <span
      className={`inline-flex items-center rounded-full border px-2 py-0.5 text-2xs font-medium ${tone}`}
    >
      {children}
    </span>
  );
}

function Kpi({ label, value, hint }: { label: string; value: string; hint?: string }) {
  return (
    <Panel>
      <div className="text-xs text-muted-foreground">{label}</div>
      <div className="mt-1 font-display text-2xl font-bold">{value}</div>
      {hint && <div className="text-xs text-muted-foreground">{hint}</div>}
    </Panel>
  );
}

function Table({ head, children }: { head: string[]; children: React.ReactNode }) {
  return (
    <div className="overflow-x-auto rounded-xl border border-border">
      <table className="w-full text-sm">
        <thead className="bg-muted/50 text-left text-xs text-muted-foreground">
          <tr>
            {head.map((h) => (
              <th key={h} scope="col" className="whitespace-nowrap px-4 py-2 font-medium">
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-border">{children}</tbody>
      </table>
    </div>
  );
}

const td = "px-4 py-2.5 align-top";

export function CommandCenter({ data, onRefresh }: { data: Overview; onRefresh: () => void }) {
  const { t, tag } = useI18n();
  const eur = (n: number, digits = 2) =>
    new Intl.NumberFormat(tag, {
      style: "currency",
      currency: "EUR",
      minimumFractionDigits: digits,
      maximumFractionDigits: digits,
    }).format(n);
  const pct = (m: number | null) =>
    m === null ? "–" : new Intl.NumberFormat(tag, { style: "percent" }).format(m);
  const day = (iso: string | null) => (iso ? new Date(iso).toLocaleDateString(tag) : "–");
  const num = (n: number) => n.toLocaleString(tag);
  const statusLabel = (s: string | null) =>
    s && `cc.status.${s}` in STATUS_KEYS ? t(`cc.status.${s}` as MessageKey) : (s ?? "–");
  const marginLabel = (s: MarginStatus) => t(`cc.margin.${s}` as MessageKey);

  const { rows, totals, plans, entitlements } = data;
  const now = useMemo(() => new Date(data.generatedAt), [data.generatedAt]);
  const byPlan = useMemo(() => planEconomics(rows), [rows]);
  const attention = useMemo(() => attentionList(rows, now), [rows, now]);
  const measuredCpc = useMemo(() => costPerCredit(rows), [rows]);
  const nameOf = useMemo(() => new Map(rows.map((r) => [r.id, r.name])), [rows]);
  const planName = (key: string | null) =>
    plans.find((p) => p.key === key)?.name ?? (key && key !== "none" ? key : t("cc.noPlan"));
  const totalMargin = grossMargin(totals.configuredMrr, totals.aiCost30d);

  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("");
  const [plan, setPlan] = useState("");
  const [openId, setOpenId] = useState<string | null>(null);
  const [correct, setCorrect] = useState<Row | null>(null);
  const shown = rows.filter(
    (r) =>
      (!query || r.name.toLowerCase().includes(query.trim().toLowerCase())) &&
      (!status || r.subStatus === status) &&
      (!plan || r.plan === plan),
  );
  const opened = rows.find((r) => r.id === openId) ?? null;

  const customersCsv = () =>
    toCsv(
      [
        "customer",
        "since",
        "plan",
        "status",
        "users",
        "revenue_month_eur_excl_vat",
        "credit_balance",
        "credits_used_this_month",
        "credits_used_30d",
        "ai_cost_30d_eur",
        "margin",
        "assessment",
      ],
      rows.map((r) => [
        r.name,
        r.created_at.slice(0, 10),
        r.plan ?? "",
        r.subStatus ?? "",
        r.members,
        r.mrr.toFixed(2),
        r.balance,
        r.creditsMonth,
        r.credits30d,
        r.aiCost30d.toFixed(4),
        grossMargin(r.mrr, r.aiCost30d)?.toFixed(4) ?? "",
        marginStatus({ revenue: r.mrr, cost: r.aiCost30d, calls: r.aiCalls30d }),
      ]),
    );
  const plansCsv = () =>
    toCsv(
      [
        "plan",
        "customers",
        "paying",
        "revenue_month_eur_excl_vat",
        "ai_cost_30d_eur",
        "requests_30d",
        "credits_30d",
        "margin",
        "assessment",
        "cost_per_credit_eur",
      ],
      byPlan.map((p) => [
        p.plan,
        p.customers,
        p.paying,
        p.revenue.toFixed(2),
        p.cost.toFixed(4),
        p.calls,
        p.credits,
        p.margin?.toFixed(4) ?? "",
        p.status,
        p.costPerCredit?.toFixed(5) ?? "",
      ]),
    );

  return (
    <div>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground">
        <span>{t("cc.updated", { date: now.toLocaleString(tag) })}</span>
        <Button size="sm" variant="outline" onClick={onRefresh}>
          {t("cc.refresh")}
        </Button>
      </div>
      {paymentsTestMode && (
        <p className="mb-4 rounded-md border border-warning/40 bg-warning/10 px-3 py-2 text-sm">
          {t("cc.testMode")}
        </p>
      )}
      {data.truncated && (
        <p
          role="alert"
          className="mb-4 rounded-md border border-destructive/40 bg-destructive/10 px-3 py-2 text-sm"
        >
          {t("cc.truncated")}
        </p>
      )}
      <Tabs defaultValue="overview">
        <TabsList className="h-auto flex-wrap justify-start">
          {(
            [
              "overview",
              "customers",
              "plans",
              "credits",
              "margin",
              "payments",
              "reports",
              "comm",
              "log",
            ] as const
          ).map((k) => (
            <TabsTrigger key={k} value={k}>
              {t(`cc.tab.${k}` as MessageKey)}
            </TabsTrigger>
          ))}
        </TabsList>

        <TabsContent value="overview" className="mt-6 space-y-8">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <Kpi label={t("cc.kpi.customers")} value={num(totals.orgs)} />
            <Kpi label={t("cc.kpi.paying")} value={num(totals.active)} />
            <Kpi label={t("cc.kpi.trial")} value={num(totals.trialing)} />
            <Kpi label={t("cc.kpi.pastDue")} value={num(totals.pastDue)} />
            <Kpi label={t("cc.kpi.mrr")} value={eur(totals.configuredMrr)} />
            <Kpi
              label={t("cc.kpi.aiCost")}
              value={eur(totals.aiCost30d)}
              hint={t("cc.kpi.requests", { n: num(totals.aiCalls30d) })}
            />
            <Kpi label={t("cc.kpi.credits")} value={num(totals.credits30d)} />
            <Kpi
              label={t("cc.kpi.margin")}
              value={pct(totalMargin)}
              hint={marginLabel(
                marginStatus({
                  revenue: totals.configuredMrr,
                  cost: totals.aiCost30d,
                  calls: totals.aiCalls30d,
                }),
              )}
            />
          </div>
          <section>
            <h2 className="mb-3 font-semibold">{t("cc.byPlan")}</h2>
            <Table
              head={[
                t("cc.col.plan"),
                t("cc.kpi.customers"),
                t("cc.kpi.paying"),
                t("cc.col.revenue"),
              ]}
            >
              {byPlan.map((p) => (
                <tr key={p.plan}>
                  <td className={td}>{planName(p.plan)}</td>
                  <td className={td}>{num(p.customers)}</td>
                  <td className={td}>{num(p.paying)}</td>
                  <td className={td}>{eur(p.revenue)}</td>
                </tr>
              ))}
            </Table>
          </section>
          <section>
            <h2 className="mb-3 font-semibold">{t("cc.attention")}</h2>
            {attention.length === 0 ? (
              <p className="text-sm text-muted-foreground">{t("cc.attention.none")}</p>
            ) : (
              <ul className="divide-y divide-border rounded-xl border border-border text-sm">
                {attention.map((a) => (
                  <li
                    key={`${a.kind}-${a.id}`}
                    className="flex flex-wrap items-center justify-between gap-2 px-4 py-2.5"
                  >
                    <span>
                      <span className="font-medium">{nameOf.get(a.id)}</span>
                      <span className="text-muted-foreground">
                        {" · "}
                        {t(`cc.att.${a.kind}` as MessageKey)}
                      </span>
                    </span>
                    <Button size="sm" variant="outline" onClick={() => setOpenId(a.id)}>
                      {t("cc.open")}
                    </Button>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </TabsContent>

        <TabsContent value="customers" className="mt-6 space-y-4">
          <div className="flex flex-wrap gap-2">
            <Input
              className="max-w-xs"
              type="search"
              aria-label={t("cc.search")}
              placeholder={t("cc.search")}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
            <select
              aria-label={t("cc.col.status")}
              className="rounded-md border border-input bg-background px-3 text-sm"
              value={status}
              onChange={(e) => setStatus(e.target.value)}
            >
              <option value="">{t("cc.filter.all")}</option>
              {Object.keys(STATUS_KEYS).map((k) => (
                <option key={k} value={k.slice("cc.status.".length)}>
                  {t(k as MessageKey)}
                </option>
              ))}
            </select>
            <select
              aria-label={t("cc.col.plan")}
              className="rounded-md border border-input bg-background px-3 text-sm"
              value={plan}
              onChange={(e) => setPlan(e.target.value)}
            >
              <option value="">{t("cc.filter.allPlans")}</option>
              {plans.map((p) => (
                <option key={p.key} value={p.key}>
                  {p.name}
                </option>
              ))}
            </select>
          </div>
          {shown.length === 0 ? (
            <p className="text-sm text-muted-foreground">{t("cc.none")}</p>
          ) : (
            <Table
              head={[
                t("cc.col.customer"),
                t("cc.col.plan"),
                t("cc.col.status"),
                t("cc.col.members"),
                t("cc.col.mrr"),
                t("cc.col.balance"),
                "",
              ]}
            >
              {shown.map((r) => (
                <tr key={r.id}>
                  <td className={td}>
                    <div className="font-medium">{r.name}</div>
                    <div className="text-xs text-muted-foreground">
                      {t("cc.col.since")}: {day(r.created_at)}
                    </div>
                  </td>
                  <td className={td}>{planName(r.plan)}</td>
                  <td className={td}>
                    <div>{statusLabel(r.subStatus)}</div>
                    {r.subStatus === "trialing" && r.trialEndsAt && (
                      <div className="text-xs text-muted-foreground">
                        {t("cc.trialUntil", { date: day(r.trialEndsAt) })}
                      </div>
                    )}
                    {r.cancelAtEnd && r.periodEnd && (
                      <div className="text-xs text-muted-foreground">
                        {t("cc.cancelAt", { date: day(r.periodEnd) })}
                      </div>
                    )}
                  </td>
                  <td className={td}>{num(r.members)}</td>
                  <td className={td}>{eur(r.mrr)}</td>
                  <td className={td}>{num(r.balance)}</td>
                  <td className={`${td} text-right`}>
                    <Button size="sm" variant="outline" onClick={() => setOpenId(r.id)}>
                      {t("cc.open")}
                    </Button>
                  </td>
                </tr>
              ))}
            </Table>
          )}
        </TabsContent>

        <TabsContent value="plans" className="mt-6 space-y-6">
          <Table
            head={[
              t("cc.col.plan"),
              t("cc.col.price"),
              t("cc.col.priceYear"),
              t("cc.col.included"),
              t("cc.col.onSale"),
              t("cc.kpi.customers"),
            ]}
          >
            {plans.map((p) => (
              <tr key={p.key} className={p.active && p.is_public ? "" : "text-muted-foreground"}>
                <td className={td}>
                  <div className="font-medium">{p.name}</div>
                  {!(p.active && p.is_public) && p.key !== "trial" && (
                    <div className="text-xs">{t("cc.plans.retired")}</div>
                  )}
                </td>
                <td className={td}>
                  {p.price_monthly_eur === null ? "–" : eur(Number(p.price_monthly_eur))}
                </td>
                <td className={td}>
                  {p.price_yearly_eur === null ? "–" : eur(Number(p.price_yearly_eur))}
                </td>
                <td className={td}>{num(p.monthly_credits)}</td>
                <td className={td}>{p.active && p.is_public ? t("cc.yes") : t("cc.no")}</td>
                <td className={td}>{num(rows.filter((r) => r.plan === p.key).length)}</td>
              </tr>
            ))}
          </Table>
          <section>
            <h2 className="mb-3 font-semibold">{t("cc.plans.limits")}</h2>
            <Table
              head={[t("cc.col.plan"), ...FEATURES.map((f) => t(`cc.feature.${f}` as MessageKey))]}
            >
              {plans
                .filter((p) => p.active && (p.is_public || p.key === "trial"))
                .map((p) => (
                  <tr key={p.key}>
                    <td className={`${td} font-medium`}>{p.name}</td>
                    {FEATURES.map((f) => {
                      const e = entitlements.find(
                        (x) => x.plan_key === p.key && x.feature_key === f,
                      );
                      return (
                        <td key={f} className={td}>
                          {!e
                            ? t("cc.notIncluded")
                            : e.limit_value === null
                              ? t("cc.unlimited")
                              : num(e.limit_value)}
                        </td>
                      );
                    })}
                  </tr>
                ))}
            </Table>
          </section>
          <p className="text-sm text-muted-foreground">{t("cc.plans.note")}</p>
        </TabsContent>

        <TabsContent value="credits" className="mt-6 space-y-6">
          <p className="text-sm text-muted-foreground">{t("cc.credits.note")}</p>
          <Table
            head={[
              t("cc.col.customer"),
              t("cc.col.plan"),
              t("cc.col.balance"),
              t("cc.col.usedMonth"),
              t("cc.col.used30"),
              "",
            ]}
          >
            {rows.map((r) => {
              const level = creditAlertLevel(r.creditsMonth, r.allowance);
              return (
                <tr key={r.id}>
                  <td className={`${td} font-medium`}>{r.name}</td>
                  <td className={td}>{planName(r.plan)}</td>
                  <td className={td}>{num(r.balance)}</td>
                  <td className={td}>
                    {num(r.creditsMonth)}
                    {r.allowance > 0 && (
                      <span className="text-muted-foreground"> / {num(r.allowance)}</span>
                    )}
                    {level && (
                      <div className="mt-1">
                        <Chip
                          tone={
                            level === 100
                              ? STATUS_TONE.critical
                              : level === 80
                                ? STATUS_TONE.warning
                                : STATUS_TONE.below_target
                          }
                        >
                          {t("cc.credits.level", { n: level })}
                        </Chip>
                      </div>
                    )}
                  </td>
                  <td className={td}>{num(r.credits30d)}</td>
                  <td className={`${td} text-right`}>
                    <Button size="sm" variant="outline" onClick={() => setCorrect(r)}>
                      {t("cc.correct.action")}
                    </Button>
                  </td>
                </tr>
              );
            })}
          </Table>
          <CreditPrices />
        </TabsContent>

        <TabsContent value="margin" className="mt-6 space-y-8">
          <p className="text-sm text-muted-foreground">{t("cc.margin.note")}</p>
          <section>
            <h2 className="mb-3 font-semibold">{t("cc.margin.byPlan")}</h2>
            <Table
              head={[
                t("cc.col.plan"),
                t("cc.kpi.paying"),
                t("cc.col.revenue"),
                t("cc.col.cost"),
                t("cc.col.costPerCredit"),
                t("cc.col.margin"),
                t("cc.col.judgement"),
              ]}
            >
              {byPlan.map((p) => (
                <tr key={p.plan}>
                  <td className={`${td} font-medium`}>{planName(p.plan)}</td>
                  <td className={td}>{num(p.paying)}</td>
                  <td className={td}>{eur(p.revenue)}</td>
                  <td className={td}>{eur(p.cost)}</td>
                  <td className={td}>{p.costPerCredit === null ? "–" : eur(p.costPerCredit, 4)}</td>
                  <td className={td}>{p.status === "insufficient" ? "–" : pct(p.margin)}</td>
                  <td className={td}>
                    <Chip tone={STATUS_TONE[p.status]}>{marginLabel(p.status)}</Chip>
                    <div className="mt-1 max-w-xs text-xs text-muted-foreground">
                      {t(`cc.rec.${p.status}` as MessageKey)}
                    </div>
                  </td>
                </tr>
              ))}
            </Table>
          </section>
          <section>
            <h2 className="mb-3 font-semibold">{t("cc.margin.byCustomer")}</h2>
            <Table
              head={[
                t("cc.col.customer"),
                t("cc.col.plan"),
                t("cc.col.revenue"),
                t("cc.col.aiCost"),
                t("cc.col.margin"),
                t("cc.col.judgement"),
              ]}
            >
              {rows.map((r) => {
                const s = marginStatus({
                  revenue: r.mrr,
                  cost: r.aiCost30d,
                  calls: r.aiCalls30d,
                });
                return (
                  <tr key={r.id}>
                    <td className={`${td} font-medium`}>{r.name}</td>
                    <td className={td}>{planName(r.plan)}</td>
                    <td className={td}>{eur(r.mrr)}</td>
                    <td className={td}>{eur(r.aiCost30d)}</td>
                    <td className={td}>
                      {s === "insufficient" ? "–" : pct(grossMargin(r.mrr, r.aiCost30d))}
                    </td>
                    <td className={td}>
                      <Chip tone={STATUS_TONE[s]}>{marginLabel(s)}</Chip>
                    </td>
                  </tr>
                );
              })}
            </Table>
          </section>
          <section>
            <h2 className="mb-2 font-semibold">{t("cc.margin.byFeature")}</h2>
            <p className="text-sm text-muted-foreground">{t("cc.margin.byFeatureNote")}</p>
          </section>
          <Simulator plans={plans} measuredCpc={measuredCpc} eur={eur} pct={pct} />
        </TabsContent>

        <TabsContent value="payments" className="mt-6">
          <Invoices eur={eur} />
        </TabsContent>

        <TabsContent value="reports" className="mt-6 space-y-4">
          <p className="text-sm text-muted-foreground">{t("cc.rep.desc")}</p>
          <ReportRow
            label={t("cc.rep.customers")}
            onDownload={() => downloadCsv(`upnova-customers-${stamp(now)}.csv`, customersCsv())}
          />
          <ReportRow
            label={t("cc.rep.plans")}
            onDownload={() => downloadCsv(`upnova-margin-per-plan-${stamp(now)}.csv`, plansCsv())}
          />
          <AuditReport stamp={stamp(now)} nameOf={nameOf} />
        </TabsContent>

        <TabsContent value="comm" className="mt-6">
          <CommCenter orgs={rows.map((r) => ({ id: r.id, name: r.name }))} />
        </TabsContent>

        <TabsContent value="log" className="mt-6 space-y-8">
          <AuditLog nameOf={nameOf} />
          <SecurityPanel />
        </TabsContent>
      </Tabs>

      <CustomerDialog
        row={opened}
        plans={plans}
        planName={planName(opened?.plan ?? null)}
        statusLabel={statusLabel(opened?.subStatus ?? null)}
        onClose={() => setOpenId(null)}
        onCorrect={(r) => {
          setOpenId(null);
          setCorrect(r);
        }}
        eur={eur}
      />
      <CorrectionDialog row={correct} onClose={() => setCorrect(null)} onDone={onRefresh} />
    </div>
  );
}

const STATUS_KEYS = {
  "cc.status.trialing": true,
  "cc.status.active": true,
  "cc.status.past_due": true,
  "cc.status.canceled": true,
} as const;
const FEATURES = ["workspaces", "seats", "documents", "integrations"] as const;
const stamp = (d: Date) => d.toISOString().slice(0, 10);

function ReportRow({ label, onDownload }: { label: string; onDownload: () => void }) {
  const { t } = useI18n();
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border px-4 py-3">
      <span className="text-sm font-medium">{label}</span>
      <Button size="sm" variant="outline" onClick={onDownload}>
        {t("cc.rep.download")}
      </Button>
    </div>
  );
}

function useAuditLog() {
  const load = useServerFn(getOwnerAuditLog);
  return useQuery({ queryKey: ["owner", "audit"], queryFn: () => load() });
}

function AuditReport({ stamp: s, nameOf }: { stamp: string; nameOf: Map<string, string> }) {
  const { t } = useI18n();
  const q = useAuditLog();
  const rows = q.data?.ok ? q.data.rows : null;
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border px-4 py-3">
      <span className="text-sm font-medium">{t("cc.rep.log")}</span>
      <Button
        size="sm"
        variant="outline"
        disabled={!rows}
        onClick={() =>
          rows &&
          downloadCsv(
            `upnova-changes-${s}.csv`,
            toCsv(
              ["date", "customer", "action", "actor", "details"],
              rows.map((r) => [
                r.created_at,
                r.org_id ? (nameOf.get(r.org_id) ?? r.org_id) : "",
                r.action,
                r.actor_id ?? "system",
                r.metadata,
              ]),
            ),
          )
        }
      >
        {t("cc.rep.download")}
      </Button>
    </div>
  );
}

function AuditLog({ nameOf }: { nameOf: Map<string, string> }) {
  const { t, tag } = useI18n();
  const q = useAuditLog();
  return (
    <section>
      <h2 className="mb-1 font-semibold">{t("cc.log.title")}</h2>
      <p className="mb-3 text-sm text-muted-foreground">{t("cc.log.desc")}</p>
      {q.isLoading ? (
        <p className="text-sm text-muted-foreground">{t("own.loading")}</p>
      ) : !q.data?.ok ? (
        <div role="alert">
          <p className="text-sm">{t("cc.detail.failed")}</p>
          <Button className="mt-2" size="sm" variant="outline" onClick={() => q.refetch()}>
            {t("pg.retry")}
          </Button>
        </div>
      ) : q.data.rows.length === 0 ? (
        <p className="text-sm text-muted-foreground">{t("cc.detail.empty")}</p>
      ) : (
        <Table
          head={[t("cc.col.date"), t("cc.col.customer"), t("cc.col.what"), t("cc.col.detail")]}
        >
          {q.data.rows.map((r) => (
            <tr key={r.id}>
              <td className={`${td} whitespace-nowrap`}>
                {new Date(r.created_at).toLocaleString(tag)}
              </td>
              <td className={td}>{r.org_id ? (nameOf.get(r.org_id) ?? "–") : "–"}</td>
              <td className={td}>
                <div>{r.action}</div>
                <div className="text-xs text-muted-foreground">
                  {r.actor_id
                    ? t("cc.log.user", { id: r.actor_id.slice(0, 8) })
                    : t("cc.log.system")}
                </div>
              </td>
              <td className={`${td} break-words text-muted-foreground`}>{r.metadata}</td>
            </tr>
          ))}
        </Table>
      )}
    </section>
  );
}

function Invoices({ eur }: { eur: (n: number) => string }) {
  const { t, tag } = useI18n();
  const load = useServerFn(getOwnerInvoices);
  const q = useQuery({
    queryKey: ["owner", "invoices"],
    enabled: paymentsConfigured,
    queryFn: () => load({ data: { environment: getStripeEnvironment() } }),
  });
  if (!paymentsConfigured)
    return <p className="text-sm text-muted-foreground">{t("cc.pay.notConfigured")}</p>;
  if (q.isLoading) return <p className="text-sm text-muted-foreground">{t("own.loading")}</p>;
  if (!q.data?.ok)
    return (
      <div role="alert">
        <p className="text-sm">{t("cc.pay.failed")}</p>
        <Button className="mt-2" size="sm" variant="outline" onClick={() => q.refetch()}>
          {t("pg.retry")}
        </Button>
      </div>
    );
  return (
    <div className="space-y-3">
      <p className="text-sm text-muted-foreground">
        {t("cc.pay.note", { mode: t(`cc.pay.mode.${q.data.environment}` as MessageKey) })}
      </p>
      {q.data.rows.length === 0 ? (
        <p className="text-sm text-muted-foreground">{t("cc.pay.none")}</p>
      ) : (
        <Table
          head={[
            t("cc.col.date"),
            t("cc.col.number"),
            t("cc.col.customer"),
            t("cc.col.amount"),
            t("cc.col.status"),
          ]}
        >
          {q.data.rows.map((i) => (
            <tr key={i.id}>
              <td className={td}>{new Date(i.created).toLocaleDateString(tag)}</td>
              <td className={td}>{i.number || "–"}</td>
              <td className={td}>{i.customer || "–"}</td>
              <td className={td}>
                {i.currency === "EUR" ? eur(i.total) : `${i.total} ${i.currency}`}
              </td>
              <td className={td}>{i.status}</td>
            </tr>
          ))}
        </Table>
      )}
    </div>
  );
}

function Simulator({
  plans,
  measuredCpc,
  eur,
  pct,
}: {
  plans: Overview["plans"];
  measuredCpc: number | null;
  eur: (n: number, digits?: number) => string;
  pct: (m: number | null) => string;
}) {
  const { t } = useI18n();
  const sellable = plans.filter((p) => p.active && p.is_public && p.price_monthly_eur);
  const first = sellable[0];
  const [price, setPrice] = useState(first ? String(Number(first.price_monthly_eur)) : "");
  const [credits, setCredits] = useState(first ? String(first.monthly_credits) : "");
  const [cpc, setCpc] = useState(measuredCpc ? measuredCpc.toFixed(4) : "");
  const [use, setUse] = useState("100");
  const [other, setOther] = useState("");
  const result = simulatePlan({
    priceMonthly: parseAmount(price),
    monthlyCredits: parseAmount(credits),
    costPerCredit: parseAmount(cpc),
    utilisation: parseAmount(use) / 100,
    otherCostPerCustomer: parseAmount(other),
  });
  const ready = parseAmount(price) > 0 && parseAmount(cpc) > 0;
  const field = (id: string, label: string, value: string, set: (v: string) => void) => (
    <div>
      <Label htmlFor={id}>{label}</Label>
      <Input
        id={id}
        className="mt-1"
        inputMode="decimal"
        value={value}
        onChange={(e) => set(e.target.value)}
        onFocus={(e) => e.target.select()}
      />
    </div>
  );
  return (
    <section className="rounded-xl border border-border p-5">
      <h2 className="font-semibold">{t("cc.sim.title")}</h2>
      <p className="mt-1 text-sm text-muted-foreground">{t("cc.sim.desc")}</p>
      <div className="mt-4 grid gap-4 md:grid-cols-3">
        <div>
          <Label htmlFor="sim-plan">{t("cc.sim.plan")}</Label>
          <select
            id="sim-plan"
            className="mt-1 h-9 w-full rounded-md border border-input bg-background px-3 text-sm"
            defaultValue={first?.key ?? ""}
            onChange={(e) => {
              const p = sellable.find((x) => x.key === e.target.value);
              if (!p) return;
              setPrice(String(Number(p.price_monthly_eur)));
              setCredits(String(p.monthly_credits));
            }}
          >
            {sellable.map((p) => (
              <option key={p.key} value={p.key}>
                {p.name}
              </option>
            ))}
          </select>
        </div>
        {field("sim-price", t("cc.sim.price"), price, setPrice)}
        {field("sim-credits", t("cc.sim.credits"), credits, setCredits)}
        <div>
          {field("sim-cpc", t("cc.sim.cpc"), cpc, setCpc)}
          <p className="mt-1 text-xs text-muted-foreground">
            {measuredCpc
              ? t("cc.sim.cpcMeasured", { value: eur(measuredCpc, 4) })
              : t("cc.sim.cpcNone")}
          </p>
        </div>
        {field("sim-use", t("cc.sim.use"), use, setUse)}
        {field("sim-other", t("cc.sim.other"), other, setOther)}
      </div>
      <dl className="mt-5 grid gap-4 text-sm sm:grid-cols-2 lg:grid-cols-4" aria-live="polite">
        <div>
          <dt className="text-xs text-muted-foreground">{t("cc.sim.cost")}</dt>
          <dd className="mt-1 font-semibold">{ready ? eur(result.cost) : "–"}</dd>
        </div>
        <div>
          <dt className="text-xs text-muted-foreground">{t("cc.col.margin")}</dt>
          <dd className="mt-1 font-semibold">
            {ready ? pct(result.margin) : "–"}{" "}
            {ready && (
              <Chip tone={STATUS_TONE[result.status]}>
                {t(`cc.margin.${result.status}` as MessageKey)}
              </Chip>
            )}
          </dd>
        </div>
        <div>
          <dt className="text-xs text-muted-foreground">{t("cc.sim.minPrice")}</dt>
          <dd className="mt-1 font-semibold">{ready ? eur(result.minPriceForTarget) : "–"}</dd>
        </div>
        <div>
          <dt className="text-xs text-muted-foreground">{t("cc.sim.maxCredits")}</dt>
          <dd className="mt-1 font-semibold">
            {ready && result.maxCreditsForTarget !== null
              ? result.maxCreditsForTarget.toLocaleString()
              : "–"}
          </dd>
        </div>
      </dl>
    </section>
  );
}

function CustomerDialog({
  row,
  plans,
  planName,
  statusLabel,
  onClose,
  onCorrect,
  eur,
}: {
  row: Row | null;
  plans: Overview["plans"];
  planName: string;
  statusLabel: string;
  onClose: () => void;
  onCorrect: (r: Row) => void;
  eur: (n: number, digits?: number) => string;
}) {
  const { t, tag } = useI18n();
  const load = useServerFn(getOwnerCustomer);
  const q = useQuery({
    queryKey: ["owner", "customer", row?.id],
    enabled: !!row,
    queryFn: () => load({ data: { orgId: row!.id } }),
  });
  const when = (iso: string) => new Date(iso).toLocaleString(tag);
  const qc = useQueryClient();
  const [nextPlan, setNextPlan] = useState("");
  const [saving, setSaving] = useState(false);
  // Manual plan override without payment; the database allows it only for the Platform Owner with two-step
  // verification and records the change itself.
  async function applyPlan() {
    if (!row || !nextPlan || nextPlan === row.plan || saving) return;
    setSaving(true);
    try {
      const { error } = await supabase
        .from("subscriptions")
        .update({ plan_key: nextPlan, status: nextPlan === "trial" ? "trialing" : "active" })
        .eq("org_id", row.id);
      if (error) toast.error(t("own.notAllowed"));
      else {
        toast.success(t("own.planUpdated"));
        setNextPlan("");
        await qc.invalidateQueries({ queryKey: ["owner"] });
      }
    } finally {
      setSaving(false);
    }
  }
  return (
    <Dialog open={!!row} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="max-h-[90vh] max-w-3xl overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{row?.name ?? t("cc.detail.title")}</DialogTitle>
          <DialogDescription>
            {planName} · {statusLabel}
            {row ? ` · ${t("cc.col.balance")}: ${row.balance.toLocaleString(tag)}` : ""}
          </DialogDescription>
        </DialogHeader>
        {q.isLoading ? (
          <p className="text-sm text-muted-foreground">{t("own.loading")}</p>
        ) : !q.data?.ok ? (
          <div role="alert">
            <p className="text-sm">{t("cc.detail.failed")}</p>
            <Button className="mt-2" size="sm" variant="outline" onClick={() => q.refetch()}>
              {t("pg.retry")}
            </Button>
          </div>
        ) : (
          <div className="space-y-6 text-sm">
            <section>
              <h3 className="mb-2 font-semibold">{t("cc.detail.ledger")}</h3>
              {q.data.ledger.length === 0 ? (
                <p className="text-muted-foreground">{t("cc.detail.empty")}</p>
              ) : (
                <Table
                  head={[
                    t("cc.col.date"),
                    t("cc.col.amount"),
                    t("cc.col.what"),
                    t("cc.col.detail"),
                  ]}
                >
                  {q.data.ledger.map((l) => (
                    <tr key={l.id}>
                      <td className={`${td} whitespace-nowrap`}>{when(l.created_at)}</td>
                      <td className={td}>{l.delta > 0 ? `+${l.delta}` : l.delta}</td>
                      <td className={td}>{l.reason}</td>
                      <td className={`${td} break-all text-muted-foreground`}>{l.ref}</td>
                    </tr>
                  ))}
                </Table>
              )}
            </section>
            <section>
              <h3 className="mb-2 font-semibold">{t("cc.detail.usage")}</h3>
              {q.data.usage.length === 0 ? (
                <p className="text-muted-foreground">{t("cc.detail.empty")}</p>
              ) : (
                <Table head={[t("cc.col.date"), "Model", t("cc.tab.credits"), t("cc.col.cost")]}>
                  {q.data.usage.map((u) => (
                    <tr key={u.id}>
                      <td className={`${td} whitespace-nowrap`}>{when(u.created_at)}</td>
                      <td className={td}>{u.model}</td>
                      <td className={td}>{u.credits_charged}</td>
                      <td className={td}>{eur(Number(u.cost_estimate_eur), 4)}</td>
                    </tr>
                  ))}
                </Table>
              )}
            </section>
            <section>
              <h3 className="mb-2 font-semibold">{t("cc.detail.history")}</h3>
              {q.data.audit.length === 0 ? (
                <p className="text-muted-foreground">{t("cc.detail.empty")}</p>
              ) : (
                <Table head={[t("cc.col.date"), t("cc.col.what"), t("cc.col.detail")]}>
                  {q.data.audit.map((a) => (
                    <tr key={a.id}>
                      <td className={`${td} whitespace-nowrap`}>{when(a.created_at)}</td>
                      <td className={td}>{a.action}</td>
                      <td className={`${td} break-words text-muted-foreground`}>{a.metadata}</td>
                    </tr>
                  ))}
                </Table>
              )}
            </section>
          </div>
        )}
        <DialogFooter className="flex-wrap gap-2 sm:justify-between">
          {row && (
            <div className="flex flex-wrap items-center gap-2">
              <select
                aria-label={t("own.col.plan")}
                className="h-9 rounded-md border border-input bg-background px-3 text-sm"
                value={nextPlan || row.plan || ""}
                onChange={(e) => setNextPlan(e.target.value)}
              >
                {plans.map((p) => (
                  <option key={p.key} value={p.key}>
                    {p.name}
                  </option>
                ))}
              </select>
              <Button
                variant="outline"
                disabled={!nextPlan || nextPlan === row.plan || saving}
                onClick={applyPlan}
              >
                {t("own.apply")}
              </Button>
            </div>
          )}
          {row && (
            <Button variant="outline" onClick={() => onCorrect(row)}>
              {t("cc.correct.title")}
            </Button>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

/** A credit correction is recorded with the amount, the owner and a reason; the database refuses it without the owner role and two-step verification. */
function CorrectionDialog({
  row,
  onClose,
  onDone,
}: {
  row: Row | null;
  onClose: () => void;
  onDone: () => void;
}) {
  const { t } = useI18n();
  const qc = useQueryClient();
  const [amount, setAmount] = useState("");
  const [reason, setReason] = useState("");
  const [busy, setBusy] = useState(false);
  const n = /^-?\d{1,6}$/.test(amount.trim()) ? parseInt(amount.trim(), 10) : 0;
  const valid = n !== 0 && Math.abs(n) <= 100000 && reason.trim().length >= 10;
  const close = () => {
    setAmount("");
    setReason("");
    onClose();
  };
  async function submit(e: React.FormEvent) {
    e.preventDefault();
    // One correction at a time: a second click while saving would record it twice.
    if (!row || !valid || busy) return;
    setBusy(true);
    try {
      const { error } = await supabase.rpc("admin_grant_credits", {
        _org: row.id,
        _amount: n,
        _note: reason.trim().slice(0, 200),
      });
      if (error) toast.error(t("cc.correct.refused"));
      else {
        toast.success(t("cc.correct.done"));
        await qc.invalidateQueries({ queryKey: ["owner"] });
        onDone();
        close();
      }
    } finally {
      setBusy(false);
    }
  }
  return (
    <Dialog open={!!row} onOpenChange={(o) => !o && close()}>
      <DialogContent>
        <form onSubmit={submit} className="space-y-4">
          <DialogHeader>
            <DialogTitle>{t("cc.correct.title")}</DialogTitle>
            <DialogDescription>{t("cc.correct.desc", { name: row?.name ?? "" })}</DialogDescription>
          </DialogHeader>
          <div>
            <Label htmlFor="cc-amount">{t("cc.correct.amount")}</Label>
            <Input
              id="cc-amount"
              className="mt-1"
              inputMode="numeric"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              required
            />
          </div>
          <div>
            <Label htmlFor="cc-reason">{t("cc.correct.reason")}</Label>
            <Textarea
              id="cc-reason"
              className="mt-1"
              rows={3}
              maxLength={200}
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              required
            />
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={close}>
              {t("cc.correct.cancel")}
            </Button>
            <Button type="submit" disabled={!valid || busy}>
              {t("cc.correct.confirm")}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
