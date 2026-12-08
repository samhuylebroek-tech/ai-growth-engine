import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

async function loadConsent() {
  vi.resetModules();
  return import("@/lib/consent");
}

describe("cookie consent storage and signals", () => {
  beforeEach(() => {
    localStorage.clear();
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({ ok: true, text: async () => `h=${location.hostname}\nloc=BE` }),
    );
    Object.defineProperty(navigator, "globalPrivacyControl", { configurable: true, value: false });
    (window as unknown as { gtag?: unknown }).gtag = vi.fn();
  });
  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });

  it("persists reject and sends denied only for analytics", async () => {
    const consent = await loadConsent();
    consent.saveChoices({ analytics: "denied" });
    expect(consent.readChoice("analytics")).toBe("denied");
    expect(JSON.parse(localStorage.getItem("cookie_consent_analytics")!).choice).toBe("denied");
    expect((window as unknown as { gtag: ReturnType<typeof vi.fn> }).gtag).toHaveBeenCalledWith(
      "consent",
      "update",
      { analytics_storage: "denied" },
    );
  });

  it("Global Privacy Control overrides a stored acceptance", async () => {
    const consent = await loadConsent();
    consent.saveChoices({ analytics: "granted" });
    Object.defineProperty(navigator, "globalPrivacyControl", { configurable: true, value: true });
    expect(consent.readChoice("analytics")).toBe("denied");
    expect(await consent.canTrack("analytics")).toBe(false);
    expect(await consent.needsAnswer(["analytics"])).toBe(false);
  });

  it("asks again after 183 days following rejection without turning tracking on", async () => {
    const consent = await loadConsent();
    const now = Date.now();
    vi.spyOn(Date, "now").mockReturnValue(now);
    consent.saveChoices({ analytics: "denied" });
    vi.spyOn(Date, "now").mockReturnValue(now + 184 * 86_400_000);
    expect(consent.readChoice("analytics")).toBe("denied");
    expect(await consent.needsAnswer(["analytics"])).toBe(true);
  });

  it("does not require an answer outside consent regions", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({ ok: true, text: async () => `h=${location.hostname}\nloc=US` }),
    );
    const consent = await loadConsent();
    expect(await consent.needsAnswer(["analytics"])).toBe(false);
    expect(await consent.canTrack("analytics")).toBe(true);
  });
});
