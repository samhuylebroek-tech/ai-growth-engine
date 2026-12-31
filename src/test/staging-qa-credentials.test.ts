import { describe, it, expect } from "vitest";
import { verifyMarkedQaCredentials } from "../../scripts/staging/qa-credentials";
describe("normal QA credential preflight", () => {
  it("accepts only an identity returned as explicitly marked", () => {
    expect(
      verifyMarkedQaCredentials(
        { QA_HORECA_EMAIL: "qa-owner@staging.example.com", QA_HORECA_PASSWORD: "test-only" },
        ["qa-owner@staging.example.com"],
      ),
    ).toBe(1);
  });
  it("rejects an unmarked identity even on the QA email domain", () => {
    expect(() =>
      verifyMarkedQaCredentials(
        { QA_HORECA_EMAIL: "unmarked@staging.example.com", QA_HORECA_PASSWORD: "test-only" },
        ["qa-owner@staging.example.com"],
      ),
    ).toThrow(/not an existing explicitly marked/);
  });
  it("rejects missing or incomplete credentials without exposing values", () => {
    expect(() => verifyMarkedQaCredentials({}, [])).toThrow(/missing/);
    expect(() =>
      verifyMarkedQaCredentials({ QA_HORECA_EMAIL: "qa-owner@staging.example.com" }, [
        "qa-owner@staging.example.com",
      ]),
    ).toThrow(/incomplete/);
  });
});
