import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import type { CsvMeasurement } from "@/lib/performance-csv";
const state = vi.hoisted(() => ({
  saved: new Map<string, CsvMeasurement>(),
  rpc: vi.fn(),
  eq: vi.fn(),
  failureMonth: "",
  loseReply: false,
}));
vi.mock("@/lib/org-context", () => ({
  useOrg: () => ({ org: { id: "org" }, workspace: { id: "ws" } }),
}));
vi.mock("@/lib/pending-schema", () => ({
  growthDb: {
    rpc: state.rpc,
    from: () => {
      let key = "";
      const query = {
        select: () => query,
        eq: (field: string, value: string) => {
          state.eq(field, value);
          if (field === "request_key") key = value;
          return query;
        },
        maybeSingle: async () => ({ data: state.saved.get(key) ?? null, error: null }),
      };
      return query;
    },
  },
}));
import { CsvEntry } from "@/components/performance/csv-entry";
const metric = {
  id: "metric",
  key: "reservations",
  label: "Reservations",
  unit: "count",
  currency: null,
  direction: "increase",
  goal_id: null,
  initiative_id: null,
  archived: false,
  created_at: "2026-01-01",
};
type Request = {
  _request: string;
  _period_start: string;
  _period_end: string;
  _value: number;
  _note: string;
  _source_ref: string;
  _metric: string;
  _kind: string;
};
async function chooseCsv() {
  const text = "month,value,note\n2026-01,12,January\n2026-02,20,February";
  const file = new File([text], "results.csv", { type: "text/csv" });
  Object.defineProperty(file, "text", { value: async () => text });
  fireEvent.click(screen.getByRole("button", { name: "Enter results from CSV" }));
  fireEvent.change(screen.getByLabelText("CSV file"), { target: { files: [file] } });
  await screen.findByText("0 of 2 rows confirmed");
}
describe("CSV entry (mocked persistence, not authenticated staging E2E)", () => {
  beforeEach(() => {
    state.saved.clear();
    state.eq.mockClear();
    state.failureMonth = "";
    state.loseReply = false;
    state.rpc.mockReset().mockImplementation(async (_name: string, r: Request) => {
      if (state.failureMonth === r._period_start) {
        state.failureMonth = "";
        throw new Error("unavailable");
      }
      state.saved.set(r._request, {
        metric_id: r._metric,
        org_id: "org",
        workspace_id: "ws",
        kind: r._kind,
        period_start: r._period_start,
        period_end: r._period_end,
        value: r._value,
        request_key: r._request,
        note: r._note,
        source_ref: r._source_ref,
        corrects_id: null,
      });
      if (state.loseReply) throw new Error("reply lost after commit");
      return { data: { measurement_id: r._request }, error: null };
    });
  });
  afterEach(cleanup);
  it("requires confirmation and resumes after a partial failure without resaving confirmed rows", async () => {
    render(<CsvEntry metric={metric} onSaved={async () => {}} />);
    await chooseCsv();
    expect(state.rpc).not.toHaveBeenCalled();
    state.failureMonth = "2026-02-01";
    fireEvent.click(screen.getByRole("button", { name: "Confirm and save remaining rows" }));
    await screen.findByText("1 of 2 rows confirmed");
    await waitFor(() =>
      expect(
        screen.getByRole("button", { name: "Confirm and save remaining rows" }),
      ).not.toBeDisabled(),
    );
    fireEvent.click(screen.getByRole("button", { name: "Confirm and save remaining rows" }));
    await screen.findByText("2 of 2 rows confirmed");
    expect(state.saved.size).toBe(2);
    expect(
      state.rpc.mock.calls.filter((c) => (c[1] as Request)._period_start === "2026-01-01"),
    ).toHaveLength(1);
    expect(state.eq).toHaveBeenCalledWith("org_id", "org");
    expect(state.eq).toHaveBeenCalledWith("workspace_id", "ws");
    expect(state.eq).toHaveBeenCalledWith("metric_id", "metric");
  });
  it("recovers a committed row from read-back when the save response is lost", async () => {
    state.loseReply = true;
    render(<CsvEntry metric={metric} onSaved={async () => {}} />);
    await chooseCsv();
    fireEvent.click(screen.getByRole("button", { name: "Confirm and save remaining rows" }));
    await screen.findByText("2 of 2 rows confirmed");
    expect(state.rpc).toHaveBeenCalledTimes(2);
    expect([...state.saved.values()].map((row) => row.kind)).toEqual([
      "manual_actual",
      "manual_actual",
    ]);
  });
});
