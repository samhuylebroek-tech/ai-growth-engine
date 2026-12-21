import { describe, expect, it } from "vitest";
import { auditActionText } from "@/lib/i18n/audit-actions";

describe("change history names", () => {
  it("shows a known action in the chosen language", () => {
    expect(auditActionText("business_profile.confirmed", "nl")).toBe("Bedrijfskennis bevestigd");
    expect(auditActionText("member.invited", "fr")).toBe("Membre invité");
    expect(auditActionText("analysis.single.completed", "en")).toBe("Analysis completed");
  });
  it("never shows a raw key for an unknown action", () => {
    expect(auditActionText("some_new.thing_done", "nl")).toBe("Some new thing done");
  });
});
