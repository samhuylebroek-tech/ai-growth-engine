import { describe, expect, it, vi } from "vitest";
import { AUTH_REQUEST_TIMEOUT_MS, withAuthTimeout } from "@/lib/auth-request";

describe("auth request waiting", () => {
  it("returns a completed auth response", async () => {
    await expect(withAuthTimeout(Promise.resolve("ok"), "Too slow")).resolves.toBe("ok");
  });

  it("ends an indefinite wait with an actionable error without replaying auth", async () => {
    vi.useFakeTimers();
    try {
      let calls = 0;
      const pending = withAuthTimeout(
        new Promise<never>(() => {
          calls++;
        }),
        "Check whether the request completed before retrying",
      );
      const assertion = expect(pending).rejects.toThrow(
        "Check whether the request completed before retrying",
      );
      await vi.advanceTimersByTimeAsync(AUTH_REQUEST_TIMEOUT_MS + 1);
      await assertion;
      expect(calls).toBe(1);
    } finally {
      vi.useRealTimers();
    }
  });
});
