import { beforeEach, describe, expect, it, vi } from "vitest";

const state = vi.hoisted(() => ({ from: vi.fn() }));
vi.mock("@/lib/pending-schema", () => ({ growthDb: { from: state.from } }));

import {
  readGoalLinkRows,
  readGrowthPlanVersions,
  type GrowthPlanVersionSummary,
} from "@/lib/growth-planning-read";

function plan(version: number, status: string): GrowthPlanVersionSummary {
  return {
    id: `plan-${version}`,
    strategy_id: `strategy-${version}`,
    version,
    status,
    title: `Plan ${version}`,
    summary: `Summary ${version}`,
    strategic_thesis: `Thesis ${version}`,
    approved_at: status === "approved" ? "2026-01-01T00:00:00Z" : null,
    created_at: "2026-01-01T00:00:00Z",
    plan_snapshot: {},
  };
}

type Result = { data: unknown; error: unknown };
type Resolve = (value: Result) => unknown;

function planQuery(rows: GrowthPlanVersionSummary[]) {
  let approvedOnly = false;
  let limit = 10;
  const builder = {
    select: () => builder,
    eq: (key: string, value: string) => {
      if (key === "status") approvedOnly = value === "approved";
      return builder;
    },
    order: () => builder,
    limit: (value: number) => {
      limit = value;
      return builder;
    },
    then: (resolve: Resolve) =>
      Promise.resolve({
        data: rows.filter((row) => !approvedOnly || row.status === "approved").slice(0, limit),
        error: null,
      }).then(resolve),
  };
  return builder;
}

function workQuery(
  rows: { id: string; title: string; goal_id: string | null; status: string }[],
  failAt?: string,
) {
  let cursor: string | undefined;
  let limit = 100;
  const builder = {
    select: () => builder,
    eq: () => builder,
    neq: () => builder,
    lte: () => builder,
    order: () => builder,
    limit: (value: number) => {
      limit = value;
      return builder;
    },
    gt: (_key: string, value: string) => {
      cursor = value;
      return builder;
    },
    then: (resolve: Resolve) => {
      if (failAt && cursor === failAt)
        return Promise.resolve({ data: null, error: new Error("second page failed") }).then(
          resolve,
        );
      const activeCursor = cursor;
      const remaining = activeCursor ? rows.filter((row) => row.id > activeCursor) : rows;
      return Promise.resolve({ data: remaining.slice(0, limit), error: null }).then(resolve);
    },
  };
  return builder;
}

beforeEach(() => vi.clearAllMocks());

describe("growth planning reads", () => {
  it("keeps an approved V1 operational after ten newer versions", async () => {
    const approved = plan(1, "approved");
    const recent = Array.from({ length: 10 }, (_, index) =>
      plan(11 - index, index % 2 ? "rejected" : "draft"),
    );
    state.from.mockImplementation(() => planQuery([...recent, approved]));

    const rows = await readGrowthPlanVersions("org-a", "workspace-a", "goal-a");

    expect(rows).toHaveLength(11);
    expect(rows[0]?.version).toBe(11);
    expect(rows.find((row) => row.status === "approved")?.id).toBe("plan-1");
  });

  it("collects the oldest linked and available records beyond 200 per work kind", async () => {
    const projects = Array.from({ length: 201 }, (_, index) => ({
      id: `project-${String(index).padStart(3, "0")}`,
      title: `Project ${index}`,
      goal_id: index === 0 ? "goal-a" : null,
      status: "active",
    }));
    const campaigns = Array.from({ length: 201 }, (_, index) => ({
      id: `campaign-${String(index).padStart(3, "0")}`,
      title: `Campaign ${index}`,
      goal_id: index === 0 ? "goal-a" : null,
      status: "planned",
    }));
    state.from.mockImplementation((table: string) =>
      workQuery(table === "projects" ? projects : campaigns),
    );

    const rows = await readGoalLinkRows("org-a", "workspace-a");

    expect(rows.projects).toHaveLength(201);
    expect(rows.campaigns).toHaveLength(201);
    expect(rows.projects[0]).toMatchObject({ id: "project-000", goal_id: "goal-a" });
    expect(rows.campaigns[0]).toMatchObject({ id: "campaign-000", goal_id: "goal-a" });
  });

  it("fails the whole work read when a later page fails", async () => {
    const projects = Array.from({ length: 101 }, (_, index) => ({
      id: `project-${String(index).padStart(3, "0")}`,
      title: `Project ${index}`,
      goal_id: null,
      status: "active",
    }));
    state.from.mockImplementation((table: string) =>
      table === "projects" ? workQuery(projects, "project-099") : workQuery([]),
    );

    await expect(readGoalLinkRows("org-a", "workspace-a")).rejects.toThrow("second page failed");
  });
});
