import { describe, expect, it } from "vitest";
import { errorLocale, renderErrorPage } from "@/lib/error-page";

describe("last-resort error page", () => {
  it("follows the app's language cookie before the browser language", () => {
    const h = new Headers({ cookie: "a=1; ago_lang=nl", "accept-language": "fr-BE,fr;q=0.9" });
    expect(errorLocale(h)).toBe("nl");
    expect(renderErrorPage(h)).toContain('<html lang="nl">');
  });
  it("uses the first supported browser language, else English", () => {
    expect(errorLocale(new Headers({ "accept-language": "de-DE,fr;q=0.8" }))).toBe("fr");
    expect(errorLocale(new Headers({ "accept-language": "de" }))).toBe("en");
    expect(errorLocale(undefined)).toBe("en");
  });
  it("contains no script, so the strict content policy cannot break it", () => {
    for (const l of ["en", "nl", "fr"]) {
      const html = renderErrorPage(new Headers({ cookie: `ago_lang=${l}` }));
      expect(html).not.toMatch(/<script|onclick=/);
    }
  });
});
