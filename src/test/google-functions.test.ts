import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { signState } from "@/lib/integrations/oauth";
import { sealPendingGoogle } from "@/lib/integrations/google-pending.server";
import { GOOGLE_READ_SCOPES } from "@/lib/integrations/google-properties";
import { GOOGLE_RETURN_PATH } from "@/lib/integrations/google-popup";

const mocks = vi.hoisted(() => ({
  rpc: vi.fn(),
  fetch: vi.fn(),
  cookies: new Map<string, string>(),
  set: vi.fn(),
  remove: vi.fn(),
  limit: vi.fn(),
}));
vi.mock("@/integrations/supabase/auth-middleware", () => ({ requireSupabaseAuth: {} }));
vi.mock("@/lib/rate-limit-server", () => ({
  takeLimit: mocks.limit,
  noteFailure: vi.fn(),
  serverT: (key: string) => key,
}));
vi.mock("@tanstack/react-start/server", () => ({
  getCookie: (name: string) => mocks.cookies.get(name),
  setCookie: mocks.set,
  deleteCookie: (name: string) => {
    mocks.cookies.delete(name);
    mocks.remove(name);
  },
}));
vi.mock("@tanstack/react-start", () => ({
  createServerFn: () => {
    let validate: (d: unknown) => unknown = (d) => d;
    const builder = {
      middleware: () => builder,
      inputValidator: (v: (d: unknown) => unknown) => {
        validate = v;
        return builder;
      },
      handler: (h: (args: unknown) => unknown) => (args: { data: unknown; context: unknown }) =>
        h({ data: validate(args.data), context: args.context }),
    };
    return builder;
  },
}));
import {
  startGoogleIntegration,
  completeGoogleIntegration,
  selectGoogleIntegration,
  pendingGoogleIntegration,
} from "@/lib/integrations.functions";
type Call = (args: {
  data: unknown;
  context: unknown;
}) => Promise<{ ok: boolean; data?: unknown; error?: string }>;
const call = (fn: unknown, data: unknown, user = "qa-user") =>
  (fn as Call)({ data, context: { userId: user, supabase: { rpc: mocks.rpc } } });
const workspaceId = "b0000000-0000-4000-8000-000000000001";
const origin = "https://qa.example.test",
  secret = "fixture-state-secret".repeat(3);
const state = () => ({
  u: "qa-user",
  w: workspaceId,
  c: "search_console" as const,
  p: "",
  r: `${origin}${GOOGLE_RETURN_PATH}`,
  e: Date.now() + 300_000,
  n: "qa-nonce",
});
const json = (data: unknown) =>
  new Response(JSON.stringify(data), { headers: { "content-type": "application/json" } });
const storedCalls = () =>
  mocks.rpc.mock.calls.filter((c) => c[0] === "store_connector_credential_verified");

describe("Google authenticated server boundaries (mocked transport, not live OAuth)", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.cookies.clear();
    mocks.limit.mockResolvedValue(null);
    mocks.rpc.mockImplementation(async (fn: string) => ({
      error: null,
      data: fn === "has_workspace_role" ? true : { status: "connected" },
    }));
    vi.stubEnv("GOOGLE_OAUTH_CLIENT_ID", "qa-client");
    vi.stubEnv("GOOGLE_OAUTH_CLIENT_SECRET", "qa-secret");
    vi.stubEnv("INTEGRATIONS_STATE_SECRET", secret);
    vi.stubEnv("APP_PUBLIC_ORIGINS", origin);
    vi.stubEnv("AI_ACCOUNTING_SECRET", "qa-proof");
    vi.stubGlobal("fetch", mocks.fetch);
  });
  afterEach(() => {
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
  });
  it("starts with only read-only permission and a secure HttpOnly cookie compatible with the embedded preview", async () => {
    const result = await call(startGoogleIntegration, {
      workspaceId,
      connector: "search_console",
      origin,
    });
    expect(result.ok).toBe(true);
    const d = result.data as { url: string };
    const url = new URL(d.url);
    expect(url.searchParams.get("scope")).toBe(GOOGLE_READ_SCOPES.search_console);
    expect(url.searchParams.get("redirect_uri")).toBe(`${origin}${GOOGLE_RETURN_PATH}`);
    expect(mocks.set).toHaveBeenCalledWith(
      "ago_oauth_pkce",
      expect.any(String),
      expect.objectContaining({ httpOnly: true, secure: true, sameSite: "none" }),
    );
    expect(mocks.fetch).not.toHaveBeenCalled();
  });
  it("does not start for a non-admin or an unapproved origin", async () => {
    mocks.rpc.mockResolvedValue({ data: false, error: null });
    expect(
      (await call(startGoogleIntegration, { workspaceId, connector: "search_console", origin })).ok,
    ).toBe(false);
    mocks.rpc.mockResolvedValue({ data: true, error: null });
    expect(
      (
        await call(startGoogleIntegration, {
          workspaceId,
          connector: "search_console",
          origin: "https://evil.test",
        })
      ).ok,
    ).toBe(false);
    expect(mocks.set).not.toHaveBeenCalled();
  });
  it("exchanges once but never marks consent alone as a stored connection", async () => {
    mocks.cookies.set("ago_oauth_pkce", "qa-nonce.qa-verifier");
    mocks.fetch.mockImplementation(async (url: string) =>
      url.includes("oauth2")
        ? json({
            access_token: "qa-access",
            refresh_token: "qa-refresh",
            scope: GOOGLE_READ_SCOPES.search_console,
          })
        : json({
            siteEntry: [{ siteUrl: "sc-domain:example.test", permissionLevel: "siteOwner" }],
          }),
    );
    const signed = await signState(secret, state());
    const result = await call(completeGoogleIntegration, { code: "qa-code", state: signed });
    expect(result).toMatchObject({ ok: true, data: { status: "selection_required", workspaceId } });
    expect(JSON.stringify(result)).not.toContain("qa-refresh");
    expect(storedCalls()).toHaveLength(0);
    expect(mocks.set).toHaveBeenCalledWith(
      "upnova_google_selection",
      expect.any(String),
      expect.objectContaining({ httpOnly: true, secure: true }),
    );
    mocks.fetch.mockClear();
    expect((await call(completeGoogleIntegration, { code: "qa-code", state: signed })).ok).toBe(
      false,
    );
    expect(mocks.fetch).not.toHaveBeenCalled();
  });
  it("refuses another user's callback and revoked admin access before exchanging", async () => {
    const signed = await signState(secret, state());
    mocks.cookies.set("ago_oauth_pkce", "qa-nonce.qa-verifier");
    expect(
      (await call(completeGoogleIntegration, { code: "qa-code", state: signed }, "other-user")).ok,
    ).toBe(false);
    mocks.rpc.mockResolvedValue({ data: false, error: null });
    expect((await call(completeGoogleIntegration, { code: "qa-code", state: signed })).ok).toBe(
      false,
    );
    expect(mocks.fetch).not.toHaveBeenCalled();
    expect(storedCalls()).toHaveLength(0);
  });
  it("only saves for the same user, workspace and connector after revalidation", async () => {
    mocks.cookies.set(
      "upnova_google_selection",
      await sealPendingGoogle(secret, {
        state: state(),
        refreshToken: "qa-refresh",
        scopes: [GOOGLE_READ_SCOPES.search_console],
      }),
    );
    mocks.fetch.mockImplementation(async (url: string) =>
      url.includes("oauth2")
        ? json({ access_token: "qa-access" })
        : json({
            siteEntry: [{ siteUrl: "sc-domain:example.test", permissionLevel: "siteOwner" }],
          }),
    );
    const input = { workspaceId, connector: "search_console", property: "sc-domain:example.test" };
    expect(
      (
        await call(selectGoogleIntegration, {
          ...input,
          workspaceId: "b0000000-0000-4000-8000-000000000002",
        })
      ).ok,
    ).toBe(false);
    expect((await call(selectGoogleIntegration, input, "other-user")).ok).toBe(false);
    expect(
      (await call(selectGoogleIntegration, { ...input, connector: "google_analytics" })).ok,
    ).toBe(false);
    expect(mocks.fetch).not.toHaveBeenCalled();
    expect(await call(selectGoogleIntegration, input)).toMatchObject({
      ok: true,
      data: { status: "connected" },
    });
    expect(storedCalls()).toHaveLength(1);
    expect(storedCalls()[0]?.[1]).toMatchObject({
      _workspace: workspaceId,
      _connector: "search_console",
      _config: { site_url: "sc-domain:example.test" },
      _proof: "qa-proof",
    });
  });
  it("retains selection after a failed save and resumes without re-exchanging the authorization code", async () => {
    mocks.cookies.set(
      "upnova_google_selection",
      await sealPendingGoogle(secret, {
        state: state(),
        refreshToken: "qa-refresh",
        scopes: [GOOGLE_READ_SCOPES.search_console],
      }),
    );
    mocks.fetch.mockImplementation(async (url: string) =>
      url.includes("oauth2")
        ? json({ access_token: "qa-access" })
        : json({
            siteEntry: [{ siteUrl: "sc-domain:example.test", permissionLevel: "siteOwner" }],
          }),
    );
    mocks.rpc.mockImplementation(async (fn: string) =>
      fn === "has_workspace_role"
        ? { data: true, error: null }
        : { data: null, error: { message: "refused" } },
    );
    expect(
      (
        await call(selectGoogleIntegration, {
          workspaceId,
          connector: "search_console",
          property: "sc-domain:example.test",
        })
      ).ok,
    ).toBe(false);
    expect(mocks.cookies.has("upnova_google_selection")).toBe(true);
    expect(
      await call(pendingGoogleIntegration, { workspaceId, connector: "search_console" }),
    ).toMatchObject({ ok: true, data: { status: "selection_required" } });
    const tokenBodies = mocks.fetch.mock.calls
      .filter((c) => c[0].includes("oauth2"))
      .map((c) => String(c[1].body));
    expect(tokenBodies.every((body) => body.includes("grant_type=refresh_token"))).toBe(true);
  });
});
