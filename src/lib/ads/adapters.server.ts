// Real advertising adapters behind the same contract as the simulated one (src/lib/integrations/simulated.ts).
// Server-only. A campaign is always created paused; going live, pausing and budget changes are separate actions
// that the database only lets through after a manual administrator approval and within the customer's daily limit.
// Provider errors are returned as a short reason; credentials never appear in a result or a log line.
import type { ExecOutcome } from "@/lib/integrations/simulated";
import {
  parseAdSpec,
  parseDailyBudget,
  toMicros,
  toMinorUnits,
  type AdProvider,
  type AdSpec,
} from "./spec";

export type AdCredential = {
  secret: string;
  config: Record<string, unknown>;
  /** Server settings read from the environment by the caller. */
  google?: { clientId: string; clientSecret: string; developerToken: string; version: string };
  metaVersion?: string;
};
export type AdAction = {
  type: string;
  key: string;
  payload: Record<string, unknown>;
  /** Provider reference of the campaign an earlier "create" action made (launch, pause, budget). */
  campaignRef: string | null;
};
type Verify = {
  status: "verified" | "failed" | "unavailable";
  found: boolean;
  ref: string | null;
  evidence: Record<string, unknown>;
};
type Fetch = (input: string, init?: RequestInit) => Promise<Response>;

class Refused extends Error {
  constructor(
    message: string,
    public health: "expired" | "insufficient_scope" | "error" | null = null,
  ) {
    super(message);
  }
}
/** A request that may have reached the provider without an answer: never treated as a plain failure. */
class NoAnswer extends Error {}

async function request(
  f: Fetch,
  provider: string,
  url: string,
  init: RequestInit,
  write: boolean,
): Promise<Record<string, unknown>> {
  let res: Response;
  try {
    res = await f(url, { ...init, signal: AbortSignal.timeout(25_000) });
  } catch {
    if (write) throw new NoAnswer(`${provider} gave no answer.`);
    throw new Refused(`${provider} could not be reached.`);
  }
  let body: unknown = null;
  try {
    body = await res.json();
  } catch {
    body = null;
  }
  if (res.ok && body && typeof body === "object") return body as Record<string, unknown>;
  if (res.ok) throw new NoAnswer(`${provider} returned an unreadable answer.`);
  const reason = providerReason(body).slice(0, 220);
  if (res.status === 401)
    throw new Refused(`${provider} no longer accepts the saved access.`, "expired");
  if (res.status === 403)
    throw new Refused(
      `${provider} refused: ${reason || "permission missing"}`,
      "insufficient_scope",
    );
  if (res.status >= 500) {
    if (write) throw new NoAnswer(`${provider} had an internal error (${res.status}).`);
    throw new Refused(`${provider} had an internal error (${res.status}).`);
  }
  throw new Refused(`${provider} refused: ${reason || `status ${res.status}`}`);
}
function providerReason(body: unknown): string {
  const b = body as {
    error?: { message?: string; error_user_msg?: string; details?: unknown[] } | string;
    message?: string;
  } | null;
  if (!b) return "";
  if (typeof b.error === "string") return b.error;
  const details = b.error?.details as { errors?: { message?: string }[] }[] | undefined;
  return (
    b.error?.error_user_msg ??
    details?.[0]?.errors?.[0]?.message ??
    b.error?.message ??
    b.message ??
    ""
  );
}
const outcome = async (run: () => Promise<string>): Promise<ExecOutcome> => {
  try {
    return { outcome: "executed", ref: await run() };
  } catch (e) {
    if (e instanceof NoAnswer) return { outcome: "uncertain", error: e.message };
    if (e instanceof Refused) return { outcome: "failed", error: e.message, health: e.health };
    return { outcome: "uncertain", error: "No definite answer from the provider." };
  }
};
const needRef = (a: AdAction) => {
  if (!a.campaignRef)
    throw new Refused("No campaign with this name was created through Upnova on this account yet.");
  return a.campaignRef;
};
const specOf = (provider: AdProvider, a: AdAction): AdSpec => {
  const parsed = parseAdSpec(provider, a.payload);
  if (!parsed.ok) throw new Refused(`Details missing: ${parsed.problems.join(", ")}`);
  return parsed.spec;
};
const budgetOf = (a: AdAction) => {
  const v = parseDailyBudget(a.payload);
  if (v === null) throw new Refused("Daily budget is not valid.");
  return v;
};

// ---------------------------------------------------------------- Google Ads
async function googleToken(f: Fetch, c: AdCredential): Promise<string> {
  const g = c.google;
  if (!g) throw new Refused("Google Ads is not configured on this server.");
  const refresh = (JSON.parse(c.secret) as { refresh_token?: string }).refresh_token;
  if (!refresh) throw new Refused("Google Ads access is missing. Reconnect it.", "expired");
  let res: Response;
  try {
    res = await f("https://oauth2.googleapis.com/token", {
      method: "POST",
      headers: { "content-type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        grant_type: "refresh_token",
        refresh_token: refresh,
        client_id: g.clientId,
        client_secret: g.clientSecret,
      }),
      signal: AbortSignal.timeout(15_000),
    });
  } catch {
    throw new Refused("Google could not be reached.");
  }
  if (res.status === 400 || res.status === 401)
    throw new Refused("Google access was revoked or expired. Reconnect it.", "expired");
  const j = (await res.json().catch(() => null)) as { access_token?: string } | null;
  if (!res.ok || !j?.access_token) throw new Refused("Google did not return access.");
  return j.access_token;
}
function googleCtx(c: AdCredential, token: string) {
  const customer = String(c.config["customer_id"] ?? "").replace(/-/g, "");
  if (!/^\d{6,12}$/.test(customer)) throw new Refused("No Google Ads account is selected.");
  const login = String(c.config["login_customer_id"] ?? "").replace(/-/g, "");
  const headers: Record<string, string> = {
    authorization: `Bearer ${token}`,
    "developer-token": c.google!.developerToken,
    "content-type": "application/json",
    ...(login ? { "login-customer-id": login } : {}),
  };
  return {
    customer,
    headers,
    base: `https://googleads.googleapis.com/${c.google!.version}/customers/${customer}`,
  };
}
async function googleSearch(f: Fetch, ctx: ReturnType<typeof googleCtx>, query: string) {
  const r = await request(
    f,
    "Google Ads",
    `${ctx.base}/googleAds:search`,
    { method: "POST", headers: ctx.headers, body: JSON.stringify({ query }) },
    false,
  );
  return (r["results"] as Record<string, Record<string, string>>[] | undefined) ?? [];
}
const googleMutate = (f: Fetch, ctx: ReturnType<typeof googleCtx>, mutateOperations: unknown[]) =>
  request(
    f,
    "Google Ads",
    `${ctx.base}/googleAds:mutate`,
    { method: "POST", headers: ctx.headers, body: JSON.stringify({ mutateOperations }) },
    true,
  );
const campaignName = /^customers\/\d+\/campaigns\/\d+$/;

async function googleExecute(f: Fetch, c: AdCredential, a: AdAction): Promise<string> {
  const ctx = googleCtx(c, await googleToken(f, c));
  const cust = `customers/${ctx.customer}`;
  if (a.type === "ads.create_campaign_draft") {
    const s = specOf("google_ads", a);
    const geo = await googleSearch(
      f,
      ctx,
      `SELECT geo_target_constant.resource_name FROM geo_target_constant WHERE geo_target_constant.country_code = '${s.country}' AND geo_target_constant.target_type = 'Country' AND geo_target_constant.status = 'ENABLED' LIMIT 1`,
    );
    const country = geo[0]?.["geoTargetConstant"]?.["resourceName"];
    if (!country) throw new Refused(`Google Ads does not know the country ${s.country}.`);
    // One atomic batch: either the whole paused campaign exists afterwards, or nothing does.
    const r = await googleMutate(f, ctx, [
      {
        campaignBudgetOperation: {
          create: {
            resourceName: `${cust}/campaignBudgets/-1`,
            name: `${s.name} · ${a.key.slice(0, 8)}`,
            amountMicros: String(toMicros(s.dailyBudget)),
            deliveryMethod: "STANDARD",
            explicitlyShared: false,
          },
        },
      },
      {
        campaignOperation: {
          create: {
            resourceName: `${cust}/campaigns/-2`,
            name: `${s.name} · ${a.key.slice(0, 8)}`,
            status: "PAUSED",
            advertisingChannelType: "SEARCH",
            campaignBudget: `${cust}/campaignBudgets/-1`,
            targetSpend: {},
            networkSettings: {
              targetGoogleSearch: true,
              targetSearchNetwork: false,
              targetContentNetwork: false,
            },
            containsEuPoliticalAdvertising: "DOES_NOT_CONTAIN_EU_POLITICAL_ADVERTISING",
          },
        },
      },
      {
        campaignCriterionOperation: {
          create: { campaign: `${cust}/campaigns/-2`, location: { geoTargetConstant: country } },
        },
      },
      {
        adGroupOperation: {
          create: {
            resourceName: `${cust}/adGroups/-3`,
            campaign: `${cust}/campaigns/-2`,
            name: s.name,
            status: "ENABLED",
            type: "SEARCH_STANDARD",
          },
        },
      },
      ...s.keywords.map((text) => ({
        adGroupCriterionOperation: {
          create: {
            adGroup: `${cust}/adGroups/-3`,
            status: "ENABLED",
            keyword: { text, matchType: "PHRASE" },
          },
        },
      })),
      {
        adGroupAdOperation: {
          create: {
            adGroup: `${cust}/adGroups/-3`,
            status: "ENABLED",
            ad: {
              finalUrls: [s.landingUrl],
              responsiveSearchAd: {
                headlines: s.headlines.map((text) => ({ text })),
                descriptions: s.descriptions.map((text) => ({ text })),
              },
            },
          },
        },
      },
    ]);
    const made = (
      r["mutateOperationResponses"] as { campaignResult?: { resourceName?: string } }[] | undefined
    )?.find((x) => x.campaignResult?.resourceName)?.campaignResult?.resourceName;
    if (!made || !campaignName.test(made)) throw new NoAnswer("Google Ads returned no campaign.");
    return made;
  }
  const ref = needRef(a);
  if (!campaignName.test(ref) || !ref.startsWith(`${cust}/`))
    throw new Refused("This campaign belongs to another Google Ads account.");
  if (a.type === "ads.launch_campaign" || a.type === "ads.pause_campaign") {
    await googleMutate(f, ctx, [
      {
        campaignOperation: {
          update: {
            resourceName: ref,
            status: a.type === "ads.launch_campaign" ? "ENABLED" : "PAUSED",
          },
          updateMask: "status",
        },
      },
    ]);
    return ref;
  }
  if (a.type === "ads.change_budget") {
    const rows = await googleSearch(
      f,
      ctx,
      `SELECT campaign.campaign_budget FROM campaign WHERE campaign.resource_name = '${ref}' LIMIT 1`,
    );
    const budget = rows[0]?.["campaign"]?.["campaignBudget"];
    if (!budget) throw new Refused("Google Ads no longer has this campaign.");
    await googleMutate(f, ctx, [
      {
        campaignBudgetOperation: {
          update: { resourceName: budget, amountMicros: String(toMicros(budgetOf(a))) },
          updateMask: "amount_micros",
        },
      },
    ]);
    return ref;
  }
  throw new Refused("Google Ads does not support this action through Upnova.");
}
async function googleVerify(f: Fetch, c: AdCredential, ref: string): Promise<Verify> {
  const ctx = googleCtx(c, await googleToken(f, c));
  if (!campaignName.test(ref)) return { status: "failed", found: false, ref: null, evidence: {} };
  const rows = await googleSearch(
    f,
    ctx,
    `SELECT campaign.resource_name, campaign.status, campaign_budget.amount_micros FROM campaign WHERE campaign.resource_name = '${ref}' LIMIT 1`,
  );
  const row = rows[0];
  return row
    ? {
        status: "verified",
        found: true,
        ref,
        evidence: {
          status: row["campaign"]?.["status"] ?? null,
          daily_budget_micros: row["campaignBudget"]?.["amountMicros"] ?? null,
        },
      }
    : { status: "failed", found: false, ref: null, evidence: { reason: "Campaign not found" } };
}

// ---------------------------------------------------------------- Meta (Facebook and Instagram)
function metaCtx(c: AdCredential) {
  const account = String(c.config["ad_account_id"] ?? "").replace(/^act_/, "");
  const page = String(c.config["page_id"] ?? "");
  if (!/^\d{5,20}$/.test(account) || !/^\d{5,20}$/.test(page))
    throw new Refused("No Meta ad account or Facebook Page is selected.");
  const instagram = String(c.config["instagram_user_id"] ?? "");
  const base = `https://graph.facebook.com/${c.metaVersion ? `${c.metaVersion}/` : ""}`;
  return { account, page, instagram: /^\d{5,20}$/.test(instagram) ? instagram : null, base };
}
const metaForm = (token: string, fields: Record<string, unknown>) => {
  const body = new URLSearchParams({ access_token: token });
  for (const [k, v] of Object.entries(fields))
    if (v !== undefined && v !== null) body.set(k, typeof v === "string" ? v : JSON.stringify(v));
  return body;
};
const metaPost = (
  f: Fetch,
  c: AdCredential,
  base: string,
  path: string,
  fields: Record<string, unknown>,
) =>
  request(f, "Meta", `${base}${path}`, { method: "POST", body: metaForm(c.secret, fields) }, true);
const metaGet = (f: Fetch, c: AdCredential, base: string, path: string, fields: string) =>
  request(
    f,
    "Meta",
    `${base}${path}?${new URLSearchParams({ fields, limit: "100", access_token: c.secret })}`,
    { method: "GET" },
    false,
  );
const metaId = (r: Record<string, unknown>) => {
  const id = String(r["id"] ?? "");
  if (!/^\d{5,30}$/.test(id)) throw new NoAnswer("Meta returned no identifier.");
  return id;
};

async function metaExecute(f: Fetch, c: AdCredential, a: AdAction): Promise<string> {
  const m = metaCtx(c);
  if (a.type === "ads.create_campaign_draft") {
    const s = specOf("meta_ads", a);
    const campaign = metaId(
      await metaPost(f, c, m.base, `act_${m.account}/campaigns`, {
        name: `${s.name} · ${a.key.slice(0, 8)}`,
        objective: "OUTCOME_TRAFFIC",
        status: "PAUSED",
        // The advertiser declared in the action that no special category applies.
        special_ad_categories: [],
        daily_budget: String(toMinorUnits(s.dailyBudget)),
        bid_strategy: "LOWEST_COST_WITHOUT_CAP",
      }),
    );
    try {
      const adset = metaId(
        await metaPost(f, c, m.base, `act_${m.account}/adsets`, {
          name: s.name,
          campaign_id: campaign,
          billing_event: "IMPRESSIONS",
          optimization_goal: "LINK_CLICKS",
          destination_type: "WEBSITE",
          targeting: {
            geo_locations: { countries: [s.country] },
            publisher_platforms: m.instagram ? ["facebook", "instagram"] : ["facebook"],
          },
          dsa_beneficiary: s.advertiser,
          dsa_payor: s.advertiser,
          status: "PAUSED",
        }),
      );
      const creative = metaId(
        await metaPost(f, c, m.base, `act_${m.account}/adcreatives`, {
          name: s.name,
          object_story_spec: {
            page_id: m.page,
            link_data: {
              link: s.landingUrl,
              message: s.message,
              name: s.headlines[0],
              ...(s.descriptions[0] ? { description: s.descriptions[0] } : {}),
              picture: s.imageUrl,
              call_to_action: { type: "LEARN_MORE", value: { link: s.landingUrl } },
            },
          },
          ...(m.instagram ? { instagram_user_id: m.instagram } : {}),
        }),
      );
      await metaPost(f, c, m.base, `act_${m.account}/ads`, {
        name: s.name,
        adset_id: adset,
        creative: { creative_id: creative },
        status: "PAUSED",
      });
    } catch (e) {
      // A refused later step leaves no empty paused campaign behind; an unanswered one is left for verification.
      if (e instanceof Refused)
        await request(
          f,
          "Meta",
          `${m.base}${campaign}?${new URLSearchParams({ access_token: c.secret })}`,
          { method: "DELETE" },
          false,
        ).catch(() => undefined);
      throw e;
    }
    return campaign;
  }
  const ref = needRef(a);
  if (!/^\d{5,30}$/.test(ref)) throw new Refused("This campaign reference is not a Meta campaign.");
  if (a.type === "ads.launch_campaign") {
    // Parts first, the campaign last: delivery can only start once everything under it is switched on.
    for (const edge of ["adsets", "ads"]) {
      const list = await metaGet(f, c, m.base, `${ref}/${edge}`, "id");
      for (const row of (list["data"] as { id?: string }[] | undefined) ?? [])
        if (row.id && /^\d+$/.test(row.id))
          await metaPost(f, c, m.base, row.id, { status: "ACTIVE" });
    }
    await metaPost(f, c, m.base, ref, { status: "ACTIVE" });
    return ref;
  }
  if (a.type === "ads.pause_campaign") {
    await metaPost(f, c, m.base, ref, { status: "PAUSED" });
    return ref;
  }
  if (a.type === "ads.change_budget") {
    await metaPost(f, c, m.base, ref, { daily_budget: String(toMinorUnits(budgetOf(a))) });
    return ref;
  }
  throw new Refused("Meta does not support this action through Upnova.");
}
async function metaVerify(f: Fetch, c: AdCredential, ref: string): Promise<Verify> {
  const m = metaCtx(c);
  if (!/^\d{5,30}$/.test(ref)) return { status: "failed", found: false, ref: null, evidence: {} };
  const r = await metaGet(f, c, m.base, ref, "id,status,effective_status,daily_budget,account_id");
  if (String(r["account_id"] ?? "") !== m.account)
    return { status: "failed", found: false, ref: null, evidence: { reason: "Other account" } };
  return {
    status: "verified",
    found: true,
    ref,
    evidence: {
      status: r["status"] ?? null,
      effective_status: r["effective_status"] ?? null,
      daily_budget_minor: r["daily_budget"] ?? null,
    },
  };
}

// ---------------------------------------------------------------- ChatGPT Ads (OpenAI)
const OPENAI_ADS = "https://api.ads.openai.com/v1";
const oa = (
  f: Fetch,
  c: AdCredential,
  method: "GET" | "POST",
  path: string,
  body?: unknown,
  idempotency?: string,
) =>
  request(
    f,
    "ChatGPT Ads",
    `${OPENAI_ADS}${path}`,
    {
      method,
      headers: {
        authorization: `Bearer ${c.secret}`,
        accept: "application/json",
        ...(body ? { "content-type": "application/json" } : {}),
        ...(idempotency ? { "idempotency-key": idempotency } : {}),
      },
      ...(body ? { body: JSON.stringify(body) } : {}),
    },
    method === "POST",
  );
const oaId = (r: Record<string, unknown>, prefix: string, field = "id") => {
  const id = String(r[field] ?? "");
  if (!new RegExp(`^${prefix}_[A-Za-z0-9_-]{1,80}$`).test(id))
    throw new NoAnswer("ChatGPT Ads returned no identifier.");
  return id;
};
const OA_REF =
  /^(cmpn_[A-Za-z0-9_-]{1,60})\|(adgrp_[A-Za-z0-9_-]{1,60})\|(ad_[A-Za-z0-9_-]{1,60})$/;

async function openaiExecute(f: Fetch, c: AdCredential, a: AdAction): Promise<string> {
  if (a.type === "ads.create_campaign_draft") {
    const s = specOf("openai_ads", a);
    // The same key on a retry returns the same objects, so a repeated attempt never makes a second campaign.
    const file = oaId(
      await oa(f, c, "POST", "/upload", { image_url: s.imageUrl }),
      "file",
      "file_id",
    );
    const campaign = oaId(
      await oa(
        f,
        c,
        "POST",
        "/campaigns",
        {
          name: s.name,
          status: "paused",
          bidding_type: "clicks",
          budget: { daily_spend_limit_micros: toMicros(s.dailyBudget) },
          targeting: { locations: { countries: [s.country] } },
        },
        `${a.key}-campaign`,
      ),
      "cmpn",
    );
    const group = oaId(
      await oa(
        f,
        c,
        "POST",
        "/ad_groups",
        {
          campaign_id: campaign,
          name: s.name,
          status: "paused",
          ...(s.keywords.length ? { context_hints: s.keywords } : {}),
          bidding_config: {
            billing_event_type: "click",
            strategy: "fixed_bid",
            max_bid_micros: toMicros(s.maxCpc ?? 0),
          },
        },
        `${a.key}-group`,
      ),
      "adgrp",
    );
    const ad = oaId(
      await oa(
        f,
        c,
        "POST",
        "/ads",
        {
          ad_group_id: group,
          name: s.name,
          status: "paused",
          creative: {
            type: "chat_card",
            title: s.headlines[0],
            body: s.descriptions[0],
            target_url: s.landingUrl,
            file_id: file,
          },
        },
        `${a.key}-ad`,
      ),
      "ad",
    );
    return `${campaign}|${group}|${ad}`;
  }
  const parts = OA_REF.exec(needRef(a));
  if (!parts) throw new Refused("This campaign reference is not a ChatGPT Ads campaign.");
  const [, campaign, group, ad] = parts as unknown as [string, string, string, string];
  if (a.type === "ads.launch_campaign") {
    await oa(f, c, "POST", `/ads/${ad}/activate`);
    await oa(f, c, "POST", `/ad_groups/${group}/activate`);
    await oa(f, c, "POST", `/campaigns/${campaign}/activate`);
    return parts[0];
  }
  if (a.type === "ads.pause_campaign") {
    await oa(f, c, "POST", `/campaigns/${campaign}/pause`);
    return parts[0];
  }
  if (a.type === "ads.change_budget") {
    await oa(f, c, "POST", `/campaigns/${campaign}`, {
      budget: { daily_spend_limit_micros: toMicros(budgetOf(a)) },
    });
    return parts[0];
  }
  throw new Refused("ChatGPT Ads does not support this action through Upnova.");
}
async function openaiVerify(f: Fetch, c: AdCredential, ref: string): Promise<Verify> {
  const parts = OA_REF.exec(ref);
  if (!parts) return { status: "failed", found: false, ref: null, evidence: {} };
  const r = await oa(f, c, "GET", `/campaigns/${parts[1]}`);
  return {
    status: "verified",
    found: true,
    ref,
    evidence: { status: r["status"] ?? null, budget: (r["budget"] as object | undefined) ?? null },
  };
}

/** Checks a pasted ChatGPT Ads key with one read; returns the account's name for the connection label. */
export async function probeOpenAiAds(
  f: Fetch,
  key: string,
): Promise<{ label: string; currency: string }> {
  try {
    const r = await oa(f, { secret: key, config: {} }, "GET", "/ad_account");
    return {
      label: String(r["name"] ?? r["id"] ?? "ChatGPT Ads").slice(0, 100),
      currency: String(r["currency_code"] ?? "").slice(0, 3),
    };
  } catch (e) {
    throw new Error(e instanceof Refused ? e.message : "ChatGPT Ads could not be reached.");
  }
}
/** Checks a pasted Meta access token against the chosen ad account and Page with reads only. */
export async function probeMetaAds(
  f: Fetch,
  token: string,
  accountId: string,
  pageId: string,
  version?: string,
): Promise<{ label: string; currency: string; scopes: string[] }> {
  const c: AdCredential = {
    secret: token,
    config: {},
    ...(version ? { metaVersion: version } : {}),
  };
  const base = `https://graph.facebook.com/${version ? `${version}/` : ""}`;
  try {
    const account = await metaGet(f, c, base, `act_${accountId}`, "name,currency,account_status");
    await metaGet(f, c, base, pageId, "id,name");
    const perms = await metaGet(f, c, base, "me/permissions", "permission,status");
    const scopes = ((perms["data"] as { permission?: string; status?: string }[] | undefined) ?? [])
      .filter((p) => p.status === "granted" && p.permission)
      .map((p) => p.permission!);
    return {
      label: String(account["name"] ?? `act_${accountId}`).slice(0, 100),
      currency: String(account["currency"] ?? "").slice(0, 3),
      scopes,
    };
  } catch (e) {
    throw new Error(e instanceof Refused ? e.message : "Meta could not be reached.");
  }
}

export function executeAdAction(
  f: Fetch,
  provider: AdProvider,
  c: AdCredential,
  a: AdAction,
): Promise<ExecOutcome> {
  return outcome(() =>
    provider === "google_ads"
      ? googleExecute(f, c, a)
      : provider === "meta_ads"
        ? metaExecute(f, c, a)
        : openaiExecute(f, c, a),
  );
}
export async function verifyAdAction(
  f: Fetch,
  provider: AdProvider,
  c: AdCredential,
  ref: string | null,
): Promise<Verify> {
  // Without a reference the provider has nothing to look up by; say so instead of guessing.
  if (!ref)
    return {
      status: "unavailable",
      found: false,
      ref: null,
      evidence: { reason: "No provider reference was recorded for this attempt" },
    };
  try {
    return provider === "google_ads"
      ? await googleVerify(f, c, ref)
      : provider === "meta_ads"
        ? await metaVerify(f, c, ref)
        : await openaiVerify(f, c, ref);
  } catch (e) {
    return {
      status: "unavailable",
      found: false,
      ref: null,
      evidence: { reason: e instanceof Error ? e.message.slice(0, 200) : "Lookup failed" },
    };
  }
}
