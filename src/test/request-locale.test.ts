import { describe, expect, it } from "vitest";
import { LOCALE_COOKIE } from "@/lib/i18n";

describe("language cookie shared with AI output", () => {
  it("keeps the name request-locale.server.ts reads", () => {
    expect(LOCALE_COOKIE).toBe("ago_lang");
  });
});
