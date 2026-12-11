import { afterEach, describe, expect, it, vi } from "vitest";
import {
  parsePublicResearch,
  publicResearchCountry,
  publicResearchQuery,
  researchContext,
  researchReceipt,
} from "@/lib/public-research";
import { searchPublicWeb } from "@/lib/public-research.server";

afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
});
const result = {
  success: true,
  data: {
    web: [
      {
        url: "https://example.com/report",
        title: "Public report",
        description: "A search excerpt, not a full page.",
      },
    ],
  },
};
describe("explicit public research — fixtures are not live research proof", () => {
  it("keeps exact supplied sources and distinguishes excerpts from verified facts", () => {
    const research = parsePublicResearch(result, "public market", "2026-12-11T00:00:00Z");
    expect(research.sources).toEqual([
      {
        ref: "R1",
        url: "https://example.com/report",
        title: "Public report",
        excerpt: "A search excerpt, not a full page.",
      },
    ]);
    expect(researchContext(research)).toContain("not verified business facts");
    expect(researchReceipt(research)).toContain("https://example.com/report");
    expect(researchReceipt(research)).toContain("not independently verified");
  });
  it("refuses malformed success and never invents sources for no matches", () => {
    expect(() => parsePublicResearch({ success: false }, "public market", "now")).toThrow();
    expect(
      parsePublicResearch({ success: true, data: {} }, "public market", "now").sources,
    ).toEqual([]);
  });
  it("rejects unsafe URLs, deduplicates and caps excerpts and count", () => {
    const research = parsePublicResearch(
      {
        success: true,
        data: {
          web: [
            { url: "javascript:alert(1)" },
            { url: "https://localhost/private" },
            { url: "http://example.com" },
            ...Array.from({ length: 10 }, (_, n) => ({
              url: `https://example.com/${n}`,
              description: "x".repeat(5000),
            })),
            { url: "https://example.com/0" },
          ],
        },
      },
      "public market",
      "now",
    );
    expect(research.sources).toHaveLength(5);
    expect(research.sources.every((s) => s.excerpt.length === 1000)).toBe(true);
    expect(research.sources.map((s) => s.ref)).toEqual(["R1", "R2", "R3", "R4", "R5"]);
  });
  it.each(["", "ab", "x".repeat(301)])("refuses an invalid explicit public query", (query) => {
    expect(publicResearchQuery.safeParse(query).success).toBe(false);
  });
  it("sends only the query to the fixed gateway and never forwards files or business context", async () => {
    vi.stubEnv("FIRECRAWL_API_KEY", "fixture-connection");
    vi.stubEnv("LOVABLE_API_KEY", "fixture-workspace");
    const fetcher = vi.fn().mockResolvedValue(new Response(JSON.stringify(result)));
    vi.stubGlobal("fetch", fetcher);
    const research = await searchPublicWeb(" public market ");
    expect(research.sources).toHaveLength(1);
    expect(fetcher.mock.calls[0]?.[0]).toBe(
      "https://connector-gateway.lovable.dev/firecrawl/v2/search",
    );
    expect(JSON.parse(fetcher.mock.calls[0]?.[1].body)).toEqual({
      query: "public market",
      limit: 5,
    });
    expect(fetcher).toHaveBeenCalledOnce();
  });
  it("refuses an unsupported country instead of silently broadening or misrouting the search", () => {
    expect(publicResearchCountry.safeParse("XX").success).toBe(false);
    expect(publicResearchCountry.safeParse("BE").success).toBe(true);
  });
  it("sends an explicitly chosen public country filter and preserves it in the source register", async () => {
    vi.stubEnv("FIRECRAWL_API_KEY", "fixture-connection");
    vi.stubEnv("LOVABLE_API_KEY", "fixture-workspace");
    const fetcher = vi.fn().mockResolvedValue(new Response(JSON.stringify(result)));
    vi.stubGlobal("fetch", fetcher);
    const research = await searchPublicWeb("Belgian fitness market", "BE");
    expect(JSON.parse(fetcher.mock.calls[0]?.[1].body)).toEqual({
      query: "Belgian fitness market",
      limit: 5,
      country: "BE",
    });
    expect(research.country).toBe("BE");
    expect(researchReceipt(research)).toContain(" · BE");
    expect(researchContext(research)).toContain(
      "does not prove that a source is geographically relevant",
    );
  });
  it("requires configuration before fetching", async () => {
    vi.stubEnv("FIRECRAWL_API_KEY", "");
    const fetcher = vi.fn();
    vi.stubGlobal("fetch", fetcher);
    await expect(searchPublicWeb("public market")).rejects.toThrow("not configured");
    expect(fetcher).not.toHaveBeenCalled();
  });
  it("handles provider denial without fallback or automatic retry", async () => {
    vi.stubEnv("FIRECRAWL_API_KEY", "fixture-connection");
    vi.stubEnv("LOVABLE_API_KEY", "fixture-workspace");
    const fetcher = vi.fn().mockResolvedValue(new Response('{"error":"denied"}', { status: 403 }));
    vi.stubGlobal("fetch", fetcher);
    const log = vi.spyOn(console, "error").mockImplementation(() => {});
    await expect(searchPublicWeb("public market")).rejects.toThrow("403");
    expect(fetcher).toHaveBeenCalledOnce();
    log.mockRestore();
  });
  it("refuses an oversized response", async () => {
    vi.stubEnv("FIRECRAWL_API_KEY", "fixture-connection");
    vi.stubEnv("LOVABLE_API_KEY", "fixture-workspace");
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response("x".repeat(256001))));
    await expect(searchPublicWeb("public market")).rejects.toThrow("too large");
  });
});
