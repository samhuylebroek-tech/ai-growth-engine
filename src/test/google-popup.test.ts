import { describe, expect, it } from "vitest";
import {
  googlePopupResult,
  GOOGLE_POPUP_MESSAGE,
  GOOGLE_RETURN_PATH,
} from "@/lib/integrations/google-popup";
import { googleReturnResponse } from "@/lib/integrations/google-return.server";
import { signState } from "@/lib/integrations/oauth";

const secret = "fixture-server-signing-secret".repeat(2),
  origin = "https://qa.example.test";
const popup = {} as Window;
const data = { type: GOOGLE_POPUP_MESSAGE, state: "signed-fixture", code: "qa-code" };

describe("Google popup completion boundary", () => {
  it("accepts only the window, origin and signed state that started the attempt", () => {
    const event = { source: popup, origin, data };
    expect(googlePopupResult(event, popup, origin, data.state)).toEqual({
      code: "qa-code",
      state: data.state,
    });
    expect(
      googlePopupResult({ ...event, origin: "https://evil.test" }, popup, origin, data.state),
    ).toBeNull();
    expect(
      googlePopupResult({ ...event, source: {} as Window }, popup, origin, data.state),
    ).toBeNull();
    expect(googlePopupResult(event, popup, origin, "other-state")).toBeNull();
    expect(
      googlePopupResult({ ...event, data: { ...data, type: "other" } }, popup, origin, data.state),
    ).toBeNull();
  });
  it("handles cancellation without pretending a source was connected", () => {
    expect(
      googlePopupResult(
        { source: popup, origin, data: { ...data, code: undefined, error: "access_denied" } },
        popup,
        origin,
        data.state,
      ),
    ).toEqual({ state: data.state, error: "access_denied" });
  });
  it("public relay verifies state before returning the one-time code and never performs exchange", async () => {
    const state = await signState(secret, {
      u: "qa-user",
      w: "qa-workspace",
      c: "search_console",
      p: "",
      r: `${origin}${GOOGLE_RETURN_PATH}`,
      e: Date.now() + 300_000,
      n: "qa-nonce",
    });
    const url = `${origin}${GOOGLE_RETURN_PATH}?${new URLSearchParams({ state, code: "qa-code</script><script>bad</script>" })}`;
    const response = await googleReturnResponse(new Request(url), secret, origin);
    expect(response.status).toBe(200);
    const html = await response.text();
    expect(html).toContain("window.opener.postMessage");
    expect(html).not.toContain("qa-code</script>");
    expect(response.headers.get("cache-control")).toBe("no-store");
    expect(response.headers.get("referrer-policy")).toBe("no-referrer");
    expect(response.headers.get("content-security-policy")).not.toContain("unsafe-inline");
    expect(html).toContain("history.replaceState");
  });
  it("public relay rejects tampering, missing codes, wrong return path and mismatched host", async () => {
    const state = await signState(secret, {
      u: "qa-user",
      w: "qa-workspace",
      c: "search_console",
      p: "",
      r: `${origin}${GOOGLE_RETURN_PATH}`,
      e: Date.now() + 300_000,
      n: "qa-nonce",
    });
    for (const url of [
      `${origin}${GOOGLE_RETURN_PATH}?state=tampered&code=qa-code`,
      `${origin}${GOOGLE_RETURN_PATH}?${new URLSearchParams({ state })}`,
      `https://wrong.example.test${GOOGLE_RETURN_PATH}?${new URLSearchParams({ state, code: "qa-code" })}`,
    ]) {
      const response = await googleReturnResponse(
        new Request(url),
        secret,
        `${origin},https://wrong.example.test`,
      );
      expect(response.status).toBe(400);
      expect(await response.text()).not.toContain("postMessage");
    }
  });
});
