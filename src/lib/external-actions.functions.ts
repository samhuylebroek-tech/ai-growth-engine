// Server actions for the external action workflow. Execution, outcomes and verification are written only here,
// through server-attested database functions, as the signed-in user (RLS and role checks apply). Real execution exists
// only for the three advertising accounts (proposal 0125); the database refuses every other real connection and lets an
// advertising action through only after a manual administrator approval and within the customer's daily budget limit.
import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import type { SupabaseClient } from "@supabase/supabase-js";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import type { Json } from "@/integrations/supabase/types";
import {
  isNotInstalled,
  INTEGRATION_HUB_NOT_INSTALLED,
  type PendingDatabase,
} from "@/lib/pending-schema";
import { SCENARIOS, simulatedAdapter, type SimBackend } from "@/lib/integrations/simulated";
import { isAdProvider, parseAdSpec, type AdProvider } from "@/lib/ads/spec";
import { takeLimit } from "@/lib/rate-limit-server";

type DB = SupabaseClient<PendingDatabase>;
type Result<T> = { ok: true; data: T } | { ok: false; error: string };
const db = (sb: unknown) => sb as DB;
function proof() {
  const p = process.env["AI_ACCOUNTING_SECRET"];
  if (!p) throw new Error("Server verification is not configured.");
  return p;
}
const msg = (e: unknown) =>
  (e as { message?: string })?.message?.slice(0, 200) || "Something went wrong.";
const fail = (e: unknown): { ok: false; error: string } => ({
  ok: false,
  error: isNotInstalled(e) ? INTEGRATION_HUB_NOT_INSTALLED : msg(e),
});

function backend(sb: DB, connection: string): SimBackend {
  return {
    async write(key, type, state, payload) {
      const r = await sb.rpc("sim_provider_write_verified", {
        _connection: connection,
        _key: key,
        _type: type,
        _state: state,
        _payload: payload as Json,
        _proof: proof(),
      });
      if (r.error) throw r.error;
      return r.data as { external_ref: string; state: string; existing: boolean };
    },
    async lookup(key) {
      const r = await sb.rpc("sim_provider_lookup_verified", {
        _connection: connection,
        _key: key,
        _proof: proof(),
      });
      if (r.error) throw r.error;
      return r.data as {
        found: boolean;
        external_ref?: string;
        state?: string;
        created_at?: string;
      };
    },
  };
}

type ActionRow = {
  id: string;
  workspace_id: string;
  connection_id: string;
  provider: string;
  action_type: string;
  payload: Record<string, unknown> | null;
  external_ref: string | null;
  exec_key: string | null;
  simulated: boolean;
};
async function readAction(sb: DB, id: string): Promise<ActionRow | null> {
  const a = await sb
    .from("external_actions")
    .select(
      "id,workspace_id,connection_id,provider,action_type,payload,external_ref,exec_key,simulated",
    )
    .eq("id", id)
    .maybeSingle();
  if (a.error) throw a.error;
  return (a.data as ActionRow | null) ?? null;
}
/** The saved access of one advertising account plus the server settings its provider needs. */
async function adCredential(sb: DB, workspaceId: string, provider: AdProvider) {
  const r = await sb.rpc("read_connector_credential_verified", {
    _workspace: workspaceId,
    _connector: provider,
    _proof: proof(),
  });
  if (r.error) throw r.error;
  const c = r.data as { secret: string; config: Record<string, unknown> | null };
  const id = process.env["GOOGLE_OAUTH_CLIENT_ID"],
    secret = process.env["GOOGLE_OAUTH_CLIENT_SECRET"],
    developerToken = process.env["GOOGLE_ADS_DEVELOPER_TOKEN"];
  const metaVersion = process.env["META_GRAPH_VERSION"];
  return {
    secret: c.secret,
    config: c.config ?? {},
    ...(id && secret && developerToken
      ? {
          google: {
            clientId: id,
            clientSecret: secret,
            developerToken,
            version: process.env["GOOGLE_ADS_API_VERSION"] || "v26",
          },
        }
      : {}),
    ...(metaVersion && /^v\d{1,3}\.\d$/.test(metaVersion) ? { metaVersion } : {}),
  };
}
/** The campaign an earlier executed "create" action made on the same account under the same name. */
async function campaignRef(sb: DB, row: ActionRow): Promise<string | null> {
  const name = String(row.payload?.["name"] ?? "").trim();
  if (!name) return null;
  const r = await sb
    .from("external_actions")
    .select("external_ref,payload,executed_at")
    .eq("connection_id", row.connection_id)
    .eq("action_type", "ads.create_campaign_draft")
    .not("external_ref", "is", null)
    .order("executed_at", { ascending: false })
    .limit(50);
  if (r.error) throw r.error;
  const hit = (
    (r.data ?? []) as { external_ref: string | null; payload: Record<string, unknown> | null }[]
  ).find((x) => String(x.payload?.["name"] ?? "").trim() === name);
  return hit?.external_ref ?? null;
}

export const executeExternalAction = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) =>
    z
      .object({ actionId: z.guid(), key: z.guid(), scenario: z.enum(SCENARIOS).default("success") })
      .parse(d),
  )
  .handler(async ({ data, context }): Promise<Result<{ stage: string; error: string | null }>> => {
    const sb = db(context.supabase);
    try {
      // A real advertising action is checked completely before it starts: an incomplete one costs no attempt,
      // and one without its campaign never reaches the provider.
      const row = await readAction(sb, data.actionId);
      if (!row) return { ok: false, error: "Action unavailable" };
      let ref: string | null = null;
      if (!row.simulated && isAdProvider(row.provider)) {
        if (row.action_type === "ads.create_campaign_draft") {
          const parsed = parseAdSpec(row.provider, row.payload ?? {});
          if (!parsed.ok) return { ok: false, error: `ad_details:${parsed.problems.join(",")}` };
        } else {
          ref = await campaignRef(sb, row);
          if (!ref) return { ok: false, error: "gate:campaign_not_created" };
        }
        const limited = await takeLimit(sb, "connect", row.workspace_id);
        if (limited) return { ok: false, error: limited };
      }
      const begun = await sb.rpc("begin_external_action_verified", {
        _action: data.actionId,
        _key: data.key,
        _proof: proof(),
      });
      if (begun.error) return fail(begun.error);
      const b = begun.data as {
        existing?: boolean;
        provider: string;
        connection_id: string;
        type: string;
        payload: Record<string, unknown>;
      };
      // The same key a second time means the first request may still be writing: a real platform is never
      // written to twice for one approval.
      if (b.existing && isAdProvider(b.provider))
        return { ok: false, error: "This action is already being carried out." };
      let out;
      try {
        if (b.provider.startsWith("sim."))
          out = await simulatedAdapter(backend(sb, b.connection_id)).execute({
            key: data.key,
            type: b.type,
            payload: b.payload ?? {},
            scenario: data.scenario,
          });
        else if (isAdProvider(b.provider)) {
          const { executeAdAction } = await import("@/lib/ads/adapters.server");
          out = await executeAdAction(
            fetch,
            b.provider,
            await adCredential(sb, row.workspace_id, b.provider),
            { type: b.type, key: data.key, payload: b.payload ?? {}, campaignRef: ref },
          );
        } else
          out = {
            outcome: "failed" as const,
            error: "This provider cannot execute actions",
            health: null,
          };
      } catch (e) {
        out = { outcome: "uncertain" as const, error: `No definite answer: ${msg(e)}` };
      }
      const fin = await sb.rpc("finish_external_action_verified", {
        _action: data.actionId,
        _key: data.key,
        _outcome: out.outcome,
        _ref: out.outcome === "executed" ? out.ref : null,
        _error: out.outcome === "executed" ? null : out.error,
        _health: out.outcome === "failed" ? out.health : null,
        _proof: proof(),
      });
      if (fin.error) return fail(fin.error);
      return {
        ok: true,
        data: {
          stage: (fin.data as { stage: string }).stage,
          error: out.outcome === "executed" ? null : out.error,
        },
      };
    } catch (e) {
      return fail(e);
    }
  });

export const verifyExternalAction = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => z.object({ actionId: z.guid() }).parse(d))
  .handler(async ({ data, context }): Promise<Result<{ stage: string; verification: string }>> => {
    const sb = db(context.supabase);
    try {
      const row = await readAction(sb, data.actionId);
      if (!row || !row.exec_key) return { ok: false, error: "This action has not been executed." };
      const a = { data: row };
      const real = !row.simulated && isAdProvider(row.provider) ? row.provider : null;
      if (real) {
        const limited = await takeLimit(sb, "connect", row.workspace_id);
        if (limited) return { ok: false, error: limited };
      }
      const v = a.data.simulated
        ? await simulatedAdapter(backend(sb, a.data.connection_id)).verify({
            key: a.data.exec_key!,
            type: a.data.action_type,
          })
        : real
          ? await (async () => {
              const { verifyAdAction } = await import("@/lib/ads/adapters.server");
              // A create is looked up by its own reference, or by its attempt key while it is unanswered — never
              // by another create's campaign. A change is checked against the campaign it changed.
              const ref =
                row.action_type === "ads.create_campaign_draft"
                  ? row.external_ref
                  : (row.external_ref ?? (await campaignRef(sb, row)));
              return verifyAdAction(fetch, real, await adCredential(sb, row.workspace_id, real), {
                type: row.action_type,
                key: row.exec_key!,
                payload: row.payload ?? {},
                ref,
              });
            })()
          : {
              status: "unavailable" as const,
              found: false,
              ref: null,
              evidence: { reason: "This provider offers no verification yet" },
            };
      const r = await sb.rpc("record_external_verification_verified", {
        _action: data.actionId,
        _status: v.status,
        _found: v.found,
        _ref: v.ref,
        _evidence: v.evidence as Json,
        _proof: proof(),
      });
      if (r.error) return fail(r.error);
      return { ok: true, data: r.data as { stage: string; verification: string } };
    } catch (e) {
      return fail(e);
    }
  });

/** Simulated synchronisation: records a sync run in the normal import history, imports nothing and says so. */
export const syncSimulatedIntegration = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) =>
    z
      .object({
        workspaceId: z.guid(),
        connector: z.string().regex(/^sim\.[a-z_]+$/),
        request: z.guid(),
      })
      .parse(d),
  )
  .handler(async ({ data, context }): Promise<Result<{ status: string }>> => {
    const sb = db(context.supabase);
    try {
      const begun = await sb.rpc("begin_connector_import_verified", {
        _workspace: data.workspaceId,
        _connector: data.connector,
        _request: data.request,
        _months: 1,
        _proof: proof(),
      });
      if (begun.error) return fail(begun.error);
      const run = begun.data as { run_id: string; existing: boolean; status: string };
      if (run.existing) return { ok: true, data: { status: run.status } };
      const fin = await sb.rpc("finish_connector_import_verified", {
        _run: run.run_id,
        _status: "succeeded",
        _created: 0,
        _corrected: 0,
        _unchanged: 0,
        _skipped: 0,
        _error: "Simulated: no data imported",
        _proof: proof(),
      });
      if (fin.error) return fail(fin.error);
      return { ok: true, data: { status: "succeeded" } };
    } catch (e) {
      return fail(e);
    }
  });
