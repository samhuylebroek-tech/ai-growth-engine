import { describe, expect, it } from "vitest";
import { parseAdSpec, toMicros, toMinorUnits } from "@/lib/ads/spec";
import { executeAdAction, verifyAdAction } from "@/lib/ads/adapters.server";
import { adErrorText } from "@/lib/ads/error-text";
import { translate } from "@/lib/i18n/messages";

const base = {
  name: "Kleuring Gent",
  daily_budget: "10",
  landing_url: "https://kapsalon.example/kleuring",
  location: "be",
  not_restricted: "yes",
};
const google = {
  ...base,
  headlines: "Kapper in Gent\nKleuring vanaf €75\nBoek online",
  descriptions: "Persoonlijk kleuradvies in Gent-centrum.\nOok open op zondag. Boek online.",
  keywords: "kapper gent kleuring\nbalayage gent",
};
type Call = { url: string; method: string; body: string; headers: Record<string, string> };
function fakeFetch(answer: (c: Call, n: number) => { status?: number; json: unknown } | "throw") {
  const calls: Call[] = [];
  const f = async (url: string, init?: RequestInit) => {
    const c: Call = {
      url,
      method: init?.method ?? "GET",
      body: init?.body ? String(init.body) : "",
      headers: Object.fromEntries(
        Object.entries((init?.headers ?? {}) as Record<string, string>).map(([k, v]) => [
          k.toLowerCase(),
          v,
        ]),
      ),
    };
    calls.push(c);
    const a = answer(c, calls.length);
    if (a === "throw") throw new Error("network");
    return new Response(JSON.stringify(a.json), { status: a.status ?? 200 });
  };
  return { f, calls };
}

describe("what a real campaign needs", () => {
  it("accepts a complete Google search campaign", () => {
    const r = parseAdSpec("google_ads", google);
    expect(r.ok).toBe(true);
    if (r.ok) {
      expect(r.spec.country).toBe("BE");
      expect(r.spec.keywords).toEqual(["kapper gent kleuring", "balayage gent"]);
    }
  });
  it("lists everything that is missing at once", () => {
    const r = parseAdSpec("google_ads", { name: "x" });
    expect(r.ok).toBe(false);
    if (!r.ok)
      expect(r.problems).toEqual(
        expect.arrayContaining([
          "name",
          "daily_budget",
          "landing_url",
          "location",
          "not_restricted",
          "headlines",
          "descriptions",
          "keywords",
        ]),
      );
  });
  it("refuses a Google headline over 30 characters and an address without https", () => {
    const long = parseAdSpec("google_ads", {
      ...google,
      headlines: "Deze kop is veel te lang voor Google Ads\nTwee\nDrie",
    });
    expect(long.ok === false && long.problems).toEqual(["headline_length"]);
    const http = parseAdSpec("google_ads", { ...google, landing_url: "http://kapsalon.example" });
    expect(http.ok === false && http.problems).toEqual(["landing_url"]);
  });
  it("never makes a campaign without the advertiser's own declaration", () => {
    const r = parseAdSpec("google_ads", { ...google, not_restricted: "" });
    expect(r.ok === false && r.problems).toEqual(["not_restricted"]);
  });
  it("needs an image and the advertiser for Facebook and Instagram, and a click price for ChatGPT", () => {
    const meta = parseAdSpec("meta_ads", { ...base, headlines: "Kleuring", message: "Nieuw!" });
    expect(meta.ok === false && meta.problems).toEqual(["image_url", "advertiser"]);
    const chat = parseAdSpec("openai_ads", {
      ...base,
      headlines: "Kleuring in Gent",
      descriptions: "Boek online",
      image_url: "https://kapsalon.example/a.png",
    });
    expect(chat.ok === false && chat.problems).toEqual(["max_cpc"]);
  });
  it("converts amounts without rounding drift", () => {
    expect(toMicros(19.99)).toBe(19_990_000);
    expect(toMinorUnits(0.07)).toBe(7);
  });
});

describe("advertising adapters", () => {
  const googleCred = {
    secret: JSON.stringify({ refresh_token: "r" }),
    config: { customer_id: "123-456-7890" },
    google: { clientId: "id", clientSecret: "s", developerToken: "dev", version: "v26" },
  };
  it("creates a Google campaign paused, in one all-or-nothing request", async () => {
    const { f, calls } = fakeFetch((c) =>
      c.url.includes("oauth2")
        ? { json: { access_token: "t" } }
        : c.url.endsWith("googleAds:search")
          ? {
              json: {
                results: [{ geoTargetConstant: { resourceName: "geoTargetConstants/2056" } }],
              },
            }
          : {
              json: {
                mutateOperationResponses: [
                  {
                    campaignBudgetResult: {
                      resourceName: "customers/1234567890/campaignBudgets/1",
                    },
                  },
                  { campaignResult: { resourceName: "customers/1234567890/campaigns/77" } },
                ],
              },
            },
    );
    const out = await executeAdAction(f, "google_ads", googleCred, {
      type: "ads.create_campaign_draft",
      key: "11111111-1111-4111-8111-111111111111",
      payload: google,
      campaignRef: null,
    });
    expect(out).toEqual({ outcome: "executed", ref: "customers/1234567890/campaigns/77" });
    const mutates = calls.filter((c) => c.url.endsWith("googleAds:mutate"));
    expect(mutates).toHaveLength(1);
    const ops = JSON.parse(mutates[0]!.body).mutateOperations as Record<
      string,
      { create?: Record<string, unknown> }
    >[];
    const campaign = ops.find((o) => o["campaignOperation"])!["campaignOperation"]!.create!;
    expect(campaign["status"]).toBe("PAUSED");
    expect(ops[0]!["campaignBudgetOperation"]!.create!["amountMicros"]).toBe("10000000");
    expect(mutates[0]!.headers["developer-token"]).toBe("dev");
  });
  it("does not go live on a campaign of another Google account", async () => {
    const { f, calls } = fakeFetch(() => ({ json: { access_token: "t" } }));
    const out = await executeAdAction(f, "google_ads", googleCred, {
      type: "ads.launch_campaign",
      key: "k",
      payload: { name: "x" },
      campaignRef: "customers/999999/campaigns/5",
    });
    expect(out.outcome).toBe("failed");
    expect(calls.some((c) => c.url.includes("mutate"))).toBe(false);
  });
  it("creates every Meta object paused and removes the empty campaign when a later step is refused", async () => {
    const cred = { secret: "token", config: { ad_account_id: "123456", page_id: "654321" } };
    const payload = {
      ...base,
      headlines: "Kleuring in Gent",
      message: "Nieuwe kleur? Boek online.",
      image_url: "https://kapsalon.example/a.jpg",
      advertiser: "Kapsalon Mila",
    };
    const ok = fakeFetch((_c, n) => ({ json: { id: String(100000 + n) } }));
    const out = await executeAdAction(ok.f, "meta_ads", cred, {
      type: "ads.create_campaign_draft",
      key: "22222222-2222-4222-8222-222222222222",
      payload,
      campaignRef: null,
    });
    expect(out).toEqual({ outcome: "executed", ref: "100001" });
    const posted = ok.calls.map((c) => new URLSearchParams(c.body));
    expect(posted.filter((b) => b.has("status")).map((b) => b.get("status"))).toEqual([
      "PAUSED",
      "PAUSED",
      "PAUSED",
    ]);
    expect(posted[0]!.get("daily_budget")).toBe("1000");
    const refused = fakeFetch((c, n) =>
      n === 2
        ? { status: 400, json: { error: { message: "Invalid targeting" } } }
        : { json: { id: "100001", success: true } },
    );
    const bad = await executeAdAction(refused.f, "meta_ads", cred, {
      type: "ads.create_campaign_draft",
      key: "k",
      payload,
      campaignRef: null,
    });
    expect(bad).toMatchObject({ outcome: "failed", error: "Meta refused: Invalid targeting" });
    expect(refused.calls.at(-1)).toMatchObject({ method: "DELETE" });
    expect(refused.calls.at(-1)!.url).toContain("/100001?");
  });
  it("treats an unanswered write as uncertain, never as failed", async () => {
    const cred = { secret: "key", config: {} };
    const { f } = fakeFetch((c, n) => (n === 1 ? { json: { file_id: "file_1" } } : "throw"));
    const out = await executeAdAction(f, "openai_ads", cred, {
      type: "ads.create_campaign_draft",
      key: "33333333-3333-4333-8333-333333333333",
      payload: {
        ...base,
        headlines: "Kleuring in Gent",
        descriptions: "Boek online",
        image_url: "https://kapsalon.example/a.png",
        max_cpc: "0.50",
      },
      campaignRef: null,
    });
    expect(out.outcome).toBe("uncertain");
  });
  it("creates a ChatGPT campaign paused with a retry-safe key and marks an expired key", async () => {
    const cred = { secret: "key", config: {} };
    const ids = ["", "cmpn_abc", "adgrp_abc", "ad_abc"];
    const { f, calls } = fakeFetch((c, n) =>
      n === 1 ? { json: { file_id: "file_1" } } : { json: { id: ids[n - 1] } },
    );
    const out = await executeAdAction(f, "openai_ads", cred, {
      type: "ads.create_campaign_draft",
      key: "44444444-4444-4444-8444-444444444444",
      payload: {
        ...base,
        headlines: "Kleuring in Gent",
        descriptions: "Boek online",
        image_url: "https://kapsalon.example/a.png",
        max_cpc: "0.50",
      },
      campaignRef: null,
    });
    expect(out).toEqual({ outcome: "executed", ref: "cmpn_abc|adgrp_abc|ad_abc" });
    for (const c of calls.slice(1)) expect(JSON.parse(c.body).status).toBe("paused");
    expect(calls[1]!.headers["idempotency-key"]).toBe(
      "44444444-4444-4444-8444-444444444444-campaign",
    );
    const expired = fakeFetch(() => ({ status: 401, json: { error: { message: "bad key" } } }));
    const no = await executeAdAction(expired.f, "openai_ads", cred, {
      type: "ads.pause_campaign",
      key: "k",
      payload: { name: "x" },
      campaignRef: "cmpn_abc|adgrp_abc|ad_abc",
    });
    expect(no).toMatchObject({ outcome: "failed", health: "expired" });
  });
  it("says a lookup is unavailable when no provider reference exists", async () => {
    const { f, calls } = fakeFetch(() => ({ json: {} }));
    const v = await verifyAdAction(
      f,
      "meta_ads",
      { secret: "t", config: {} },
      { type: "ads.pause_campaign", key: "k", payload: {}, ref: null },
    );
    expect(v.status).toBe("unavailable");
    expect(calls).toHaveLength(0);
  });
  it("does not accept a pause as done while the platform still shows the campaign live", async () => {
    const live = fakeFetch(() => ({ json: { status: "active", budget: {} } }));
    const check = {
      type: "ads.pause_campaign",
      key: "k",
      payload: {},
      ref: "cmpn_abc|adgrp_abc|ad_abc",
    };
    const no = await verifyAdAction(live.f, "openai_ads", { secret: "t", config: {} }, check);
    expect(no).toMatchObject({ status: "failed", found: false });
    const paused = fakeFetch(() => ({ json: { status: "paused", budget: {} } }));
    const yes = await verifyAdAction(paused.f, "openai_ads", { secret: "t", config: {} }, check);
    expect(yes).toMatchObject({ status: "verified", found: true });
  });
});

describe("provider reasons in the user's language", () => {
  const nl = (k: string, v?: Record<string, string>) => translate("nl", k, v);
  it("translates the frame and keeps the provider's own reason", () => {
    expect(adErrorText("Meta refused: Invalid targeting", nl)).toBe(
      "Meta weigerde dit: Invalid targeting",
    );
    expect(adErrorText("ChatGPT Ads no longer accepts the saved access.", nl)).toContain(
      "ChatGPT Ads aanvaardt deze toegang niet",
    );
    expect(adErrorText("Details missing: keywords, image_url", nl)).toBe(
      "Een echte campagne heeft nog nodig: minstens één zoekwoord, een afbeeldingsadres dat met https begint.",
    );
    expect(adErrorText("Something else", nl)).toBe("Something else");
  });
});
