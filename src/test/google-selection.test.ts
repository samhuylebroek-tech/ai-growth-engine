import { describe, expect, it, vi } from "vitest";
import { listGoogleProperties, fetchGa4, type Fetch } from "@/lib/integrations/providers";
import {
  saveSelectedGoogleProperty,
  googleSelection,
} from "@/lib/integrations/google-connection.server";
import {
  sealPendingGoogle,
  openPendingGoogle,
  type PendingGoogle,
} from "@/lib/integrations/google-pending.server";
import { GOOGLE_READ_SCOPES } from "@/lib/integrations/google-properties";

const json = (data: unknown, status = 200) =>
  new Response(JSON.stringify(data), { status, headers: { "content-type": "application/json" } });
const secret = "test-only-secret-not-a-real-credential";
const pending = (over: Partial<PendingGoogle> = {}): PendingGoogle => ({
  state: {
    u: "qa-user",
    w: "qa-workspace",
    c: "search_console",
    p: "",
    r: "https://example.test/api/public/integrations/google/return",
    n: "qa-nonce",
    e: Date.now() + 300_000,
  },
  refreshToken: "qa-refresh-token",
  scopes: [GOOGLE_READ_SCOPES.search_console],
  ...over,
});
const config = {
  id: "qa-client",
  secret: "qa-client-secret",
  state: secret,
  origins: "https://example.test",
};

describe("Google selection credential boundary (fixtures, not live OAuth)", () => {
  it("encrypts the pending token and binds it to the requesting user", async () => {
    const record = pending();
    const cookie = await sealPendingGoogle(secret, record);
    expect(cookie).not.toContain(record.refreshToken);
    expect(await openPendingGoogle(secret, cookie, "qa-user")).toEqual(record);
    expect(await openPendingGoogle(secret, cookie, "another-user")).toBeNull();
    expect(await openPendingGoogle("wrong-secret".repeat(4), cookie, "qa-user")).toBeNull();
    expect(await openPendingGoogle(secret, `${cookie}x`, "qa-user")).toBeNull();
  });
  it("expires pending selection without replaying provider access", async () => {
    const record = pending();
    const cookie = await sealPendingGoogle(secret, record);
    expect(await openPendingGoogle(secret, cookie, "qa-user", record.state.e + 1)).toBeNull();
  });
  it("only offers verified website properties, with no automatic default or token in the result", async () => {
    const f: Fetch = async () =>
      json({
        siteEntry: [
          { siteUrl: "sc-domain:example.test", permissionLevel: "siteOwner" },
          { siteUrl: "https://example.test/", permissionLevel: "siteFullUser" },
          { siteUrl: "https://unverified.test/", permissionLevel: "siteUnverifiedUser" },
          { siteUrl: "sc-creator-profile:youtube:qa", permissionLevel: "siteOwner" },
        ],
      });
    const result = await googleSelection(f, "qa-access", pending());
    expect(result.status).toBe("selection_required");
    expect(result.properties.map((p) => p.id)).toEqual([
      "sc-domain:example.test",
      "https://example.test/",
    ]);
    expect(JSON.stringify(result)).not.toContain("qa-refresh");
    expect(result).not.toHaveProperty("selected");
  });
  it("denies missing read scope before making any provider request", async () => {
    const f = vi.fn();
    await expect(googleSelection(f, "qa-access", pending({ scopes: [] }))).rejects.toMatchObject({
      health: "insufficient_scope",
    });
    expect(f).not.toHaveBeenCalled();
  });
  it("re-lists properties before saving and refuses a tampered or revoked choice", async () => {
    const urls: string[] = [],
      save = vi.fn();
    const f: Fetch = async (url) => {
      urls.push(url);
      return url.includes("oauth2") ? json({ access_token: "qa-access" }) : json({ siteEntry: [] });
    };
    await expect(
      saveSelectedGoogleProperty(f, config, pending(), "https://unverified.test/", save),
    ).rejects.toMatchObject({ health: "insufficient_scope" });
    expect(urls).toEqual([
      "https://oauth2.googleapis.com/token",
      "https://www.googleapis.com/webmasters/v3/sites",
    ]);
    expect(save).not.toHaveBeenCalled();
  });
  it("saves only the exact revalidated property and does not query or import performance", async () => {
    const urls: string[] = [],
      save = vi.fn().mockResolvedValue({ status: "connected" });
    const f: Fetch = async (url) => {
      urls.push(url);
      return url.includes("oauth2")
        ? json({ access_token: "qa-access" })
        : json({
            siteEntry: [{ siteUrl: "sc-domain:example.test", permissionLevel: "siteOwner" }],
          });
    };
    expect(
      await saveSelectedGoogleProperty(f, config, pending(), "sc-domain:example.test", save),
    ).toEqual({ status: "connected" });
    expect(save).toHaveBeenCalledExactlyOnceWith(
      JSON.stringify({ refresh_token: "qa-refresh-token" }),
      { site_url: "sc-domain:example.test" },
    );
    expect(urls.some((url) => url.includes("searchAnalytics"))).toBe(false);
  });
  it("reads every Analytics account page, refusing repeated or incomplete cursors", async () => {
    const urls: string[] = [];
    const f: Fetch = async (url) => {
      urls.push(url);
      return url.includes("pageToken")
        ? json({
            accountSummaries: [
              { propertySummaries: [{ property: "properties/23456", displayName: "Second" }] },
            ],
          })
        : json({
            accountSummaries: [
              { propertySummaries: [{ property: "properties/12345", displayName: "First" }] },
            ],
            nextPageToken: "next",
          });
    };
    expect(
      (await listGoogleProperties(f, "qa-access", "google_analytics")).map((p) => p.id),
    ).toEqual(["12345", "23456"]);
    expect(urls).toHaveLength(2);
    await expect(
      listGoogleProperties(
        async () => json({ nextPageToken: "same" }),
        "qa-access",
        "google_analytics",
      ),
    ).rejects.toMatchObject({ health: "error" });
  });
  it("Analytics import checks property membership and Data API access before a report", async () => {
    const urls: string[] = [];
    const f: Fetch = async (url) => {
      urls.push(url);
      return url.includes("accountSummaries")
        ? json({ accountSummaries: [{ propertySummaries: [{ property: "properties/12345" }] }] })
        : json({});
    };
    await fetchGa4(f, "qa-access", "12345", { startDate: "2026-11-01", endDate: "2026-11-30" });
    expect(urls[0]).toContain("accountSummaries");
    expect(urls[1]).toContain("properties/12345/metadata");
    expect(urls[2]).toContain("properties/12345:runReport");
    const denied: Fetch = async (url) =>
      url.includes("accountSummaries") ? json({ accountSummaries: [] }) : json({});
    await expect(
      fetchGa4(denied, "qa-access", "12345", { startDate: "2026-11-01", endDate: "2026-11-30" }),
    ).rejects.toMatchObject({ health: "insufficient_scope" });
  });
});
