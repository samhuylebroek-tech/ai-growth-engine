import { describe, expect, it } from "vitest";
import { LOCALES, MESSAGES, resolveLocale, translate } from "@/lib/i18n/messages";
import { NAVIGATION, navigationGroupKey, navigationPageKey } from "@/lib/navigation";
import { AREAS } from "@/lib/i18n/areas";

describe("interface languages", () => {
  it("defines every English key in Dutch and French, none left empty", () => {
    const keys = Object.keys(MESSAGES.en).sort();
    for (const l of LOCALES) {
      expect(Object.keys(MESSAGES[l]).sort()).toEqual(keys);
      expect(Object.values(MESSAGES[l]).every((v) => v.trim().length > 0)).toBe(true);
    }
  });
  it("keeps each screen area's keys under its own prefix, so areas never overwrite each other", () => {
    for (const a of AREAS)
      for (const l of LOCALES)
        for (const k of Object.keys(a[l])) expect(k.startsWith(`${a.prefix}.`)).toBe(true);
  });
  it("registers every area in the central dictionaries, so no implemented page loses its translations", () => {
    for (const area of AREAS)
      for (const locale of LOCALES)
        for (const key of Object.keys(area[locale]))
          expect(Object.hasOwn(MESSAGES[locale], key)).toBe(true);
  });
  it("translates every navigation destination and group", () => {
    for (const g of NAVIGATION) {
      expect(MESSAGES.nl).toHaveProperty(navigationGroupKey(g.group));
      for (const it of g.items) expect(MESSAGES.nl).toHaveProperty(navigationPageKey(it.to));
    }
  });
  it("uses a stored choice, then the browser language, else English", () => {
    expect(resolveLocale("fr", "nl-BE,nl;q=0.9")).toBe("fr");
    expect(resolveLocale(undefined, "nl-BE,nl;q=0.9,en;q=0.8")).toBe("nl");
    expect(resolveLocale("de", "de-DE")).toBe("en");
  });
  it("fills placeholders and falls back to the key text", () => {
    expect(translate("nl", "home.attentionCount", { n: 3 })).toBe("3 punten om op te volgen");
    expect(translate("fr", "status.expired")).toBe("Accès expiré");
  });
});
