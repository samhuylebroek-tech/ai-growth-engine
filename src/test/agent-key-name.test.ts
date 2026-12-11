import { describe, expect, it } from "vitest";
import { agentKeyName } from "@/lib/i18n/registry-text";

const t = (k: string) => (k === "ge.agent.organization_growth_officer" ? "Organisatie-Nova" : k);

describe("agentKeyName", () => {
  it("names the organization assistant, which is not in the agent registry", () => {
    expect(agentKeyName(t, "organization_growth_officer", [])).toBe("Organisatie-Nova");
  });
  it("falls back to readable words for unknown keys", () => {
    expect(agentKeyName(t, "some_new_agent", [])).toBe("some new agent");
  });
});
