import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { translate, type MessageKey } from "@/lib/i18n/messages";
const calls = vi.hoisted(() => ({ save: vi.fn(), cancel: vi.fn() }));
vi.mock("@tanstack/react-start", () => ({ useServerFn: (fn: unknown) => fn }));
vi.mock("@/lib/integrations.functions", () => ({
  selectGoogleIntegration: calls.save,
  cancelGoogleIntegration: calls.cancel,
}));
vi.mock("@/lib/i18n", () => ({
  useI18n: () => ({ t: (key: MessageKey) => translate("en", key) }),
}));
import { GooglePropertyPicker } from "@/components/integrations/google-property-picker";

const selection = {
  status: "selection_required" as const,
  connector: "search_console" as const,
  workspaceId: "qa-workspace",
  properties: [
    { id: "sc-domain:example.test", label: "sc-domain:example.test" },
    { id: "https://example.test/", label: "https://example.test/" },
  ],
};
describe("Google property selection (mocked server, not real consent)", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });
  afterEach(cleanup);
  it("has no default and only saves the customer's exact explicit choice", async () => {
    calls.save.mockResolvedValue({ ok: true, data: { status: "connected" } });
    const saved = vi.fn();
    render(<GooglePropertyPicker selection={selection} onSaved={saved} onCancel={vi.fn()} />);
    expect(screen.getByRole("combobox", { name: "Choose a Google property" })).toHaveValue("");
    const button = screen.getByRole("button", { name: "Check and save data source" });
    expect(button).toBeDisabled();
    fireEvent.change(screen.getByRole("combobox"), { target: { value: "https://example.test/" } });
    fireEvent.click(button);
    await waitFor(() => expect(saved).toHaveBeenCalledWith("connected"));
    expect(calls.save).toHaveBeenCalledExactlyOnceWith({
      data: {
        workspaceId: "qa-workspace",
        connector: "search_console",
        property: "https://example.test/",
      },
    });
  });
  it("does not claim success or discard the choice when revalidation fails", async () => {
    calls.save.mockResolvedValue({ ok: false, error: "Access was revoked" });
    const saved = vi.fn();
    render(<GooglePropertyPicker selection={selection} onSaved={saved} onCancel={vi.fn()} />);
    fireEvent.change(screen.getByRole("combobox"), { target: { value: "sc-domain:example.test" } });
    fireEvent.click(screen.getByRole("button", { name: "Check and save data source" }));
    await waitFor(() => expect(screen.getByRole("alert")).toHaveTextContent("Access was revoked"));
    expect(saved).not.toHaveBeenCalled();
  });
  it("keeps empty properties honest and cancellation separate from disconnecting", async () => {
    calls.cancel.mockResolvedValue({ ok: true, data: null });
    const cancel = vi.fn();
    render(
      <GooglePropertyPicker
        selection={{ ...selection, properties: [] }}
        onSaved={vi.fn()}
        onCancel={cancel}
      />,
    );
    expect(screen.getByRole("status")).toHaveTextContent("Nothing is connected");
    expect(screen.getByRole("button", { name: "Check and save data source" })).toBeDisabled();
    fireEvent.click(screen.getByRole("button", { name: "Cancel selection" }));
    await waitFor(() => expect(cancel).toHaveBeenCalledOnce());
    expect(calls.save).not.toHaveBeenCalled();
  });
});
