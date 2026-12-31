// AI credit economy. Every AI action has one fixed, predictable price in credits (owner's commercial strategy);
// the real token use and estimated provider cost are still recorded per call for the margin figures.
export const CREDIT_WEIGHTS = {
  /** A question to Nova. */
  novaQuestion: 2,
  /** A Nova question that also searches the public web. */
  novaResearch: 3,
  /** A short explanation of one situation or record. */
  explain: 2,
  /** Reading a document, a website or a first business profile. */
  extractFacts: 3,
  /** Reviewing a text or a specialist result. */
  review: 3,
  /** A campaign concept, content job, experiment designs, a prepared task or a re-plan analysis. */
  contentJob: 5,
  /** A long content job. */
  contentJobLong: 10,
  /** One specialist analysis (audience, market, SEO or content) or an opportunity scan. */
  specialistAnalysis: 10,
  /** One of the three steps of a deep analysis (two specialists and Nova's synthesis): 15 in total. */
  coordinationStep: 5,
  /** A full growth strategy, for one business or for the whole organization. */
  growthStrategy: 20,
} as const;
export type CreditAction = keyof typeof CREDIT_WEIGHTS;

/** Share of a credit's selling price that is left after the estimated AI cost of one action. */
export function actionMargin(
  weight: number,
  costEur: number,
  creditValueEur: number,
): number | null {
  const revenue = weight * creditValueEur;
  if (!(revenue > 0) || !(costEur >= 0)) return null;
  return (revenue - costEur) / revenue;
}

/** Lowest whole weight that keeps at least `minMargin` (0–1) for an action with this estimated cost. */
export function lowestWeightForMargin(
  costEur: number,
  creditValueEur: number,
  minMargin: number,
): number {
  if (!(creditValueEur > 0) || !(minMargin < 1)) return Number.POSITIVE_INFINITY;
  return Math.max(1, Math.ceil(Math.max(0, costEur) / (creditValueEur * (1 - minMargin))));
}

export const CREDIT_RULES = {
  minPerCall: 1,
  /** credits per 1,000 total tokens (input + output); kept as a size measure for reports, no longer the price */
  per1kTokens: 1,
  maxPerCall: 50,
};

/** Size of one call in thousands of tokens. Reporting only: the price of an action is its CREDIT_WEIGHTS entry. */
export function creditsForTokens(inputTokens: number, outputTokens: number): number {
  const total = Math.max(0, inputTokens) + Math.max(0, outputTokens);
  const c = Math.ceil(total / 1000) * CREDIT_RULES.per1kTokens;
  return Math.min(CREDIT_RULES.maxPerCall, Math.max(CREDIT_RULES.minPerCall, c));
}

/** Estimated provider cost in EUR. Rates are list rates used for margin reporting only. */
export const MODEL_RATES_EUR_PER_TOKEN: Record<string, { input: number; output: number }> = {
  "openai/gpt-6-astra": { input: 0.000005, output: 0.00003 },
};

/** Share of the normal input price the provider charges for input it has seen before (prompt caching). */
export const CACHED_INPUT_PRICE_SHARE = 0.1;

export function estimateCostEur(
  model: string,
  inputTokens: number,
  outputTokens: number,
  cachedInputTokens = 0,
): number {
  const r = MODEL_RATES_EUR_PER_TOKEN[model] ?? { input: 0.00001, output: 0.00004 };
  const cached = Math.min(Math.max(0, cachedInputTokens), Math.max(0, inputTokens));
  return +(
    (inputTokens - cached) * r.input +
    cached * r.input * CACHED_INPUT_PRICE_SHARE +
    outputTokens * r.output
  ).toFixed(6);
}

/** Entitlement check: null limit = unlimited, undefined = feature not in plan. */
export function withinLimit(limit: number | null | undefined, used: number): boolean {
  if (limit === undefined) return false;
  if (limit === null) return true;
  return used < limit;
}
