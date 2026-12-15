import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import type { ReactNode } from "react";

const mocks = vi.hoisted(() => ({
  update: vi.fn(),
  session: vi.fn(),
  navigate: vi.fn(),
  search: {} as Record<string, unknown>,
  listener: undefined as ((event: string) => void) | undefined,
}));
vi.mock("@tanstack/react-router", async (original) => ({
  ...(await original<typeof import("@tanstack/react-router")>()),
  createFileRoute: () => (options: Record<string, unknown>) => ({
    options,
    useSearch: () => mocks.search,
  }),
  useNavigate: () => mocks.navigate,
  Link: ({ children, search }: { children: ReactNode; search?: { mode?: string } }) => (
    <a href={`/auth?mode=${search?.mode ?? ""}`}>{children}</a>
  ),
}));
vi.mock("@/integrations/supabase/client", () => ({
  supabase: {
    auth: {
      updateUser: mocks.update,
      getSession: mocks.session,
      getUser: async () => ({ data: { user: null } }),
      onAuthStateChange: (listener: (event: string) => void) => {
        mocks.listener = listener;
        return { data: { subscription: { unsubscribe: vi.fn() } } };
      },
    },
  },
}));
vi.mock("@/integrations/lovable/index", () => ({ lovable: { auth: {} } }));
vi.mock("@/components/public/access-layout", () => ({
  AccessLayout: ({ children }: { children: ReactNode }) => <div>{children}</div>,
}));
vi.mock("@/lib/i18n", () => ({ useI18n: () => ({ t: (key: string) => key }) }));
import { Route as ResetRoute } from "@/routes/reset-password";
import { Route as AuthRoute } from "@/routes/auth";
import { captureRecoveryIntent, takeRecoveryIntent } from "@/lib/auth";

// Mocked session and provider responses only; no real account, mail or recovery token.
describe("password recovery screen (internal mocked workflow)", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.search = {};
    mocks.listener = undefined;
    window.history.replaceState({}, "", "/reset-password#type=recovery");
    captureRecoveryIntent();
    mocks.session.mockResolvedValue({ data: { session: { mocked: true } } });
    mocks.update.mockResolvedValue({ error: null });
  });
  afterEach(() => {
    cleanup();
    vi.useRealTimers();
  });
  async function openReady() {
    const Component = ResetRoute.options.component!;
    render(<Component />);
    await screen.findByLabelText("ux.reset.new");
    fireEvent.change(screen.getByLabelText("ux.reset.new"), { target: { value: "test-password" } });
  }
  it("opens forgotten-password entry directly from an invalid recovery link", () => {
    takeRecoveryIntent();
    window.history.replaceState({}, "", "/reset-password");
    const Component = ResetRoute.options.component!;
    render(<Component />);
    expect(screen.getByRole("link", { name: "ux.reset.request" })).toHaveAttribute(
      "href",
      "/auth?mode=forgot",
    );
    expect(mocks.update).not.toHaveBeenCalled();
    mocks.search = { mode: "forgot" };
    const Auth = AuthRoute.options.component!;
    render(<Auth />);
    expect(screen.getByRole("heading", { name: "pages.au.reset" })).toBeVisible();
    expect(screen.getByRole("button", { name: "pages.au.sendReset" })).toBeVisible();
  });
  it("keeps the password and allows retry after a thrown provider failure", async () => {
    mocks.update.mockRejectedValue(new Error("private provider detail"));
    await openReady();
    fireEvent.click(screen.getByRole("button", { name: "ux.reset.save" }));
    expect(await screen.findByRole("alert")).toHaveTextContent("ux.reset.failed");
    expect(screen.getByLabelText("ux.reset.new")).toHaveValue("test-password");
    expect(screen.getByRole("button", { name: "ux.reset.save" })).toBeEnabled();
    expect(mocks.navigate).not.toHaveBeenCalled();
    expect(screen.queryByText("private provider detail")).not.toBeInTheDocument();
    mocks.update.mockResolvedValue({ error: null });
    fireEvent.click(screen.getByRole("button", { name: "ux.reset.save" }));
    await waitFor(() => expect(mocks.navigate).toHaveBeenCalledWith({ to: "/app" }));
    expect(mocks.update).toHaveBeenCalledWith({ password: "test-password" });
  });
  it("reports returned errors without claiming success", async () => {
    mocks.update.mockResolvedValue({ error: { message: "refused" } });
    await openReady();
    fireEvent.click(screen.getByRole("button", { name: "ux.reset.save" }));
    expect(await screen.findByRole("alert")).toHaveTextContent("ux.reset.failed");
    expect(mocks.navigate).not.toHaveBeenCalled();
    expect(screen.getByRole("link", { name: "ux.reset.request" })).toHaveAttribute(
      "href",
      "/auth?mode=forgot",
    );
  });
  it("ends a stalled save without automatically replaying the password change", async () => {
    await openReady();
    vi.useFakeTimers();
    mocks.update.mockReturnValue(new Promise(() => {}));
    fireEvent.click(screen.getByRole("button", { name: "ux.reset.save" }));
    expect(screen.getByLabelText("ux.reset.new")).toBeDisabled();
    const { act } = await import("@testing-library/react");
    await act(async () => {
      await vi.advanceTimersByTimeAsync(20_001);
    });
    expect(screen.getByRole("alert")).toHaveTextContent("ux.reset.failed");
    expect(screen.getByRole("button", { name: "ux.reset.save" })).toBeEnabled();
    expect(mocks.update).toHaveBeenCalledTimes(1);
    expect(mocks.navigate).not.toHaveBeenCalled();
  });
  it("saves once after the provider has removed the processed recovery hash", async () => {
    window.history.replaceState({}, "", "/reset-password");
    await openReady();
    fireEvent.click(screen.getByRole("button", { name: "ux.reset.save" }));
    await waitFor(() => expect(mocks.update).toHaveBeenCalledTimes(1));
    expect(mocks.update).toHaveBeenCalledWith({ password: "test-password" });
  });
  it("accepts the recovery event without accepting an ordinary session by itself", async () => {
    window.history.replaceState({}, "", "/reset-password");
    mocks.session.mockResolvedValue({ data: { session: null } });
    const Component = ResetRoute.options.component!;
    render(<Component />);
    expect(mocks.update).not.toHaveBeenCalled();
    act(() => mocks.listener?.("PASSWORD_RECOVERY"));
    fireEvent.change(await screen.findByLabelText("ux.reset.new"), {
      target: { value: "test-password" },
    });
    fireEvent.click(screen.getByRole("button", { name: "ux.reset.save" }));
    await waitFor(() => expect(mocks.update).toHaveBeenCalledTimes(1));
  });
});
