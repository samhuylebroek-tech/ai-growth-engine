import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";

const rpc = vi.hoisted(() => vi.fn());
vi.mock("@/integrations/supabase/client", () => ({ supabase: { rpc, from: vi.fn() } }));
vi.mock("@tanstack/react-start", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@tanstack/react-start")>()),
  useServerFn: (fn: unknown) => fn,
}));
vi.mock("@/lib/admin.functions", () => ({
  getOwnerAuditLog: vi.fn(async () => ({ ok: true, rows: [] })),
  getOwnerCustomer: vi.fn(async () => ({ ok: true, ledger: [], audit: [], usage: [] })),
  getOwnerInvoices: vi.fn(async () => ({ ok: true, environment: "sandbox", rows: [] })),
}));
vi.mock("@/components/admin/credit-prices", () => ({ CreditPrices: () => null }));
vi.mock("@/components/admin/security-panel", () => ({ SecurityPanel: () => null }));
vi.mock("sonner", () => ({ toast: { error: vi.fn(), success: vi.fn() } }));

import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { CommandCenter } from "@/components/admin/command-center";
import { translate } from "@/lib/i18n/messages";

const text = (key: Parameters<typeof translate>[1], vars?: Record<string, string | number>) =>
  translate("en", key, vars);

const customer = (over: object) => ({
  id: "org-1",
  name: "Bakery Example",
  type: "business",
  status: "active",
  created_at: "2026-11-01T00:00:00Z",
  plan: "growth",
  planName: "Growth",
  subStatus: "active",
  cycle: "monthly",
  trialEndsAt: null,
  periodEnd: null,
  cancelAtEnd: false,
  provider: "stripe",
  mrr: 39,
  configuredMrr: 39,
  aiCost30d: 20,
  aiCalls30d: 60,
  credits30d: 240,
  creditsMonth: 250,
  allowance: 250,
  balance: 10,
  members: 2,
  margin30d: 19,
  ...over,
});
const data = {
  ok: true as const,
  rows: [
    customer({}),
    customer({
      id: "org-2",
      name: "=Formula Ltd",
      plan: "trial",
      planName: "Free trial",
      subStatus: "trialing",
      trialEndsAt: "2026-12-01T00:00:00Z",
      mrr: 0,
      configuredMrr: 0,
      aiCost30d: 1,
      aiCalls30d: 5,
      credits30d: 10,
      creditsMonth: 10,
      allowance: 200,
    }),
  ],
  totals: {
    orgs: 2,
    trialing: 1,
    active: 1,
    pastDue: 0,
    canceled: 0,
    configuredMrr: 39,
    aiCost30d: 21,
    aiCalls30d: 65,
    credits30d: 250,
  },
  plans: [
    {
      key: "trial",
      name: "Free trial",
      tier: 0,
      description: null,
      price_monthly_eur: 0,
      price_yearly_eur: 0,
      monthly_credits: 200,
      is_public: true,
      active: true,
      created_at: "",
      updated_at: "",
    },
    {
      key: "growth",
      name: "Growth",
      tier: 2,
      description: null,
      price_monthly_eur: 39,
      price_yearly_eur: 390,
      monthly_credits: 250,
      is_public: true,
      active: true,
      created_at: "",
      updated_at: "",
    },
  ],
  entitlements: [{ plan_key: "growth", feature_key: "seats", limit_value: 10 }],
  truncated: false,
  generatedAt: "2026-12-21T12:00:00Z",
};

function show() {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <QueryClientProvider client={client}>
      <CommandCenter data={data} onRefresh={() => {}} />
    </QueryClientProvider>,
  );
}
const openTab = (key: Parameters<typeof translate>[1]) => {
  const tab = screen.getByRole("tab", { name: text(key) });
  fireEvent.mouseDown(tab, { button: 0, ctrlKey: false });
  fireEvent.click(tab);
};

describe("owner command center", () => {
  afterEach(() => {
    cleanup();
    vi.clearAllMocks();
  });

  it("opens on the overview with the customers that need attention, most urgent first", () => {
    show();
    const list = screen.getByRole("heading", { name: text("cc.attention") }).parentElement!;
    const items = within(list).getAllByRole("listitem");
    // 39 revenue against 20 AI cost is a 49% margin: critical. Then full credit use, then the ended trial.
    expect(items[0]?.textContent).toContain(text("cc.att.margin_critical"));
    expect(items[1]?.textContent).toContain(text("cc.att.credits_100"));
    expect(items[2]?.textContent).toContain(text("cc.att.trial_ended"));
  });

  it("shows 'insufficient cost data' instead of a margin for a customer without revenue", () => {
    show();
    openTab("cc.tab.margin");
    const row = screen.getAllByRole("row").find((r) => r.textContent?.includes("=Formula Ltd"));
    expect(row?.textContent).toContain(text("cc.margin.insufficient"));
    expect(screen.getByText(text("cc.margin.byFeatureNote"))).toBeTruthy();
  });

  it("records a credit correction only with a reason of at least ten characters", async () => {
    rpc.mockResolvedValue({ error: null });
    show();
    openTab("cc.tab.credits");
    fireEvent.click(screen.getAllByRole("button", { name: text("cc.correct.action") })[0]!);
    const confirm = screen.getByRole("button", { name: text("cc.correct.confirm") });
    fireEvent.change(screen.getByLabelText(text("cc.correct.amount")), { target: { value: "50" } });
    fireEvent.change(screen.getByLabelText(text("cc.correct.reason")), {
      target: { value: "oops" },
    });
    expect((confirm as HTMLButtonElement).disabled).toBe(true);
    fireEvent.change(screen.getByLabelText(text("cc.correct.reason")), {
      target: { value: "Goodwill after the outage of 20 December" },
    });
    expect((confirm as HTMLButtonElement).disabled).toBe(false);
    fireEvent.click(confirm);
    await vi.waitFor(() =>
      expect(rpc).toHaveBeenCalledWith("admin_grant_credits", {
        _org: "org-1",
        _amount: 50,
        _note: "Goodwill after the outage of 20 December",
      }),
    );
  });
});
