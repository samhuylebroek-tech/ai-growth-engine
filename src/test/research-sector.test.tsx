import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { growthDraftKey } from "@/lib/growth-draft";
import { ux } from "@/lib/i18n/areas/ux";

const navigation = vi.hoisted(() => vi.fn());
vi.mock("@tanstack/react-router", () => ({
  useNavigate: () => navigation,
  Link: ({ children }: { children: React.ReactNode }) => <span>{children}</span>,
}));
vi.mock("@/lib/org-context", () => ({
  useOrg: () => ({ org: { id: "org-a" }, workspace: { id: "ws-a" }, workspaceRole: "owner" }),
}));
vi.mock("@/lib/i18n", () => ({
  useI18n: () => ({ t: (key: string) => ux.nl[key as keyof typeof ux.nl] ?? key }),
}));
vi.mock("@/components/app/nova-avatar", () => ({ NovaAvatar: () => null }));
import { ResearchFoundation } from "@/components/growth/research-foundation";

afterEach(() => {
  cleanup();
  sessionStorage.clear();
  navigation.mockClear();
});
describe("explicit sector research perspectives — fixed fixtures, not AI research", () => {
  it.each([
    ["hospitality", "zitplaatsen"],
    ["fitness", "trainerscapaciteit"],
    ["saas_b2b", "beslissers"],
    ["ecommerce", "retouren"],
    ["local_services", "offertedrempels"],
  ])("prepares a bounded editable question for %s without dispatching", (sector, expected) => {
    render(<ResearchFoundation facts={[]} />);
    fireEvent.change(screen.getByRole("combobox", { name: "Onderzoeksperspectief" }), {
      target: { value: sector },
    });
    const input = screen.getByRole("textbox") as HTMLTextAreaElement;
    expect(input.value).toContain(expected);
    expect(input.value).toContain("Verzin geen marktcijfers");
    expect(sessionStorage.getItem(growthDraftKey("org-a", "ws-a"))).toBeNull();
    expect(navigation).not.toHaveBeenCalled();
    fireEvent.change(input, { target: { value: `${input.value}\nControleer eerst mijn regio.` } });
    fireEvent.submit(input.closest("form")!);
    expect(sessionStorage.getItem(growthDraftKey("org-a", "ws-a"))).toContain(expected);
    expect(sessionStorage.getItem(growthDraftKey("org-a", "ws-a"))).toContain(
      "Controleer eerst mijn regio.",
    );
    expect(sessionStorage.getItem(growthDraftKey("org-a", "ws-b"))).toBeNull();
    expect(navigation).toHaveBeenCalledExactlyOnceWith({ to: "/app/growth-officer" });
  });
  it("does not infer a sector from business facts or alter them on selection", () => {
    const facts = [
      {
        id: "one",
        key: "Products/services",
        value: "Restaurant",
        verified: true,
        source_type: "user",
        source_ref: "Onboarding answer",
      },
    ];
    render(<ResearchFoundation facts={facts} />);
    expect((screen.getByRole("combobox") as HTMLSelectElement).value).toBe("");
    fireEvent.change(screen.getByRole("combobox"), { target: { value: "fitness" } });
    expect(facts[0]?.value).toBe("Restaurant");
    expect((screen.getByRole("textbox") as HTMLTextAreaElement).value).toContain(
      "trainerscapaciteit",
    );
    expect(navigation).not.toHaveBeenCalled();
  });
});
