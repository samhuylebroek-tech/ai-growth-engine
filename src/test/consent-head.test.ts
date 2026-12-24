import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { CONSENT_DEFAULTS } from "@/lib/consent-defaults";
import {
  CONSENT_COUNTRIES,
  CONSENT_HEAD_REGIONS,
  CONSENT_MAX_AGE_MS,
  decodeConsentAnswer,
} from "@/lib/consent-rules";

function runHead(raw: string | null, gpc = false) {
  const layer: unknown[][] = [];
  const target = { dataLayer: { push: (args: IArguments) => layer.push(Array.from(args)) } };
  new Function("window", "navigator", "localStorage", "Date", CONSENT_DEFAULTS)(
    target,
    { globalPrivacyControl: gpc },
    { getItem: (key: string) => (key === "cookie_consent_analytics" ? raw : null) },
    Date,
  );
  return layer.filter((event) => event[1] === "update").map((event) => event[2]);
}

describe("head and runtime consent share answer decoding", () => {
  beforeEach(() => vi.spyOn(Date, "now").mockReturnValue(1_800_000_000_000));
  afterEach(() => vi.restoreAllMocks());

  it("restores a valid grant on first load", () => {
    const raw = JSON.stringify({ choice: "granted", at: Date.now() });
    expect(runHead(raw)).toEqual([{ analytics_storage: "granted" }]);
    expect(decodeConsentAnswer(raw, Date.now(), CONSENT_MAX_AGE_MS)).toEqual({
      choice: "granted",
      stale: false,
    });
  });
  it("never turns an expired refusal into a grant", () => {
    const raw = JSON.stringify({
      choice: "denied",
      at: Date.now() - CONSENT_MAX_AGE_MS.denied - 1,
    });
    expect(runHead(raw)).toEqual([{ analytics_storage: "denied" }]);
    expect(decodeConsentAnswer(raw, Date.now(), CONSENT_MAX_AGE_MS)).toEqual({
      choice: "denied",
      stale: true,
    });
  });
  it("does not restore expired acceptance", () => {
    const raw = JSON.stringify({ choice: "granted", at: Date.now() - CONSENT_MAX_AGE_MS.granted });
    expect(runHead(raw)).toEqual([]);
    expect(decodeConsentAnswer(raw, Date.now(), CONSENT_MAX_AGE_MS)?.stale).toBe(true);
  });
  it.each([
    null,
    "broken",
    '{"choice":"granted"}',
    JSON.stringify({ choice: "granted", at: Date.now() + 1_000_000_000_000 }),
  ])("does not trust an invalid stored answer: %s", (raw) => {
    expect(runHead(raw)).toEqual([]);
    expect(decodeConsentAnswer(raw, Date.now(), CONSENT_MAX_AGE_MS)).toBeNull();
  });
  it.each([null, JSON.stringify({ choice: "granted", at: 1_800_000_000_000 })])(
    "GPC denies every purpose with or without a saved answer",
    (raw) => {
      expect(runHead(raw, true)).toEqual([
        { analytics_storage: "denied" },
        { ad_storage: "denied", ad_user_data: "denied", ad_personalization: "denied" },
      ]);
    },
  );
  it("makes the intentional Canada country/Quebec Consent Mode mapping explicit", () => {
    expect(CONSENT_COUNTRIES).toContain("CA");
    expect(CONSENT_HEAD_REGIONS).toContain("CA-QC");
    expect(CONSENT_HEAD_REGIONS).not.toContain("CA");
  });
});
