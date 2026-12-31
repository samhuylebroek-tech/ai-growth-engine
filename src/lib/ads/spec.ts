// What a real advertising action needs before it may go to Google Ads, Meta (Facebook and Instagram) or ChatGPT Ads.
// Pure: the server checks an action against these rules before it starts, so an incomplete action costs no attempt
// and nothing half-made reaches the customer's advertising account.
export const AD_PROVIDERS = ["google_ads", "meta_ads", "openai_ads"] as const;
export type AdProvider = (typeof AD_PROVIDERS)[number];
export const isAdProvider = (k: string): k is AdProvider =>
  (AD_PROVIDERS as readonly string[]).includes(k);

export type AdSpec = {
  name: string;
  dailyBudget: number;
  landingUrl: string;
  country: string;
  headlines: string[];
  descriptions: string[];
  keywords: string[];
  message: string;
  imageUrl: string | null;
  advertiser: string | null;
  maxCpc: number | null;
};
export type AdProblem =
  | "name"
  | "daily_budget"
  | "landing_url"
  | "location"
  | "not_restricted"
  | "headlines"
  | "headline_length"
  | "descriptions"
  | "description_length"
  | "keywords"
  | "message"
  | "image_url"
  | "advertiser"
  | "max_cpc";

const LIMITS: Record<AdProvider, { headline: number; description: number }> = {
  google_ads: { headline: 30, description: 90 },
  meta_ads: { headline: 40, description: 125 },
  openai_ads: { headline: 50, description: 100 },
};
const lines = (v: unknown) =>
  String(v ?? "")
    .split(/\r?\n/)
    .map((s) => s.trim())
    .filter(Boolean);
const https = (v: unknown) => {
  try {
    const u = new URL(String(v ?? "").trim());
    return u.protocol === "https:" && !u.username && !u.password ? u.toString() : null;
  } catch {
    return null;
  }
};
const amount = (v: unknown) =>
  /^\d{1,6}(\.\d{1,2})?$/.test(String(v ?? "").trim()) ? Number(String(v).trim()) : NaN;

/** Checks the details of a "create paused campaign" action for one provider; lists every problem at once. */
export function parseAdSpec(
  provider: AdProvider,
  payload: Record<string, unknown>,
): { ok: true; spec: AdSpec } | { ok: false; problems: AdProblem[] } {
  const problems: AdProblem[] = [];
  const name = String(payload["name"] ?? "").trim();
  if (name.length < 3 || name.length > 120) problems.push("name");
  const dailyBudget = amount(payload["daily_budget"]);
  if (!(dailyBudget > 0)) problems.push("daily_budget");
  const landingUrl = https(payload["landing_url"]);
  if (!landingUrl) problems.push("landing_url");
  const country = String(payload["location"] ?? "")
    .trim()
    .toUpperCase();
  if (!/^[A-Z]{2}$/.test(country)) problems.push("location");
  // The advertiser's own declaration; without it no campaign is made (political and special-category rules).
  if (String(payload["not_restricted"] ?? "") !== "yes") problems.push("not_restricted");
  const limit = LIMITS[provider];
  const headlines = lines(payload["headlines"]);
  const descriptions = lines(payload["descriptions"]);
  const keywords = lines(payload["keywords"]).slice(0, 20);
  const message = String(payload["message"] ?? "").trim();
  if (headlines.length < (provider === "google_ads" ? 3 : 1) || headlines.length > 15)
    problems.push("headlines");
  else if (headlines.some((h) => h.length > limit.headline || h.length < 3))
    problems.push("headline_length");
  if (provider === "google_ads") {
    if (descriptions.length < 2 || descriptions.length > 4) problems.push("descriptions");
    else if (descriptions.some((d) => d.length > limit.description))
      problems.push("description_length");
    if (keywords.length < 1 || keywords.some((k) => k.length > 80)) problems.push("keywords");
  } else if (provider === "openai_ads") {
    if (descriptions.length < 1) problems.push("descriptions");
    else if (descriptions[0]!.length > limit.description) problems.push("description_length");
  } else if (message.length < 3 || message.length > 500) problems.push("message");
  const imageUrl = https(payload["image_url"]);
  if (provider !== "google_ads" && !imageUrl) problems.push("image_url");
  const advertiser = String(payload["advertiser"] ?? "").trim() || null;
  if (provider === "meta_ads" && (!advertiser || advertiser.length > 100))
    problems.push("advertiser");
  const cpcText = String(payload["max_cpc"] ?? "").trim();
  const maxCpc = cpcText ? amount(cpcText) : null;
  if (provider === "openai_ads" && !(maxCpc !== null && maxCpc > 0)) problems.push("max_cpc");
  if (problems.length || !landingUrl) return { ok: false, problems };
  return {
    ok: true,
    spec: {
      name,
      dailyBudget,
      landingUrl,
      country,
      headlines,
      descriptions,
      keywords,
      message,
      imageUrl,
      advertiser,
      maxCpc,
    },
  };
}

/** Whole currency units to the provider's smallest unit, without floating-point drift. */
export const toMicros = (v: number) => Math.round(v * 100) * 10_000;
export const toMinorUnits = (v: number) => Math.round(v * 100);

/** A daily budget for a budget change: positive, at most two decimals. */
export function parseDailyBudget(payload: Record<string, unknown>): number | null {
  const v = amount(payload["daily_budget"]);
  return v > 0 ? v : null;
}
