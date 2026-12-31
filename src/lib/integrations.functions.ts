// Server functions for read-only data connections (GA4, Search Console, Stripe, HubSpot).
// Credentials go straight from the request into encrypted storage through server-attested functions;
// they are never returned to the browser. Imports run on the server as the signed-in user.
import { createServerFn } from "@tanstack/react-start";
import { noteFailure, takeLimit } from "@/lib/rate-limit-server";
import { z } from "zod";
import type { SupabaseClient } from "@supabase/supabase-js";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import type { Json } from "@/integrations/supabase/types";
import {
  isNotInstalled,
  CONNECTORS_NOT_INSTALLED,
  type PendingDatabase,
} from "@/lib/pending-schema";
import {
  fetchGa4,
  fetchHubspot,
  fetchSearchConsole,
  fetchStripe,
  googleAccessToken,
  probeCode,
  probeToken,
  ProviderError,
  type FetchResult,
  type ProbeCode,
} from "@/lib/integrations/providers";
import { runSync, type SyncOutcome } from "@/lib/integrations/sync";
import { getCookie, setCookie, deleteCookie } from "@tanstack/react-start/server";
import {
  allowedRedirectOrigin,
  pkcePair,
  safeEqual,
  signState,
  verifyState,
} from "@/lib/integrations/oauth";

type DB = SupabaseClient<PendingDatabase>;
type Result<T> = { ok: true; data: T } | { ok: false; error: string };
const CONNECTOR = z.enum(["google_analytics", "search_console", "stripe", "hubspot"]);
import {
  GOOGLE_READ_SCOPES,
  googleConnector,
  type GoogleSelection,
} from "@/lib/integrations/google-properties";
import { GOOGLE_RETURN_PATH } from "@/lib/integrations/google-popup";
import {
  readGoogleConfig,
  googleCookieOptions,
  retainGoogleSelection,
  readGoogleSelection,
  clearGoogleSelectionCookie,
  googleSelection,
  saveSelectedGoogleProperty,
} from "@/lib/integrations/google-connection.server";
import { serverT } from "@/lib/rate-limit-server";

function proof() {
  const p = process.env["AI_ACCOUNTING_SECRET"];
  if (!p) throw new Error("Server verification is not configured.");
  return p;
}
const googleConfig = readGoogleConfig;
const PKCE_COOKIE = "ago_oauth_pkce";
const fail = (e: unknown): { ok: false; error: string } => ({
  ok: false,
  error: isNotInstalled(e)
    ? CONNECTORS_NOT_INSTALLED
    : e instanceof ProviderError
      ? e.message
      : (e as { message?: string })?.message?.slice(0, 200) || "Something went wrong.",
});
const db = (sb: unknown) => sb as DB;

export const integrationsAvailability = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async (): Promise<{ google: boolean }> => ({ google: !!googleConfig() }));

const AD_CONNECTOR = z.enum(["google_ads", "meta_ads", "openai_ads"]);
/**
 * Which advertising accounts a customer can link today. Google Ads needs Upnova's own developer token from Google;
 * without it the screen says it is waiting for Google instead of offering a button that cannot work.
 */
export const adsAvailability = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async (): Promise<{ google_ads: boolean; meta_ads: boolean; openai_ads: boolean }> => ({
    google_ads: !!googleConfig() && !!process.env["GOOGLE_ADS_DEVELOPER_TOKEN"],
    meta_ads: true,
    openai_ads: true,
  }));

/** Links a Meta (Facebook and Instagram) or ChatGPT Ads account from an access key the customer made themselves. */
export const connectAdAccount = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) =>
    z
      .discriminatedUnion("connector", [
        z.object({
          connector: z.literal("openai_ads"),
          workspaceId: z.guid(),
          token: z.string().trim().min(10).max(500),
        }),
        z.object({
          connector: z.literal("meta_ads"),
          workspaceId: z.guid(),
          token: z.string().trim().min(20).max(600),
          adAccountId: z
            .string()
            .trim()
            .regex(/^(act_)?\d{5,20}$/),
          pageId: z
            .string()
            .trim()
            .regex(/^\d{5,20}$/),
          instagramUserId: z
            .string()
            .trim()
            .regex(/^\d{5,20}$/)
            .optional(),
        }),
      ])
      .parse(d),
  )
  .handler(async ({ data, context }): Promise<Result<{ status: string; missing: string[] }>> => {
    try {
      const sb = db(context.supabase);
      const admin = await sb.rpc("has_workspace_role", {
        _workspace: data.workspaceId,
        _min: "admin",
      });
      if (admin.error || !admin.data) {
        await noteFailure(sb, "connect", data.workspaceId);
        return { ok: false, error: serverT("pages.int.g.adminOnly") };
      }
      const limited = await takeLimit(sb, "connect", data.workspaceId);
      if (limited) return { ok: false, error: limited };
      const { probeMetaAds, probeOpenAiAds } = await import("@/lib/ads/adapters.server");
      let label: string, scopes: string[], config: Record<string, string>;
      try {
        if (data.connector === "openai_ads") {
          const probed = await probeOpenAiAds(fetch, data.token);
          label = probed.label;
          scopes = ["ads_api_key"];
          config = { currency: probed.currency };
        } else {
          const account = data.adAccountId.replace(/^act_/, "");
          const version = process.env["META_GRAPH_VERSION"];
          const probed = await probeMetaAds(
            fetch,
            data.token,
            account,
            data.pageId,
            version && /^v\d{1,3}\.\d$/.test(version) ? version : undefined,
          );
          label = probed.label;
          scopes = probed.scopes;
          config = {
            ad_account_id: account,
            page_id: data.pageId,
            currency: probed.currency,
            ...(data.instagramUserId ? { instagram_user_id: data.instagramUserId } : {}),
          };
        }
      } catch (e) {
        await noteFailure(sb, "connect", data.workspaceId); // a refused key, not an outage of ours
        return { ok: false, error: (e as Error).message.slice(0, 240) };
      }
      const r = await sb.rpc("store_connector_credential_verified", {
        _workspace: data.workspaceId,
        _connector: data.connector,
        _secret: data.token,
        _scopes: scopes,
        _expires: null,
        _account_label: label,
        _config: config as Json,
        _proof: proof(),
      });
      if (r.error) return fail(r.error);
      const out = r.data as { status: string; missing_scopes: string[] };
      return { ok: true, data: { status: out.status, missing: out.missing_scopes ?? [] } };
    } catch (e) {
      return fail(e);
    }
  });

export const connectTokenIntegration = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) =>
    z
      .object({
        workspaceId: z.guid(),
        connector: z.enum(["stripe", "hubspot"]),
        token: z.string().trim().min(10).max(500),
        currency: z
          .string()
          .regex(/^[A-Z]{3}$/)
          .default("EUR"),
      })
      .parse(d),
  )
  .handler(
    async ({
      data,
      context,
    }): Promise<
      Result<{ status: string; missing: string[] }> | { ok: false; error: string; code: ProbeCode }
    > => {
      try {
        const sb = db(context.supabase);
        const admin = await sb.rpc("has_workspace_role", {
          _workspace: data.workspaceId,
          _min: "admin",
        });
        if (admin.error || !admin.data) {
          await noteFailure(sb, "connect", data.workspaceId);
          return { ok: false, error: "Only workspace administrators can connect data sources." };
        }
        // Counted before the provider is contacted (proposal 0090); a rejected token counts as a failed attempt.
        const limited = await takeLimit(sb, "connect", data.workspaceId);
        if (limited) return { ok: false, error: limited };
        let probed: { scopes: string[] };
        try {
          probed = await probeToken(fetch, data.connector, data.token);
        } catch (e) {
          if (!(e instanceof ProviderError)) throw e;
          if (e.health === "expired" || e.health === "insufficient_scope")
            await noteFailure(sb, "connect", data.workspaceId); // rejected token, not an outage
          return { ok: false, error: e.message, code: probeCode(e) };
        }
        const { scopes } = probed;
        const r = await sb.rpc("store_connector_credential_verified", {
          _workspace: data.workspaceId,
          _connector: data.connector,
          _secret: data.token,
          _scopes: scopes,
          _expires: null,
          _account_label:
            data.connector === "stripe"
              ? `Restricted key …${data.token.slice(-4)}`
              : `Private app …${data.token.slice(-4)}`,
          _config: { currency: data.currency } as Json,
          _proof: proof(),
        });
        if (r.error) return fail(r.error);
        const out = r.data as { status: string; missing_scopes: string[] };
        return { ok: true, data: { status: out.status, missing: out.missing_scopes ?? [] } };
      } catch (e) {
        return fail(e);
      }
    },
  );

export const startGoogleIntegration = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) =>
    z
      .object({
        workspaceId: z.guid(),
        connector: googleConnector,
        origin: z.string().url().max(200),
        property: z.string().trim().max(200).optional(),
      })
      .parse(d),
  )
  .handler(async ({ data, context }): Promise<Result<{ url: string; state: string }>> => {
    try {
      const g = googleConfig();
      if (!g) return { ok: false, error: serverT("pages.int.googleNotConfigured") };
      if (data.connector === "google_ads" && !process.env["GOOGLE_ADS_DEVELOPER_TOKEN"])
        return { ok: false, error: serverT("ads.waiting.google_ads") };
      const sb = db(context.supabase);
      const admin = await sb.rpc("has_workspace_role", {
        _workspace: data.workspaceId,
        _min: "admin",
      });
      if (admin.error || !admin.data) return { ok: false, error: serverT("pages.int.g.adminOnly") };
      const origin = allowedRedirectOrigin(data.origin, g.origins);
      if (!origin) return { ok: false, error: serverT("pages.int.g.originBlocked") };
      const redirect = `${origin}${GOOGLE_RETURN_PATH}`;
      const nonce = crypto.randomUUID();
      const { verifier, challenge } = await pkcePair();
      const state = await signState(g.state, {
        u: context.userId,
        w: data.workspaceId,
        c: data.connector,
        p: "",
        r: redirect,
        e: Date.now() + 600_000,
        n: nonce,
      });
      setCookie(PKCE_COOKIE, `${nonce}.${verifier}`, googleCookieOptions(origin));
      const qs = new URLSearchParams({
        client_id: g.id,
        redirect_uri: redirect,
        response_type: "code",
        scope: GOOGLE_READ_SCOPES[data.connector],
        access_type: "offline",
        prompt: "consent",
        include_granted_scopes: "false",
        state,
        code_challenge: challenge,
        code_challenge_method: "S256",
      });
      return {
        ok: true,
        data: { url: `https://accounts.google.com/o/oauth2/v2/auth?${qs}`, state },
      };
    } catch {
      return { ok: false, error: serverT("pages.int.g.failed") };
    }
  });

export const completeGoogleIntegration = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) =>
    z.object({ code: z.string().min(4).max(2000), state: z.string().min(10).max(2000) }).parse(d),
  )
  .handler(async ({ data, context }): Promise<Result<GoogleSelection>> => {
    try {
      const g = googleConfig();
      if (!g) return { ok: false, error: serverT("pages.int.googleNotConfigured") };
      const s = await verifyState(g.state, data.state);
      if (!s || !safeEqual(s.u, context.userId) || !allowedRedirectOrigin(s.r, g.origins))
        return { ok: false, error: serverT("pages.int.g.expired") };
      const sb = db(context.supabase);
      const admin = await sb.rpc("has_workspace_role", { _workspace: s.w, _min: "admin" });
      if (admin.error || !admin.data) return { ok: false, error: serverT("pages.int.g.adminOnly") };
      const [cookieNonce, verifier] = (getCookie(PKCE_COOKIE) ?? "").split(".");
      if (!cookieNonce || !verifier || !safeEqual(cookieNonce, s.n))
        return { ok: false, error: serverT("pages.int.g.expired") };
      const limited = await takeLimit(sb, "connect", s.w);
      if (limited) return { ok: false, error: limited };
      deleteCookie(PKCE_COOKIE, { path: "/" }); // one exchange per browser-started attempt
      const res = await fetch("https://oauth2.googleapis.com/token", {
        method: "POST",
        headers: { "content-type": "application/x-www-form-urlencoded" },
        body: new URLSearchParams({
          grant_type: "authorization_code",
          code: data.code,
          client_id: g.id,
          client_secret: g.secret,
          redirect_uri: s.r,
          code_verifier: verifier,
        }),
        signal: AbortSignal.timeout(15_000),
      });
      if (!res.ok) return { ok: false, error: serverT("pages.int.g.failed") };
      const parsed = z
        .object({
          access_token: z.string().min(1),
          refresh_token: z.string().min(1),
          scope: z.string(),
        })
        .safeParse(await res.json());
      if (!parsed.success) return { ok: false, error: serverT("pages.int.g.offlineMissing") };
      const token = parsed.data;
      const pending = {
        state: s,
        refreshToken: token.refresh_token,
        scopes: token.scope.split(" ").filter(Boolean),
      };
      const selection = await googleSelection(fetch, token.access_token, pending);
      await retainGoogleSelection(g, pending);
      return { ok: true, data: selection };
    } catch (e) {
      return googleFailure(e);
    }
  });

const googleSelectionInput = z.object({
  workspaceId: z.guid().optional(),
  connector: googleConnector.optional(),
});
export const pendingGoogleIntegration = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => googleSelectionInput.parse(d))
  .handler(async ({ data, context }): Promise<Result<GoogleSelection | null>> => {
    try {
      const g = googleConfig();
      if (!g) return { ok: true, data: null };
      const pending = await readGoogleSelection(g, context.userId);
      if (
        !pending ||
        (data.workspaceId && data.workspaceId !== pending.state.w) ||
        (data.connector && data.connector !== pending.state.c)
      )
        return { ok: true, data: null };
      const sb = db(context.supabase);
      const admin = await sb.rpc("has_workspace_role", {
        _workspace: pending.state.w,
        _min: "admin",
      });
      if (admin.error || !admin.data) return { ok: false, error: serverT("pages.int.g.adminOnly") };
      const limited = await takeLimit(sb, "connect", pending.state.w);
      if (limited) return { ok: false, error: limited };
      const token = await googleAccessToken(fetch, pending.refreshToken, g.id, g.secret);
      return { ok: true, data: await googleSelection(fetch, token, pending) };
    } catch (e) {
      return googleFailure(e);
    }
  });

export const selectGoogleIntegration = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) =>
    z
      .object({
        workspaceId: z.guid(),
        connector: googleConnector,
        property: z.string().min(1).max(200),
      })
      .parse(d),
  )
  .handler(async ({ data, context }): Promise<Result<{ status: string }>> => {
    try {
      const g = googleConfig();
      const pending = g && (await readGoogleSelection(g, context.userId));
      if (
        !g ||
        !pending ||
        pending.state.w !== data.workspaceId ||
        pending.state.c !== data.connector
      )
        return { ok: false, error: serverT("pages.int.g.expired") };
      const sb = db(context.supabase);
      const admin = await sb.rpc("has_workspace_role", {
        _workspace: data.workspaceId,
        _min: "admin",
      });
      if (admin.error || !admin.data) return { ok: false, error: serverT("pages.int.g.adminOnly") };
      const limited = await takeLimit(sb, "connect", data.workspaceId);
      if (limited) return { ok: false, error: limited };
      const result = await saveSelectedGoogleProperty(
        fetch,
        g,
        pending,
        data.property,
        async (secret, config) => {
          const r = await sb.rpc("store_connector_credential_verified", {
            _workspace: data.workspaceId,
            _connector: data.connector,
            _secret: secret,
            _scopes: pending.scopes,
            _expires: null,
            _account_label: data.property,
            _config: config as Json,
            _proof: proof(),
          });
          if (r.error) throw r.error;
          return z.object({ status: z.string() }).parse(r.data);
        },
      );
      clearGoogleSelectionCookie();
      return { ok: true, data: result };
    } catch (e) {
      return googleFailure(e);
    }
  });

export const cancelGoogleIntegration = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) =>
    z.object({ workspaceId: z.guid(), connector: googleConnector }).parse(d),
  )
  .handler(async ({ data, context }): Promise<Result<null>> => {
    const g = googleConfig();
    const pending = g && (await readGoogleSelection(g, context.userId));
    if (pending && pending.state.w === data.workspaceId && pending.state.c === data.connector)
      clearGoogleSelectionCookie();
    return { ok: true, data: null };
  });

function googleFailure(e: unknown): { ok: false; error: string } {
  const key =
    e instanceof ProviderError
      ? e.health === "expired"
        ? "pages.int.g.expired"
        : e.health === "insufficient_scope"
          ? "pages.int.g.accessDenied"
          : "pages.int.g.providerFailed"
      : "pages.int.g.failed";
  return { ok: false, error: serverT(key) };
}

export const syncIntegration = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) =>
    z
      .object({
        workspaceId: z.guid(),
        connector: CONNECTOR,
        months: z.number().int().min(1).max(24),
        requestKey: z.guid(),
      })
      .parse(d),
  )
  .handler(async ({ data, context }): Promise<Result<SyncOutcome>> => {
    const sb = db(context.supabase);
    const ws = data.workspaceId,
      c = data.connector;
    let runId = "";
    try {
      const P = proof();
      const outcome = await runSync(
        {
          beginRun: async (months) => {
            const r = await sb.rpc("begin_connector_import_verified", {
              _workspace: ws,
              _connector: c,
              _request: data.requestKey,
              _months: months,
              _proof: P,
            });
            if (r.error) throw r.error;
            const v = r.data as { run_id: string; existing: boolean; status: string };
            runId = v.run_id;
            return { runId: v.run_id, existing: v.existing, status: v.status };
          },
          fetchValues: async (range): Promise<FetchResult> => {
            const r = await sb.rpc("read_connector_credential_verified", {
              _workspace: ws,
              _connector: c,
              _proof: P,
            });
            if (r.error) throw new ProviderError("error", "The saved access could not be read.");
            const cred = r.data as { secret: string; config: Record<string, string> };
            if (c === "stripe") return fetchStripe(fetch, cred.secret, range);
            if (c === "hubspot")
              return fetchHubspot(fetch, cred.secret, range, cred.config["currency"] ?? "EUR");
            const g = googleConfig();
            if (!g)
              throw new ProviderError(
                "error",
                "Google sign-in for data sources is not configured for this environment.",
              );
            let refresh = "";
            try {
              refresh = (JSON.parse(cred.secret) as { refresh_token: string }).refresh_token;
            } catch {
              throw new ProviderError(
                "expired",
                "The saved Google access is unreadable. Reconnect it.",
              );
            }
            const token = await googleAccessToken(fetch, refresh, g.id, g.secret);
            return c === "google_analytics"
              ? fetchGa4(fetch, token, cred.config["property_id"] ?? "", range)
              : fetchSearchConsole(fetch, token, cred.config["site_url"] ?? "", range);
          },
          listMetrics: async () => {
            const r = await sb
              .from("metric_definitions")
              .select("id,key,unit,currency,archived")
              .eq("workspace_id", ws)
              .limit(500);
            if (r.error) throw r.error;
            return r.data ?? [];
          },
          importValue: async (i) => {
            const r = await sb.rpc("import_measurement_verified", {
              _metric: i.metricId,
              _connector: c,
              _period_start: i.periodStart,
              _period_end: i.periodEnd,
              _value: i.value,
              _source_ref: i.sourceRef,
              _request: i.requestKey,
              _proof: P,
            });
            if (r.error) throw new Error(r.error.message);
            return (r.data as { status: string }).status;
          },
          reportHealth: async (status, error) => {
            await sb.rpc("report_connector_health_verified", {
              _workspace: ws,
              _connector: c,
              _status: status,
              _error: error,
              _proof: P,
            });
          },
          finishRun: async (f) => {
            const r = await sb.rpc("finish_connector_import_verified", {
              _run: runId,
              _status: f.status,
              _created: f.created,
              _corrected: f.corrected,
              _unchanged: f.unchanged,
              _skipped: f.skipped,
              _error: f.error,
              _proof: P,
            });
            if (r.error) throw r.error;
          },
        },
        data.months,
      );
      return { ok: true, data: outcome };
    } catch (e) {
      return fail(e);
    }
  });

export const disconnectIntegration = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) =>
    z.object({ workspaceId: z.guid(), connector: CONNECTOR.or(AD_CONNECTOR) }).parse(d),
  )
  .handler(async ({ data, context }): Promise<Result<null>> => {
    try {
      const r = await db(context.supabase).rpc("disconnect_connector_verified", {
        _workspace: data.workspaceId,
        _connector: data.connector,
        _proof: proof(),
      });
      return r.error ? fail(r.error) : { ok: true, data: null };
    } catch (e) {
      return fail(e);
    }
  });
