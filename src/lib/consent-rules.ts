export type Purpose = "analytics" | "advertising";
export type Choice = "granted" | "denied";

export const CONSENT_SIGNALS = {
  analytics: ["analytics_storage"],
  advertising: ["ad_storage", "ad_user_data", "ad_personalization"],
} satisfies Record<Purpose, string[]>;

export const CONSENT_MAX_AGE_MS: Record<Choice, number> = {
  denied: 183 * 86_400_000,
  granted: 365 * 86_400_000,
};

// The trace identifies countries, so the banner asks in all of Canada.
export const CONSENT_COUNTRIES =
  "AT,BE,BG,HR,CY,CZ,DK,EE,FI,FR,DE,GR,HU,IE,IT,LV,LT,LU,MT,NL,PL,PT,RO,SK,SI,ES,SE,IS,LI,NO,GB,CH,RE,GP,MQ,GF,YT,MF,AX,CA".split(
    ",",
  );

// Consent Mode has finer region codes: keep its Quebec-only default denial.
// Outside Quebec a Consent-Mode-only tag may run before a choice, while
// tools gated by canTrack still wait throughout Canada.
export const CONSENT_HEAD_REGIONS = CONSENT_COUNTRIES.map((country) =>
  country === "CA" ? "CA-QC" : country,
);

/** Self-contained so the head script can use exactly the same decoder. */
export function decodeConsentAnswer(
  raw: string | null,
  now: number,
  maxAges: Record<Choice, number>,
): { choice: Choice; stale: boolean } | null {
  try {
    const saved = JSON.parse(raw ?? "null");
    if (
      !saved ||
      (saved.choice !== "granted" && saved.choice !== "denied") ||
      typeof saved.at !== "number" ||
      !Number.isFinite(saved.at) ||
      saved.at > now
    )
      return null;
    const choice = saved.choice as Choice;
    return { choice, stale: now - saved.at >= maxAges[choice] };
  } catch {
    return null;
  }
}
