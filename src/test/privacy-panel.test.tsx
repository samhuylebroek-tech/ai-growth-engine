import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { PrivacyPanel } from "@/components/security/privacy-panel";
import { translate, type MessageKey } from "@/lib/i18n/messages";

const mocks = vi.hoisted(() => ({
  exportMyData: vi.fn(),
  getMyPrivacyRequests: vi.fn(),
  requestPersonalDeletion: vi.fn(),
  requestCustomerTermination: vi.fn(),
  cancelPrivacyRequest: vi.fn(),
  deliverFile: vi.fn(),
  error: vi.fn(),
  success: vi.fn(),
  org: {
    userId: "qa-user",
    role: "owner",
    org: { id: "qa-org", name: "QA" },
    workspace: { id: "qa-workspace" },
  },
}));
vi.mock("@/lib/privacy.functions", () => mocks);
vi.mock("@/lib/file-download", () => ({ deliverFile: mocks.deliverFile }));
vi.mock("@/lib/org-context", () => ({ useOrg: () => mocks.org }));
vi.mock("@tanstack/react-start", () => ({ useServerFn: (fn: unknown) => fn }));
vi.mock("sonner", () => ({ toast: { error: mocks.error, success: mocks.success } }));
vi.mock("@/lib/i18n", () => ({
  useI18n: () => ({
    tag: "nl-BE",
    t: (key: MessageKey, params?: Record<string, string | number>) => translate("nl", key, params),
  }),
}));

function mount() {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
  });
  const node = () => (
    <QueryClientProvider client={client}>
      <PrivacyPanel />
    </QueryClientProvider>
  );
  return { ...render(node()), node };
}

function textOf(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(reader.error);
    reader.readAsText(blob);
  });
}

describe("privacy panel interactions (mocked session and server, not authenticated browser E2E)", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.org.org.id = "qa-org";
    mocks.org.userId = "qa-user";
    mocks.getMyPrivacyRequests.mockResolvedValue({ ok: true, requests: [], truncated: false });
    mocks.deliverFile.mockResolvedValue(undefined);
  });
  afterEach(cleanup);

  it("shows the same unavailable-section warning as the downloaded JSON completeness", async () => {
    const data = {
      complete: false,
      truncated: [],
      unavailable: ["deletion_requests"],
      deletion_requests_available: false,
    };
    mocks.exportMyData.mockResolvedValue({ ok: true, export: data });
    mount();
    fireEvent.click(screen.getByRole("button", { name: "Mijn export voorbereiden" }));
    expect(await screen.findByRole("alert")).toHaveTextContent("onvolledig");
    expect(screen.getByRole("alert")).toHaveTextContent("deletion_requests");
    fireEvent.click(screen.getByRole("button", { name: "JSON-export downloaden" }));
    await waitFor(() => expect(mocks.deliverFile).toHaveBeenCalledOnce());
    const [blob, filename] = mocks.deliverFile.mock.calls[0] as [Blob, string];
    expect(JSON.parse(await textOf(blob))).toEqual(data);
    expect(filename).toMatch(/^ai-growth-engine-personal-\d{4}-\d{2}-\d{2}\.json$/);
  });

  it("lets a failed history read be retried without submitting a request", async () => {
    mocks.getMyPrivacyRequests.mockRejectedValueOnce(new Error("offline"));
    mount();
    expect(await screen.findByRole("alert")).toHaveTextContent("kon niet worden geladen");
    fireEvent.click(screen.getByRole("button", { name: "Opnieuw laden" }));
    expect(await screen.findByText("Er is geen verwijderverzoek ingediend.")).toBeVisible();
    expect(mocks.requestPersonalDeletion).not.toHaveBeenCalled();
  });

  it("keeps unavailable requests disabled and clearly explains the environment limitation", async () => {
    mocks.getMyPrivacyRequests.mockResolvedValue({ ok: false, error: "not_installed" });
    mount();
    expect(
      await screen.findByText("Verwijderverzoeken zijn in deze omgeving nog niet beschikbaar."),
    ).toBeVisible();
    expect(
      screen.getByRole("button", { name: "Persoonlijk verwijderverzoek indienen" }),
    ).toBeDisabled();
  });

  it("does not describe a pending request as account closure or deletion", async () => {
    mocks.getMyPrivacyRequests.mockResolvedValue({
      ok: true,
      truncated: true,
      requests: [
        {
          id: "qa-request",
          scope: "personal",
          status: "pending",
          requested_at: "2026-12-09T06:00:00Z",
          retain_until: null,
        },
      ],
    });
    mount();
    expect(
      await screen.findByText(
        "Je verzoek wacht op beoordeling. Er is niets verwijderd of gesloten.",
      ),
    ).toBeVisible();
    expect(screen.getByText(/Alleen de laatste 100 verzoeken/)).toBeVisible();
    expect(screen.getByRole("link", { name: "info@upnova.be" })).toHaveAttribute(
      "href",
      "mailto:info@upnova.be",
    );
  });

  it("handles a transport failure without claiming a successful export", async () => {
    mocks.exportMyData.mockRejectedValueOnce(new Error("offline"));
    mount();
    fireEvent.click(screen.getByRole("button", { name: "Mijn export voorbereiden" }));
    await waitFor(() => expect(mocks.error).toHaveBeenCalledOnce());
    expect(
      screen.queryByRole("button", { name: "JSON-export downloaden" }),
    ).not.toBeInTheDocument();
    expect(mocks.deliverFile).not.toHaveBeenCalled();
    expect(screen.getByRole("button", { name: "Mijn export voorbereiden" })).toBeEnabled();
  });

  it("resets local confirmation when the active organization changes", async () => {
    const view = mount();
    await screen.findByText("Er is geen verwijderverzoek ingediend.");
    const checkbox = screen.getByRole("checkbox", {
      name: "Ik begrijp dat dit een verwijderverzoek is en geen onmiddellijke verwijdering.",
    });
    fireEvent.click(checkbox);
    expect(checkbox).toBeChecked();
    mocks.org.org.id = "other-qa-org";
    view.rerender(view.node());
    expect(
      screen.getByRole("checkbox", {
        name: "Ik begrijp dat dit een verwijderverzoek is en geen onmiddellijke verwijdering.",
      }),
    ).not.toBeChecked();
    expect(mocks.requestPersonalDeletion).not.toHaveBeenCalled();
  });
});
