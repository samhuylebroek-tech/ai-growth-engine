import { describe, expect, it } from "vitest";
import { CUSTOMER_RETENTION_DAYS, LEGAL_PROVIDER } from "@/lib/legal";
import { translate } from "@/lib/i18n/messages";
import { CONSENT_DEFAULTS } from "@/lib/consent-defaults";
import { CONSENT_MAX_AGE_MS, CONSENT_COUNTRIES } from "@/lib/consent-rules";

describe("owner-confirmed legal and privacy rules", () => {
  it("uses Upnova and exactly 90 days in every language", () => {
    expect(LEGAL_PROVIDER).toBe("Upnova");
    expect(CUSTOMER_RETENTION_DAYS).toBe(90);
    for (const locale of ["en", "nl", "fr"] as const) {
      expect(translate(locale, "legal.provider")).toBe("Upnova");
      expect(translate(locale, "legal.p.retention.d")).toContain("90");
      expect(translate(locale, "legal.p.analytics.d")).toContain("Lovable");
      expect(translate(locale, "legal.p.hosting.d")).toContain("7");
    }
  });

  it("denies analytics by default in consent regions and remembers accept longer than reject", () => {
    expect(CONSENT_DEFAULTS).toContain('regional[signal] = "denied"');
    expect(CONSENT_COUNTRIES).toContain("CA");
    expect(CONSENT_MAX_AGE_MS.granted).toBe(365 * 86400000);
    expect(CONSENT_MAX_AGE_MS.denied).toBe(183 * 86400000);
  });
});
