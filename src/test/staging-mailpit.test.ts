import { describe, it, expect } from "vitest";
import { mailpitConfig } from "../../scripts/staging/mailpit-config";
describe("staging mail capture boundaries", () => {
  it("binds SMTP and inbox only to loopback", () => {
    const c = mailpitConfig(["qa-admin@staging.example.com"], {});
    expect(c.args[c.args.indexOf("--listen") + 1]).toBe("127.0.0.1:8025");
    expect(c.args[c.args.indexOf("--smtp") + 1]).toBe("127.0.0.1:1025");
  });
  it("refuses empty or non-QA recipient lists", () => {
    expect(() => mailpitConfig([], {})).toThrow();
    expect(() => mailpitConfig(["customer@example.com"], {})).toThrow();
  });
  it("allows exact supplied QA emails, not their domain or regex lookalikes", () => {
    const c = mailpitConfig(["qa-admin@staging.example.com"], {});
    const raw = c.args[c.args.indexOf("--smtp-allowed-recipients") + 1]!;
    const re = new RegExp(raw.replace("(?i)", ""), "i");
    expect(re.test("qa-admin@staging.example.com")).toBe(true);
    expect(re.test("QA-ADMIN@STAGING.EXAMPLE.COM")).toBe(true);
    expect(re.test("qa-other@staging.example.com")).toBe(false);
    expect(re.test("qa-admin@stagingXexampleXcom")).toBe(false);
    expect(re.test("prefixqa-admin@staging.example.com")).toBe(false);
  });
  it("drops relay, forwarding, webhook and production credentials from child environment", () => {
    const c = mailpitConfig(["qa-admin@staging.example.com"], {
      PATH: "/bin",
      MP_SMTP_RELAY_ALL: "true",
      MP_SMTP_FORWARD_CONFIG: "/tmp/forward",
      MP_WEBHOOK_URL: "https://example.com",
      SUPABASE_SERVICE_ROLE_KEY: "private",
      SMTP_PASSWORD: "private",
    });
    expect(c.env).toEqual({ PATH: "/bin" });
    expect(c.args).not.toContain("--smtp-relay-all");
    expect(c.args).not.toContain("--smtp-forward-config");
  });
});
