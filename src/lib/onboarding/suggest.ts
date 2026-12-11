// Deterministic answer suggestions for the guided onboarding (pure, no AI, no credits).
// Reads what is already known (profile + business facts, e.g. from the website check) and proposes an answer the
// person only has to confirm, so a physical practice, a restaurant and a digital app get different defaults instead of
// the same blank questions. A suggestion is never saved by itself: it only fills the draft after an explicit click.

export type MarketReach = "local" | "regional" | "national";
export type CustomerTypeGuess = "b2b" | "b2c" | "both";
export type KnownText = {
  profile?: {
    industry?: string | null;
    business_model?: string | null;
    description?: string | null;
    markets?: unknown;
    audiences?: unknown;
  } | null;
  facts?: readonly { key: string; value: string }[];
};
export type Suggestion<T> = { value: T; signals: string[] };

const LOCAL = [
  "praktijk",
  "practice",
  "cabinet",
  "osteopa",
  "kinesi",
  "physio",
  "kiné",
  "tandarts",
  "dentist",
  "dentiste",
  "huisarts",
  "restaurant",
  "brasserie",
  "bistro",
  "café",
  "bakker",
  "bakery",
  "boulangerie",
  "kapper",
  "salon",
  "coiffeur",
  "hairdresser",
  "winkel",
  "boutique",
  "garage",
  "fitness",
  "studio",
  "bed and breakfast",
  "b&b",
  "afhalen",
  "takeaway",
  "à emporter",
  "reserveer",
  "book a table",
  "réserver",
];
const DIGITAL = [
  "app",
  "saas",
  "software",
  "platform",
  "plateforme",
  "online",
  "en ligne",
  "webshop",
  "e-commerce",
  "ecommerce",
  "abonnement",
  "subscription",
  "download",
  "télécharger",
];
const REGIONAL = [
  "vlaanderen",
  "flanders",
  "flandre",
  "wallonie",
  "wallonia",
  "brussel",
  "brussels",
  "bruxelles",
  "provincie",
  "province",
  "regio",
  "region",
  "région",
];
const NATIONAL = [
  "belgië",
  "belgium",
  "belgique",
  "nationaal",
  "national",
  "nederland",
  "netherlands",
  "france",
  "europe",
  "europa",
  "international",
];
const B2B = [
  "b2b",
  "bedrijven",
  "businesses",
  "companies",
  "entreprises",
  "kmo",
  "sme",
  "pme",
  "zakelijk",
  "professionals",
  "organisaties",
  "organisations",
];
const B2C = [
  "b2c",
  "patiënt",
  "patient",
  "gasten",
  "guests",
  "clients particuliers",
  "particulieren",
  "consumers",
  "consommateurs",
  "families",
  "familles",
  "gezinnen",
  "klanten thuis",
  "individuals",
];

function corpus(k: KnownText): string {
  const p = k.profile ?? {};
  const list = (v: unknown) =>
    Array.isArray(v) ? v.filter((x) => typeof x === "string").join(" ") : "";
  return [
    p.industry,
    p.business_model,
    p.description,
    list(p.markets),
    list(p.audiences),
    ...(k.facts ?? []).map((f) => f.value),
  ]
    .filter((x): x is string => typeof x === "string")
    .join(" \n ")
    .toLowerCase();
}

/** Whole-word-ish match so "app" does not hit "apparatuur" and "salon" still matches "kapsalon". */
function hits(text: string, words: readonly string[]): string[] {
  return words.filter((w) => {
    const esc = w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    return w.length <= 4
      ? new RegExp(`(^|[^\\p{L}])${esc}([^\\p{L}]|$)`, "u").test(text)
      : text.includes(w);
  });
}

/**
 * Likely market reach. Explicit regional/national wording wins over the kind of business; a physical place
 * (practice, restaurant) without such wording is local; a digital product without it is at least regional.
 */
export function inferMarketReach(k: KnownText): Suggestion<MarketReach> | null {
  const text = corpus(k);
  if (!text.trim()) return null;
  const national = hits(text, NATIONAL);
  const regional = hits(text, REGIONAL);
  const local = hits(text, LOCAL);
  const digital = hits(text, DIGITAL);
  if (national.length) return { value: "national", signals: national };
  if (digital.length && regional.length)
    return { value: "regional", signals: [...digital, ...regional] };
  if (local.length && !digital.length) return { value: "local", signals: local };
  if (regional.length) return { value: "regional", signals: regional };
  if (digital.length) return { value: "national", signals: digital };
  return null;
}

export function inferCustomerType(k: KnownText): Suggestion<CustomerTypeGuess> | null {
  const text = corpus(k);
  const b2b = hits(text, B2B);
  const b2c = hits(text, B2C);
  if (b2b.length && b2c.length) return { value: "both", signals: [...b2b, ...b2c] };
  if (b2b.length) return { value: "b2b", signals: b2b };
  if (b2c.length) return { value: "b2c", signals: b2c };
  const reach = inferMarketReach(k);
  return reach?.value === "local" ? { value: "b2c", signals: reach.signals } : null;
}

export type SalesCycleGuess = "same_day" | "days" | "weeks";
export type RepeatGuess = "often" | "subscription";
const SUBSCRIPTION = ["abonnement", "subscription", "maandelijks", "monthly", "mensuel", "saas"];
const OFTEN = [
  "restaurant",
  "brasserie",
  "bistro",
  "café",
  "bakker",
  "bakery",
  "boulangerie",
  "kapper",
  "coiffeur",
  "hairdresser",
  "fitness",
];

/** Typical sales cycle: walk-in/booking businesses decide the same day; B2B decides in weeks; local services in days. */
export function inferSalesCycle(k: KnownText): Suggestion<SalesCycleGuess> | null {
  const text = corpus(k);
  if (!text.trim()) return null;
  const b2b = hits(text, B2B);
  if (b2b.length) return { value: "weeks", signals: b2b };
  const often = hits(text, OFTEN);
  if (often.length) return { value: "same_day", signals: often };
  const local = hits(text, LOCAL);
  if (local.length) return { value: "days", signals: local };
  return null;
}

/** Repeat purchases: explicit subscription wording, or businesses customers typically return to. */
export function inferRepeat(k: KnownText): Suggestion<RepeatGuess> | null {
  const text = corpus(k);
  const sub = hits(text, SUBSCRIPTION);
  if (sub.length) return { value: "subscription", signals: sub };
  const often = hits(text, OFTEN);
  return often.length ? { value: "often", signals: often } : null;
}
