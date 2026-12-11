import { afterEach, beforeEach, describe, it, expect, vi } from "vitest";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { Pipeline } from "@/components/crm/pipeline";
const notifications = vi.hoisted(() => ({ error: vi.fn() }));
vi.mock("sonner", () => ({ toast: { error: notifications.error } }));
const db = vi.hoisted(() => ({
  archived: false,
  insert: vi.fn(),
  invalidate: vi.fn(),
  update: vi.fn(),
  eq: vi.fn(),
  single: vi.fn(),
}));
vi.mock("@/components/crm/guidance", () => ({ CrmGuidance: () => null }));
vi.mock("@/lib/org-context", () => ({
  useOrg: () => ({
    org: { id: "org-a" },
    workspace: { id: "ws-a" },
    workspaceRole: "member",
    loading: false,
  }),
}));
vi.mock("@tanstack/react-router", () => ({
  Link: ({ to, children }: { to: string; children: React.ReactNode }) => (
    <a href={to}>{children}</a>
  ),
}));
vi.mock("@tanstack/react-query", () => ({
  useQueryClient: () => ({ invalidateQueries: db.invalidate }),
  useQuery: () => ({
    isLoading: false,
    error: null,
    data: {
      contacts: [
        {
          id: "contact-a",
          name: "Élodie",
          company: "Studio",
          email: "elodie@example.test",
          phone: "",
          source: "lead-form:website",
          status: db.archived ? "archived" : "active",
        },
      ],
      deals: [
        {
          id: "deal-a",
          title: "Design proposal",
          contact_id: "contact-a",
          stage: "proposal",
          value: 100,
          currency: "EUR",
          expected_close: null,
          updated_at: "2026-11-26",
        },
        {
          id: "deal-b",
          title: "Completed sale",
          contact_id: "contact-a",
          stage: "won",
          value: 500,
          currency: "USD",
          expected_close: null,
          updated_at: "2026-11-25",
        },
      ],
      goals: [],
    },
  }),
}));
vi.mock("@/integrations/supabase/client", () => ({
  supabase: { from: () => ({ insert: db.insert, update: db.update }) },
}));
describe("CRM workflows (mocked caller data, not authenticated E2E)", () => {
  beforeEach(() => {
    notifications.error.mockReset();
    db.archived = false;
    db.insert.mockReset().mockResolvedValue({ error: null });
    db.invalidate.mockReset().mockResolvedValue(undefined);
    const query = { eq: db.eq, select: () => query, single: db.single, maybeSingle: db.single };
    db.eq.mockReset().mockReturnValue(query);
    db.update.mockReset().mockReturnValue(query);
    db.single.mockReset().mockResolvedValue({ data: { id: "deal-a" }, error: null });
  });
  afterEach(cleanup);
  it("keeps archived contact identity on historical sales, without offering it for a new sale", () => {
    db.archived = true;
    render(<Pipeline />);
    fireEvent.change(screen.getByLabelText("Search customers or sales"), {
      target: { value: "elodie@example.test" },
    });
    expect(screen.getByText("Design proposal")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Add deal" }));
    expect(screen.queryByRole("option", { name: "Élodie" })).toBeNull();
  });
  it("rejects a stale sale change and keeps the reason after loading current records", async () => {
    db.single.mockResolvedValueOnce({ data: null, error: null });
    render(<Pipeline />);
    fireEvent.click(screen.getByRole("button", { name: "Lost" }));
    fireEvent.change(screen.getByLabelText("Why was this deal lost? (optional)"), {
      target: { value: "Old decision" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Record decision" }));
    await waitFor(() => expect(db.invalidate).toHaveBeenCalledTimes(1));
    expect(db.eq).toHaveBeenCalledWith("updated_at", "2026-11-26");
    expect(screen.getByLabelText("Why was this deal lost? (optional)")).toHaveValue("Old decision");
    expect(screen.getByRole("dialog")).toBeInTheDocument();
  });
  it("explains a concurrent duplicate without discarding or merging contact input", async () => {
    db.insert.mockResolvedValueOnce({ error: { message: "lead_contact_duplicate" } });
    render(<Pipeline />);
    fireEvent.click(screen.getByRole("button", { name: /Contacts/ }));
    fireEvent.click(screen.getByRole("button", { name: "Add contact" }));
    fireEvent.change(screen.getByLabelText("Contact name"), { target: { value: "New contact" } });
    fireEvent.change(screen.getByLabelText("Email"), { target: { value: "elodie@example.test" } });
    const save = screen.getAllByRole("button", { name: "Add contact" }).at(-1);
    if (!save) throw new Error("Missing save");
    fireEvent.click(save);
    await waitFor(() =>
      expect(notifications.error).toHaveBeenCalledWith(
        "A contact with this email already exists in this business. Check existing and archived contacts; nothing was merged.",
      ),
    );
    expect(screen.getByLabelText("Contact name")).toHaveValue("New contact");
    expect(db.invalidate).not.toHaveBeenCalled();
  });
  it("combines archived-contact and source filters without offering mutating actions", () => {
    db.archived = true;
    render(<Pipeline />);
    fireEvent.click(screen.getByRole("button", { name: /Contacts/ }));
    expect(screen.queryByText("Élodie")).toBeNull();
    fireEvent.change(screen.getByLabelText("Contact status"), { target: { value: "archived" } });
    fireEvent.change(screen.getByLabelText("Source"), { target: { value: "lead-form:website" } });
    expect(screen.getByText("Élodie")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Archive" })).toBeNull();
    expect(screen.queryByRole("button", { name: "Add deal" })).toBeNull();
    expect(screen.getByRole("button", { name: "Contact history" })).toBeInTheDocument();
  });
  it("opens sale preparation from a qualified enquiry without automatically saving", () => {
    render(<Pipeline initialContact="contact-a" initialSale />);
    expect(screen.getByLabelText("Contact")).toHaveValue("contact-a");
    expect(screen.getByLabelText("Deal name")).toHaveValue("");
    expect(db.insert).not.toHaveBeenCalled();
  });
  it("does not open sale creation for an unavailable enquiry contact", () => {
    render(<Pipeline initialContact="unavailable-contact" initialSale />);
    expect(screen.queryByLabelText("Deal name")).toBeNull();
    expect(db.insert).not.toHaveBeenCalled();
  });
  it("keeps a refused loss decision open with its reason and does not claim a saved change", async () => {
    db.single.mockResolvedValueOnce({ data: null, error: { message: "denied" } });
    render(<Pipeline />);
    fireEvent.click(screen.getByRole("button", { name: "Lost" }));
    fireEvent.change(screen.getByLabelText("Why was this deal lost? (optional)"), {
      target: { value: "Budget" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Record decision" }));
    await waitFor(() =>
      expect(screen.getByRole("button", { name: "Record decision" })).toBeEnabled(),
    );
    expect(screen.getByRole("dialog")).toBeInTheDocument();
    expect(screen.getByLabelText("Why was this deal lost? (optional)")).toHaveValue("Budget");
    expect(db.invalidate).not.toHaveBeenCalled();
  });
  it("preserves an unsaved contact and restores controls after a transport failure", async () => {
    db.insert.mockRejectedValueOnce(new Error("offline"));
    render(<Pipeline />);
    fireEvent.click(screen.getByRole("button", { name: /Contacts/ }));
    fireEvent.click(screen.getByRole("button", { name: "Add contact" }));
    fireEvent.change(screen.getByLabelText("Contact name"), { target: { value: "Retry person" } });
    const save = screen.getAllByRole("button", { name: "Add contact" }).at(-1);
    if (!save) throw new Error("contact save action missing");
    fireEvent.click(save);
    await waitFor(() => expect(db.insert).toHaveBeenCalledTimes(1));
    await waitFor(() => expect(save).toBeEnabled());
    expect(screen.getByLabelText("Contact name")).toHaveValue("Retry person");
    expect(db.invalidate).not.toHaveBeenCalled();
  });
  it("preserves an unsaved sale and restores controls after a transport failure", async () => {
    db.insert.mockRejectedValueOnce(new Error("offline"));
    render(<Pipeline initialContact="contact-a" />);
    fireEvent.click(screen.getByRole("button", { name: "Add deal" }));
    fireEvent.change(screen.getByLabelText("Deal name"), { target: { value: "Retry sale" } });
    const save = screen.getAllByRole("button", { name: "Add deal" }).at(-1);
    if (!save) throw new Error("sale save action missing");
    fireEvent.click(save);
    await waitFor(() => expect(db.insert).toHaveBeenCalledTimes(1));
    await waitFor(() => expect(save).toBeEnabled());
    expect(screen.getByLabelText("Deal name")).toHaveValue("Retry sale");
    expect(db.invalidate).not.toHaveBeenCalled();
  });
  it("does not mark a sale lost when the user cancels the loss decision", () => {
    render(<Pipeline />);
    fireEvent.click(screen.getByRole("button", { name: "Lost" }));
    fireEvent.click(screen.getByRole("button", { name: "Cancel" }));
    expect(db.update).not.toHaveBeenCalled();
    expect(screen.queryByRole("dialog")).toBeNull();
  });
  it("records the confirmed loss reason under the exact organization and business", async () => {
    render(<Pipeline />);
    fireEvent.click(screen.getByRole("button", { name: "Lost" }));
    fireEvent.change(screen.getByLabelText("Why was this deal lost? (optional)"), {
      target: { value: "Timing" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Record decision" }));
    await waitFor(() => expect(db.single).toHaveBeenCalledTimes(1));
    expect(db.update).toHaveBeenCalledWith({ stage: "lost", lost_reason: "Timing" });
    expect(db.eq).toHaveBeenCalledWith("id", "deal-a");
    expect(db.eq).toHaveBeenCalledWith("updated_at", "2026-11-26");
    expect(db.eq).toHaveBeenCalledWith("org_id", "org-a");
    expect(db.eq).toHaveBeenCalledWith("workspace_id", "ws-a");
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
  });
  it("opens the exact enquiry contact and starts a sale with that contact selected", async () => {
    render(<Pipeline initialContact="contact-a" />);
    fireEvent.click(screen.getByRole("button", { name: "Add deal" }));
    expect(screen.getByLabelText("Contact")).toHaveValue("contact-a");
    fireEvent.change(screen.getByLabelText("Deal name"), {
      target: { value: "Follow-up proposal" },
    });
    const save = screen.getAllByRole("button", { name: "Add deal" }).at(-1);
    if (!save) throw new Error("sale save action missing");
    fireEvent.click(save);
    await waitFor(() => expect(db.insert).toHaveBeenCalledTimes(1));
    expect(db.insert).toHaveBeenCalledWith(
      expect.objectContaining({
        contact_id: "contact-a",
        org_id: "org-a",
        workspace_id: "ws-a",
        title: "Follow-up proposal",
      }),
    );
  });
  it("does not fall back to another customer when a scoped contact is unavailable", () => {
    render(<Pipeline initialContact="unavailable-contact" />);
    expect(screen.queryByText("Élodie")).toBeNull();
    expect(screen.getByText("This customer is unavailable in this business.")).toBeInTheDocument();
    expect(db.insert).not.toHaveBeenCalled();
  });
  it("shows open sales first and reveals won sales only when requested", () => {
    render(<Pipeline />);
    expect(screen.getByText("Design proposal")).toBeInTheDocument();
    expect(screen.queryByText("Completed sale")).toBeNull();
    fireEvent.change(screen.getByLabelText("Sales to show"), { target: { value: "won" } });
    expect(screen.getByText("Completed sale")).toBeInTheDocument();
    expect(screen.queryByText("Design proposal")).toBeNull();
  });
  it("finds the contact without accents and preserves the route back to enquiries", () => {
    render(<Pipeline />);
    fireEvent.click(screen.getByRole("button", { name: /Contacts/ }));
    fireEvent.change(screen.getByLabelText("Search customers or sales"), {
      target: { value: "elodie" },
    });
    expect(screen.getByText("Élodie")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Enquiries & follow-up" })).toHaveAttribute(
      "href",
      "/app/leads",
    );
  });
  it("opens a labeled contact form, persists scoped input and reads back through invalidation", async () => {
    render(<Pipeline />);
    fireEvent.click(screen.getByRole("button", { name: /Contacts/ }));
    fireEvent.click(screen.getByRole("button", { name: "Add contact" }));
    fireEvent.change(screen.getByLabelText("Contact name"), { target: { value: "New person" } });
    fireEvent.change(screen.getByLabelText("Email"), { target: { value: " NEW@Example.test " } });
    fireEvent.click(screen.getAllByRole("button", { name: "Add contact" }).at(-1) as HTMLElement);
    await waitFor(() => expect(db.insert).toHaveBeenCalledTimes(1));
    expect(db.insert).toHaveBeenCalledWith(
      expect.objectContaining({
        org_id: "org-a",
        workspace_id: "ws-a",
        name: "New person",
        email: "new@example.test",
      }),
    );
    expect(db.invalidate).toHaveBeenCalled();
  });
});
