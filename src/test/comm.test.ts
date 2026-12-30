import { describe, expect, it } from "vitest";
import { deliverable, messageParagraphs, messageProblem } from "@/lib/comm";
import { TEMPLATES } from "@/lib/email-templates/registry";
import { BRAND } from "@/lib/brand";

describe("messages from the control center", () => {
  const ok = { subject: "Nieuw in Upnova", body: "Dit is een bericht.", audience: "all" };
  it("accepts a complete message and names the first thing that is missing", () => {
    expect(messageProblem(ok)).toBeNull();
    expect(messageProblem({ ...ok, subject: " a " })).toBe("subject");
    expect(messageProblem({ ...ok, body: "kort" })).toBe("body");
    expect(messageProblem({ ...ok, body: "x".repeat(5001) })).toBe("body");
    expect(messageProblem({ ...ok, audience: "everyone" })).toBe("audience");
  });
  it("needs a chosen customer when the message is for one customer", () => {
    expect(messageProblem({ ...ok, audience: "one" })).toBe("organization");
    expect(messageProblem({ ...ok, audience: "one", orgId: "o1" })).toBeNull();
  });
  it("splits the text into paragraphs on blank lines only", () => {
    expect(messageParagraphs("Dag,\r\n\r\nRegel een\nregel twee\n\n\n  Groeten  ")).toEqual([
      "Dag,",
      "Regel een\nregel twee",
      "Groeten",
    ]);
  });
  it("never mails reserved test addresses", () => {
    expect(deliverable("jan@bakkerij.be")).toBe(true);
    expect(deliverable("agent-test+1@example.com")).toBe(false);
    expect(deliverable("x@test.local")).toBe(false);
    expect(deliverable("")).toBe(false);
  });
  it("sends the new-customer notice only to the administrator's own address", () => {
    expect(TEMPLATES["owner-new-customer"]?.to).toBe(BRAND.email.support);
    expect(BRAND.email.support).toBe("info@upnova.be");
    expect(TEMPLATES["welcome"]?.to).toBeUndefined();
    expect(TEMPLATES["platform-message"]?.to).toBeUndefined();
  });
});
