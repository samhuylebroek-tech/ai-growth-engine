import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { growthDraftKey } from "@/lib/growth-draft";

const navigation = vi.hoisted(() => vi.fn());
vi.mock("@tanstack/react-router", () => ({ useNavigate: () => navigation }));
vi.mock("@/lib/org-context", () => ({
  useOrg: () => ({ org: { id: "org-a" }, workspace: { id: "ws-a" }, workspaceRole: "owner" }),
}));
vi.mock("@/lib/i18n", () => ({ useI18n: () => ({ t: (key: string) => key }) }));
vi.mock("@/components/app/nova-avatar", () => ({ NovaAvatar: () => null }));
import { GrowthQuestion } from "@/components/app/growth-question";

afterEach(() => {
  cleanup();
  sessionStorage.clear();
  navigation.mockClear();
});
describe("market research question handoff", () => {
  it("does not dispatch or persist a prepared question just by showing it", () => {
    render(<GrowthQuestion compact initialQuestion="Assess my confirmed audience" />);
    expect(navigation).not.toHaveBeenCalled();
    expect(sessionStorage.getItem(growthDraftKey("org-a", "ws-a"))).toBeNull();
  });
  it("hands the user's edited question to only the active business on explicit submission", () => {
    render(<GrowthQuestion compact initialQuestion="Assess my confirmed audience" />);
    fireEvent.change(screen.getByRole("textbox"), {
      target: { value: "Compare my regional growth options" },
    });
    fireEvent.click(screen.getByRole("button", { name: "officer.askLabel" }));
    expect(sessionStorage.getItem(growthDraftKey("org-a", "ws-a"))).toBe(
      "Compare my regional growth options",
    );
    expect(sessionStorage.getItem(growthDraftKey("org-a", "ws-b"))).toBeNull();
    expect(navigation).toHaveBeenCalledExactlyOnceWith({ to: "/app/growth-officer" });
  });
});
