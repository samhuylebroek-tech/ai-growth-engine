import { describe, expect, it } from "vitest";
import {
  RECOVERY_COPY,
  SIGNUP_COPY,
  mailLocaleFromUrl,
  withMailLocale,
} from "@/lib/email-templates/auth-copy";

describe("language of the sign-in emails", () => {
  it("reads the language back from the encoded return address in a confirmation link", () => {
    const back = withMailLocale("https://upnova.be/app?x=1", "fr");
    expect(back).toBe("https://upnova.be/app?x=1&lang=fr");
    const link = `https://auth.example/verify?token=t&type=signup&redirect_to=${encodeURIComponent(back)}`;
    expect(mailLocaleFromUrl(link)).toBe("fr");
    expect(mailLocaleFromUrl(withMailLocale("https://upnova.be/reset-password", "en"))).toBe("en");
  });
  it("falls back to Dutch for a missing, unknown or malformed language", () => {
    expect(mailLocaleFromUrl("https://auth.example/verify?token=t")).toBe("nl");
    expect(mailLocaleFromUrl("https://auth.example/verify?lang=de")).toBe("nl");
    expect(mailLocaleFromUrl("%E0%A4%A")).toBe("nl");
    expect(mailLocaleFromUrl(null)).toBe("nl");
    expect(withMailLocale("https://upnova.be/app", "de")).toBe("https://upnova.be/app");
  });
  it("replaces an earlier language instead of adding a second one", () => {
    expect(withMailLocale("https://upnova.be/app?lang=nl&x=1", "en")).toBe(
      "https://upnova.be/app?x=1&lang=en",
    );
  });
  it("has a subject and a button in each language", () => {
    for (const l of ["nl", "fr", "en"] as const) {
      expect(SIGNUP_COPY[l].subject.length).toBeGreaterThan(5);
      expect(RECOVERY_COPY[l].cta.length).toBeGreaterThan(5);
    }
    expect(new Set(["nl", "fr", "en"].map((l) => SIGNUP_COPY[l as "nl"].subject)).size).toBe(3);
  });
});
