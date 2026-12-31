// Official exchange rates: the server fetches the ECB daily reference rates and stores them through a proof-checked
// SQL function as the signed-in user, so a browser can never present its own numbers as official. Idempotent:
// a publication already stored for the organization adds nothing.
import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import type { SupabaseClient } from "@supabase/supabase-js";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import type { PendingDatabase } from "@/lib/pending-schema";
import { fetchEcbDaily, fetchEcbHistory } from "@/lib/org/ecb";

const ECB_ERRORS = {
  unreachable: "The European Central Bank could not be reached. No rates were changed.",
  too_large: "The ECB response was larger than expected. No rates were changed.",
  unreadable: "The ECB response could not be read. No rates were changed.",
  future_date: "The ECB response carried a publication date in the future. No rates were changed.",
} as const;

/** Official rate imports are a finance administration action (finance.consolidated = org admin), checked on the server. */
async function requireFinanceAdmin(
  sb: SupabaseClient<PendingDatabase>,
  orgId: string,
): Promise<string | null> {
  const { data, error } = await sb.rpc(
    "has_org_role" as never,
    { _org: orgId, _min: "admin" } as never,
  );
  return error || data !== true
    ? "Only organization administrators can import official rates."
    : null;
}

export type OfficialRatesResult =
  { ok: true; date: string; added: number; currencies: number } | { ok: false; error: string };

export const syncOfficialRates = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => z.object({ orgId: z.guid() }).parse(d))
  .handler(async ({ data, context }): Promise<OfficialRatesResult> => {
    const sb = context.supabase as unknown as SupabaseClient<PendingDatabase>;
    const denied = await requireFinanceAdmin(sb, data.orgId);
    if (denied) return { ok: false, error: denied };
    const proof = process.env["AI_ACCOUNTING_SECRET"];
    if (!proof) return { ok: false, error: "Server verification is not configured." };
    const got = await fetchEcbDaily(fetch, new Date().toISOString().slice(0, 10));
    if (!got.ok) return { ok: false, error: ECB_ERRORS[got.reason] };
    const parsed = got.daily;
    const r = await sb.rpc("import_official_rates_verified", {
      _org: data.orgId,
      _date: parsed.date,
      _rates: parsed.rates,
      _proof: proof,
    });
    if (r.error) return { ok: false, error: r.error.message.slice(0, 200) };
    return {
      ok: true,
      date: parsed.date,
      added: Number(r.data ?? 0),
      currencies: parsed.rates.length,
    };
  });

export type RateHistoryResult =
  | { ok: true; days: number; added: number; first: string; last: string; refused: number }
  | { ok: false; error: string };

/** Stores the ECB's last-90-days history (each publication day once), so earlier months convert at their own rate.
 *  Days the database refuses (outside its accepted window) are counted, never altered or replaced. */
export const syncOfficialRateHistory = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => z.object({ orgId: z.guid() }).parse(d))
  .handler(async ({ data, context }): Promise<RateHistoryResult> => {
    const sb = context.supabase as unknown as SupabaseClient<PendingDatabase>;
    const denied = await requireFinanceAdmin(sb, data.orgId);
    if (denied) return { ok: false, error: denied };
    const proof = process.env["AI_ACCOUNTING_SECRET"];
    if (!proof) return { ok: false, error: "Server verification is not configured." };
    const got = await fetchEcbHistory(fetch, new Date().toISOString().slice(0, 10));
    if (!got.ok) return { ok: false, error: ECB_ERRORS[got.reason] };
    let added = 0,
      refused = 0;
    for (const day of got.days) {
      const r = await sb.rpc("import_official_rates_verified", {
        _org: data.orgId,
        _date: day.date,
        _rates: day.rates,
        _proof: proof,
      });
      if (r.error) {
        // a refused day (older than the database accepts) is skipped; anything else (membership, proof) stops
        if (/last \d+ days/i.test(r.error.message)) {
          refused += 1;
          continue;
        }
        return { ok: false, error: r.error.message.slice(0, 200) };
      }
      added += Number(r.data ?? 0);
    }
    return {
      ok: true,
      days: got.days.length,
      added,
      first: got.days[0]!.date,
      last: got.days[got.days.length - 1]!.date,
      refused,
    };
  });
