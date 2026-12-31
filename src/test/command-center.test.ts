import { describe, expect, it } from "vitest";
import {
  attentionList,
  costPerCredit,
  creditAlertLevel,
  grossMargin,
  marginStatus,
  monthlyRevenue,
  planEconomics,
  simulatePlan,
  type CustomerFigures,
} from "@/lib/command-center/economics";
import { csvCell, toCsv } from "@/lib/command-center/csv";

const row = (over: Partial<CustomerFigures> = {}): CustomerFigures => ({
  id: "a",
  plan: "growth",
  subStatus: "active",
  trialEndsAt: null,
  mrr: 39,
  aiCost30d: 2,
  aiCalls30d: 40,
  credits30d: 200,
  creditsMonth: 100,
  allowance: 250,
  ...over,
});

describe("margin rules of the commercial strategy", () => {
  it("aims for 80%, warns below 75% and is critical below 65%", () => {
    const s = (cost: number) => marginStatus({ revenue: 100, cost, calls: 100 });
    expect(s(15)).toBe("healthy");
    expect(s(20)).toBe("healthy");
    expect(s(22)).toBe("below_target");
    expect(s(30)).toBe("warning");
    expect(s(36)).toBe("critical");
  });
  it("says 'insufficient cost data' instead of a margin without revenue or with too few requests", () => {
    expect(grossMargin(0, 5)).toBeNull();
    expect(marginStatus({ revenue: 0, cost: 5, calls: 100 })).toBe("insufficient");
    expect(marginStatus({ revenue: 39, cost: 0, calls: 3 })).toBe("insufficient");
  });
  it("counts revenue only for an active paid plan and spreads a yearly price over twelve months", () => {
    const plan = { price_monthly_eur: 39, price_yearly_eur: 390 };
    expect(monthlyRevenue("active", "monthly", plan)).toBe(39);
    expect(monthlyRevenue("active", "yearly", plan)).toBeCloseTo(32.5);
    for (const s of ["trialing", "past_due", "canceled", null])
      expect(monthlyRevenue(s, "monthly", plan)).toBe(0);
  });
});

describe("plan economics", () => {
  it("uses paying customers only, so trials never dilute or inflate a plan's margin", () => {
    const [growth] = planEconomics([
      row(),
      row({ id: "b", aiCost30d: 6 }),
      row({ id: "c", subStatus: "trialing", mrr: 0, aiCost30d: 50 }),
    ]);
    expect(growth).toMatchObject({ customers: 3, paying: 2, revenue: 78, cost: 8, calls: 80 });
    expect(growth?.margin).toBeCloseTo(70 / 78);
    expect(growth?.status).toBe("healthy");
    expect(growth?.costPerCredit).toBeCloseTo(0.02);
  });
  it("has no credit cost when nothing was recorded", () => {
    expect(costPerCredit([row({ credits30d: 0, aiCost30d: 0 })])).toBeNull();
    expect(costPerCredit([row()])).toBeCloseTo(0.01);
  });
});

describe("plan simulation", () => {
  it("computes cost, margin and the price needed for the target", () => {
    const s = simulatePlan({
      priceMonthly: 19,
      monthlyCredits: 75,
      costPerCredit: 0.01,
      utilisation: 1,
      otherCostPerCustomer: 2,
    });
    expect(s.cost).toBeCloseTo(2.75);
    expect(s.margin).toBeCloseTo((19 - 2.75) / 19);
    expect(s.status).toBe("healthy");
    expect(s.minPriceForTarget).toBeCloseTo(13.75);
    // 19 × 20% = 3.80 of cost room, minus 2 other cost, at 1 cent per credit.
    expect(s.maxCreditsForTarget).toBe(180);
  });
  it("flags a plan whose credits cost more than the price allows", () => {
    const s = simulatePlan({
      priceMonthly: 19,
      monthlyCredits: 750,
      costPerCredit: 0.01,
      utilisation: 1,
      otherCostPerCustomer: 0,
    });
    expect(s.status).toBe("critical");
  });
});

describe("attention signals", () => {
  it("marks 50, 80 and 100% of the monthly credits", () => {
    expect(creditAlertLevel(100, 250)).toBeNull();
    expect(creditAlertLevel(125, 250)).toBe(50);
    expect(creditAlertLevel(200, 250)).toBe(80);
    expect(creditAlertLevel(260, 250)).toBe(100);
    expect(creditAlertLevel(10, 0)).toBeNull();
  });
  it("lists critical margins and failed payments before softer signals", () => {
    const now = new Date("2026-12-21T12:00:00Z");
    const list = attentionList(
      [
        row({ id: "soon", subStatus: "trialing", mrr: 0, trialEndsAt: "2026-12-23T00:00:00Z" }),
        row({ id: "over", subStatus: "trialing", mrr: 0, trialEndsAt: "2026-12-01T00:00:00Z" }),
        row({ id: "late", subStatus: "past_due", mrr: 0 }),
        row({ id: "loss", aiCost30d: 30 }),
        row({ id: "fine" }),
      ],
      now,
    );
    expect(list.map((x) => `${x.kind}:${x.id}`)).toEqual([
      "margin_critical:loss",
      "past_due:late",
      "trial_ended:over",
      "trial_ending:soon",
    ]);
  });
});

describe("report files", () => {
  it("quotes separators and neutralises spreadsheet formulas in customer-entered text", () => {
    expect(csvCell("Bakkerij, Gent")).toBe('"Bakkerij, Gent"');
    expect(csvCell('Zei "hallo"')).toBe('"Zei ""hallo"""');
    expect(csvCell('=HYPERLINK("http://x")')).toBe('"\'=HYPERLINK(""http://x"")"');
    expect(csvCell("+32 470")).toBe("'+32 470");
    // A real negative number stays a number.
    expect(csvCell(-12.5)).toBe("-12.5");
    expect(csvCell(null)).toBe("");
    expect(toCsv(["a", "b"], [[1, "x"]])).toBe("a,b\r\n1,x\r\n");
  });
});
