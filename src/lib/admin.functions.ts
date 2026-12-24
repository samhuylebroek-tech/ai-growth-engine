import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { platformOwnerGate } from "@/lib/security/owner";
import { readAllRows } from "@/lib/pagination";
import { z } from "zod";
import { monthlyRevenue } from "@/lib/command-center/economics";

// Owner command center data. Authorization: exact Platform Owner role plus a two-step verified session, checked
// before every read; all reads go through RLS policies that grant platform staff read access (no service-role
// client). Nothing here writes: corrections use role-checked database functions that record who and why.
const MAX_ROWS = 100_000;

export const getOwnerOverview = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const sb = context.supabase;
    const gate = await platformOwnerGate(sb, context.claims, "owner_center");
    if (gate !== "ok") return { ok: false as const, error: gate };
    const now = new Date();
    const since = new Date(now.getTime() - 30 * 864e5).toISOString();
    const monthStart = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1)).toISOString();
    const [orgs, subs, plans, ents, usage, ledger, members] = await Promise.all([
      readAllRows(
        (from, to) =>
          sb
            .from("organizations")
            .select("id,name,type,status,created_at")
            .order("created_at", { ascending: false })
            .order("id")
            .range(from, to),
        20000,
      ),
      readAllRows(
        (from, to) => sb.from("subscriptions").select("*").order("org_id").range(from, to),
        20000,
      ),
      sb.from("plans").select("*").order("tier"),
      sb.from("plan_entitlements").select("*").order("plan_key").order("feature_key"),
      readAllRows(
        (from, to) =>
          sb
            .from("ai_usage_events")
            .select("org_id,cost_estimate_eur,credits_charged,created_at")
            .gte("created_at", since < monthStart ? since : monthStart)
            .order("id")
            .range(from, to),
        MAX_ROWS,
      ),
      readAllRows(
        (from, to) => sb.from("credit_ledger").select("org_id,delta").order("id").range(from, to),
        MAX_ROWS,
      ),
      readAllRows(
        (from, to) =>
          sb
            .from("organization_members")
            .select("org_id,user_id")
            .order("org_id")
            .order("user_id")
            .range(from, to),
        MAX_ROWS,
      ),
    ]);
    for (const result of [orgs, subs, plans, ents, usage, ledger, members])
      if (result.error) return { ok: false as const, error: "load_failed" as const };
    // A total from a cut-off list would look exact while being too low, so the screen is told.
    const truncated =
      (orgs.count ?? 0) > 20000 ||
      (subs.count ?? 0) > 20000 ||
      (usage.count ?? 0) > MAX_ROWS ||
      (ledger.count ?? 0) > MAX_ROWS ||
      (members.count ?? 0) > MAX_ROWS;
    const planMap = new Map((plans.data ?? []).map((p) => [p.key, p]));
    const use = new Map<string, { cost: number; credits: number; calls: number; month: number }>();
    for (const u of usage.data ?? []) {
      const c = use.get(u.org_id) ?? { cost: 0, credits: 0, calls: 0, month: 0 };
      if (u.created_at >= since) {
        c.cost += Number(u.cost_estimate_eur);
        c.credits += u.credits_charged;
        c.calls += 1;
      }
      if (u.created_at >= monthStart) c.month += u.credits_charged;
      use.set(u.org_id, c);
    }
    const balance = new Map<string, number>();
    for (const l of ledger.data ?? [])
      balance.set(l.org_id, (balance.get(l.org_id) ?? 0) + l.delta);
    const seats = new Map<string, number>();
    for (const m of members.data ?? []) seats.set(m.org_id, (seats.get(m.org_id) ?? 0) + 1);
    const subMap = new Map((subs.data ?? []).map((s) => [s.org_id, s]));
    const rows = (orgs.data ?? []).map((o) => {
      const s = subMap.get(o.id);
      const p = s ? planMap.get(s.plan_key) : undefined;
      const mrr = monthlyRevenue(s?.status, s?.billing_cycle, p);
      const u = use.get(o.id) ?? { cost: 0, credits: 0, calls: 0, month: 0 };
      return {
        ...o,
        plan: s?.plan_key ?? null,
        planName: p?.name ?? null,
        subStatus: s?.status ?? null,
        cycle: s?.billing_cycle ?? null,
        trialEndsAt: s?.trial_ends_at ?? null,
        periodEnd: s?.current_period_end ?? null,
        cancelAtEnd: !!s?.cancel_at_period_end,
        provider: s?.provider ?? null,
        mrr,
        configuredMrr: mrr,
        aiCost30d: u.cost,
        aiCalls30d: u.calls,
        credits30d: u.credits,
        creditsMonth: u.month,
        allowance: p?.monthly_credits ?? 0,
        balance: balance.get(o.id) ?? 0,
        members: seats.get(o.id) ?? 0,
        margin30d: mrr - u.cost,
      };
    });
    const totals = {
      orgs: rows.length,
      trialing: rows.filter((r) => r.subStatus === "trialing").length,
      active: rows.filter((r) => r.subStatus === "active").length,
      pastDue: rows.filter((r) => r.subStatus === "past_due").length,
      canceled: rows.filter((r) => r.subStatus === "canceled").length,
      configuredMrr: rows.reduce((a, r) => a + r.mrr, 0),
      aiCost30d: rows.reduce((a, r) => a + r.aiCost30d, 0),
      aiCalls30d: rows.reduce((a, r) => a + r.aiCalls30d, 0),
      credits30d: rows.reduce((a, r) => a + r.credits30d, 0),
    };
    return {
      ok: true as const,
      rows,
      totals,
      plans: plans.data ?? [],
      entitlements: ents.data ?? [],
      truncated,
      generatedAt: now.toISOString(),
    };
  });

/** One customer's recent credit movements, AI use and recorded changes. Platform Owner only. */
export const getOwnerCustomer = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) => z.object({ orgId: z.guid() }).parse(d))
  .handler(async ({ data, context }) => {
    const sb = context.supabase;
    const gate = await platformOwnerGate(sb, context.claims, "owner_customer");
    if (gate !== "ok") return { ok: false as const, error: gate };
    const [ledger, audit, usage] = await Promise.all([
      sb
        .from("credit_ledger")
        .select("id,delta,reason,ref,created_at")
        .eq("org_id", data.orgId)
        .order("created_at", { ascending: false })
        .limit(100),
      sb
        .from("audit_logs")
        .select("id,action,actor_id,target_type,metadata,created_at")
        .eq("org_id", data.orgId)
        .order("created_at", { ascending: false })
        .limit(100),
      sb
        .from("ai_usage_events")
        .select("id,model,credits_charged,cost_estimate_eur,created_at")
        .eq("org_id", data.orgId)
        .order("created_at", { ascending: false })
        .limit(100),
    ]);
    for (const r of [ledger, audit, usage])
      if (r.error) return { ok: false as const, error: "load_failed" as const };
    return {
      ok: true as const,
      ledger: ledger.data ?? [],
      audit: (audit.data ?? []).map((a) => ({ ...a, metadata: auditNote(a.metadata) })),
      usage: usage.data ?? [],
    };
  });

/** The reason or note recorded with a change, as plain text; other details stay on the server. */
function auditNote(metadata: unknown): string {
  if (typeof metadata !== "object" || metadata === null) return "";
  const m = metadata as Record<string, unknown>;
  const parts: string[] = [];
  for (const k of ["reason", "note", "plan", "status", "amount", "environment"])
    if (typeof m[k] === "string" || typeof m[k] === "number") parts.push(`${k}: ${m[k]}`);
  return parts.join(" · ").slice(0, 300);
}

/** The most recent recorded changes across the platform. Platform Owner only. */
export const getOwnerAuditLog = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const sb = context.supabase;
    const gate = await platformOwnerGate(sb, context.claims, "owner_audit");
    if (gate !== "ok") return { ok: false as const, error: gate };
    const r = await sb
      .from("audit_logs")
      .select("id,org_id,action,actor_id,target_type,metadata,created_at")
      .order("id", { ascending: false })
      .limit(300);
    if (r.error) return { ok: false as const, error: "load_failed" as const };
    return {
      ok: true as const,
      rows: (r.data ?? []).map((a) => ({ ...a, metadata: auditNote(a.metadata) })),
    };
  });

/** Recent invoices from the payment provider, in the given mode. Platform Owner only; read-only. */
export const getOwnerInvoices = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) => z.object({ environment: z.enum(["sandbox", "live"]) }).parse(d))
  .handler(async ({ data, context }) => {
    const gate = await platformOwnerGate(context.supabase, context.claims, "owner_invoices");
    if (gate !== "ok") return { ok: false as const, error: gate };
    try {
      const { createStripeClient } = await import("./stripe.server");
      const list = await createStripeClient(data.environment).invoices.list({ limit: 50 });
      return {
        ok: true as const,
        environment: data.environment,
        rows: list.data.map((i) => ({
          id: i.id ?? "",
          number: i.number ?? "",
          created: new Date(i.created * 1000).toISOString(),
          customer: i.customer_name ?? i.customer_email ?? "",
          total: i.total / 100,
          currency: i.currency.toUpperCase(),
          status: i.status ?? "",
        })),
      };
    } catch (e) {
      console.error("[owner] invoices could not be read", e instanceof Error ? e.message : e);
      return { ok: false as const, error: "provider_unavailable" as const };
    }
  });
