import { describe, expect, it } from "vitest";
import {
  fetchSearchConsole,
  fetchStripe,
  ProviderError,
  type Fetch,
} from "@/lib/integrations/providers";

const json = (body: unknown, status = 200, headers: Record<string, string> = {}) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { "content-type": "application/json", ...headers },
  });
const range = { startDate: "2026-11-01", endDate: "2026-11-30" };

describe("Search Console property revalidation", () => {
  it("lists verified properties and queries only the exact selected property", async () => {
    const urls: string[] = [];
    const fetcher: Fetch = async (url) => {
      urls.push(url);
      if (url.endsWith("/webmasters/v3/sites"))
        return json({
          siteEntry: [{ siteUrl: "sc-domain:example.com", permissionLevel: "siteOwner" }],
        });
      return json({ rows: [] });
    };
    await fetchSearchConsole(fetcher, "token", "sc-domain:example.com", range);
    expect(urls).toHaveLength(2);
    expect(urls[0]).toBe("https://www.googleapis.com/webmasters/v3/sites");
    expect(urls[1]).toContain("sc-domain%3Aexample.com/searchAnalytics/query");
  });

  it("refuses an unverified or different property before any analytics query", async () => {
    let calls = 0;
    const fetcher: Fetch = async () => {
      calls++;
      return json({
        siteEntry: [{ siteUrl: "sc-domain:other.example", permissionLevel: "siteOwner" }],
      });
    };
    await expect(
      fetchSearchConsole(fetcher, "token", "sc-domain:example.com", range),
    ).rejects.toMatchObject({ health: "insufficient_scope" });
    expect(calls).toBe(1);
  });
});

describe("provider rate limits", () => {
  it("preserves Retry-After as a visible wait and never retries automatically", async () => {
    let calls = 0;
    const fetcher: Fetch = async () => {
      calls++;
      return json({}, 429, { "retry-after": "120" });
    };
    const request = fetchStripe(fetcher, "rk_test_abcdefghijk", range);
    await expect(request).rejects.toEqual(
      expect.objectContaining<Partial<ProviderError>>({
        health: "error",
        message: "Stripe is rate limiting requests. Try again in 120 seconds.",
      }),
    );
    expect(calls).toBe(1);
  });
});
