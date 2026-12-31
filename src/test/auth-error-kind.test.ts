import { describe, expect, it } from "vitest";
import { authErrorKind } from "@/lib/auth";

describe("sign-in failure wording", () => {
  it("maps known provider codes to a translated kind", () => {
    expect(authErrorKind({ code: "invalid_credentials" })).toBe("credentials");
    expect(authErrorKind({ code: "weak_password" })).toBe("weakPassword");
    expect(authErrorKind({ name: "AuthWeakPasswordError" })).toBe("weakPassword");
    expect(authErrorKind({ code: "email_not_confirmed" })).toBe("unconfirmed");
    expect(authErrorKind({ code: "over_email_send_rate_limit" })).toBe("tooMany");
    expect(authErrorKind({ status: 429 })).toBe("tooMany");
  });

  it("never passes unknown provider wording through", () => {
    expect(authErrorKind(new Error("User already registered"))).toBe("general");
    expect(authErrorKind({ code: "user_already_exists" })).toBe("general");
    expect(authErrorKind(null)).toBe("general");
  });
});
