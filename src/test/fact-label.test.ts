import { describe, expect, it } from "vitest";
import { factKeyLabel, factKeyMessage } from "@/lib/fact-label";
import { translate } from "@/lib/i18n/messages";

describe("fact names on screen", () => {
  it("shows standard business fields in the chosen language", () => {
    expect(factKeyLabel("Industry", (k) => translate("nl", k))).toBe("Sector");
    expect(factKeyMessage("products & services")).toBe("account.field.offerings");
    expect(factKeyMessage("Customer type")).toBe("ob.q.customer_type.label");
  });
  it("keeps a customer's own fact name as written", () => {
    expect(factKeyLabel("loyalty cards", (k) => translate("nl", k))).toBe("loyalty cards");
  });
});
