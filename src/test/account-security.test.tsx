import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
const auth = vi.hoisted(() => ({
  verify: vi.fn(),
  remove: vi.fn(),
  refresh: vi.fn(),
  invalidate: vi.fn(),
  error: vi.fn(),
  success: vi.fn(),
}));
vi.mock("@/integrations/supabase/client", () => ({
  supabase: {
    auth: {
      mfa: { challengeAndVerify: auth.verify, unenroll: auth.remove },
      refreshSession: auth.refresh,
    },
  },
}));
vi.mock("@tanstack/react-query", () => ({
  useQueryClient: () => ({ invalidateQueries: auth.invalidate }),
  useQuery: () => ({
    data: { verified: [{ id: "factor", created_at: "2026-12-01" }], level: "aal1" },
    isError: false,
  }),
}));
vi.mock("sonner", () => ({ toast: { error: auth.error, success: auth.success } }));
import { AccountSecurity } from "@/components/security/account-security";
import { translate } from "@/lib/i18n/messages";
const text = (key: Parameters<typeof translate>[1]) => translate("en", key);
describe("MFA removal (mocked auth, not a real account change)", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.spyOn(window, "confirm").mockReturnValue(true);
    auth.verify.mockResolvedValue({ error: null });
    auth.remove.mockResolvedValue({ error: null });
    auth.refresh.mockResolvedValue({ error: null });
    auth.invalidate.mockResolvedValue(undefined);
  });
  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
  });
  it("verifies the existing factor before removal at AAL1", async () => {
    render(<AccountSecurity />);
    fireEvent.click(screen.getByRole("button", { name: text("sec.acc.remove") }));
    expect(auth.remove).not.toHaveBeenCalled();
    fireEvent.change(screen.getByLabelText(text("sec.acc.code")), { target: { value: "123456" } });
    fireEvent.click(screen.getByRole("button", { name: text("sec.acc.verify") }));
    await waitFor(() => expect(auth.success).toHaveBeenCalledWith(text("sec.acc.removed")));
    expect(auth.verify).toHaveBeenCalledWith({ factorId: "factor", code: "123456" });
    expect(auth.remove).toHaveBeenCalledWith({ factorId: "factor" });
    expect(auth.verify.mock.invocationCallOrder[0]).toBeLessThan(
      auth.remove.mock.invocationCallOrder[0]!,
    );
  });
  it("keeps verification available and never removes after a bad code", async () => {
    auth.verify.mockResolvedValue({ error: { message: "invalid" } });
    render(<AccountSecurity />);
    fireEvent.click(screen.getByRole("button", { name: text("sec.acc.remove") }));
    fireEvent.change(screen.getByLabelText(text("sec.acc.code")), { target: { value: "123456" } });
    fireEvent.click(screen.getByRole("button", { name: text("sec.acc.verify") }));
    await waitFor(() => expect(auth.error).toHaveBeenCalled());
    expect(auth.remove).not.toHaveBeenCalled();
    expect(screen.getByRole("button", { name: text("sec.acc.verify") })).toBeEnabled();
  });
});
