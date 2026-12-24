import { beforeEach, describe, expect, it, vi } from "vitest";

const userId = "b0000000-0000-0000-0000-000000000009";
const db = vi.hoisted(() => ({
  rows: {} as Record<string, unknown>,
  calls: [] as { table: string; columns: string; user?: string }[],
  rpc: vi.fn(),
  rowCap: undefined as number | undefined,
}));
vi.mock("@/integrations/supabase/auth-middleware", () => ({ requireSupabaseAuth: {} }));
vi.mock("@tanstack/react-start/server", () => ({ setResponseHeader: vi.fn() }));
vi.mock("@tanstack/react-start", () => ({
  createServerFn: () => {
    let validate: (input: unknown) => unknown = (input) => input;
    const client = {
      auth: {
        getUser: async () => ({
          data: { user: { id: userId, email: "person@example.test" } },
          error: null,
        }),
      },
      from: (table: string) => {
        let columns = "";
        let head = false;
        let user: string | undefined;
        let limitCount: number | undefined;
        let parentIds: string[] | undefined;
        const record = () => db.calls.push({ table, columns, ...(user ? { user } : {}) });
        const project = (rows: unknown[]) =>
          columns === "*"
            ? rows
            : rows.map((row) =>
                Object.fromEntries(
                  columns
                    .split(",")
                    .map((column) => column.trim())
                    .map((column) => [column, (row as Record<string, unknown>)[column]]),
                ),
              );
        const query = {
          select: (selected: string, options?: { head?: boolean }) => {
            columns = selected;
            head = options?.head === true;
            return query;
          },
          eq: (column: string, value: string) => {
            if (column === "user_id") user = value;
            return query;
          },
          in: (_column: string, ids: string[]) => {
            parentIds = ids;
            return query;
          },
          order: () => query,
          limit: (count: number) => {
            limitCount = count;
            return query;
          },
          maybeSingle: async () => {
            record();
            if (db.rows[table] instanceof Error)
              return { data: null, error: { message: "read failed" } };
            const row = db.rows[table] ?? null;
            return { data: row ? project([row])[0] : null, error: null };
          },
          then: (resolve: (value: unknown) => unknown) => {
            record();
            if (db.rows[table] instanceof Error) {
              const error = db.rows[table] as Error & { code?: string };
              resolve({ data: null, error: { message: error.message, code: error.code } });
              return;
            }
            const rows = (Array.isArray(db.rows[table]) ? db.rows[table] : []) as Record<
              string,
              unknown
            >[];
            const scoped =
              table === "messages" && parentIds
                ? rows.filter((row) => parentIds?.includes(row["conversation_id"] as string))
                : rows;
            if (head) {
              resolve({
                data: null,
                error: null,
                count: scoped.length,
              });
              return;
            }
            const limited = scoped.slice(
              0,
              Math.min(limitCount ?? Infinity, db.rowCap ?? Infinity),
            );
            resolve({ data: project(limited), error: null, count: scoped.length });
          },
        };
        return query;
      },
      rpc: db.rpc,
    };
    const builder = {
      middleware: () => builder,
      inputValidator: (fn: (input: unknown) => unknown) => {
        validate = fn;
        return builder;
      },
      handler:
        (
          fn: (args: {
            data: unknown;
            context: { supabase: typeof client; userId: string };
          }) => unknown,
        ) =>
        async (args: { data: unknown } = { data: undefined }) =>
          fn({ data: validate(args.data), context: { supabase: client, userId } }),
    };
    return builder;
  },
}));

import {
  cancelPrivacyRequest,
  exportMyData,
  getMyPrivacyRequests,
  requestPersonalDeletion,
} from "@/lib/privacy.functions";

type ExportResponse =
  | {
      ok: true;
      export: {
        account: { id: string; email: string | null };
        complete: boolean;
        truncated: string[];
        unavailable: string[];
        deletion_requests_available: boolean;
        organization_memberships: unknown[];
        workspace_memberships: unknown[];
        messages: unknown[];
        conversations: unknown[];
      };
    }
  | { ok: false; error: string };

describe("privacy rights authenticated boundary (mocked caller RLS, not database E2E)", () => {
  beforeEach(() => {
    db.calls = [];
    db.rpc.mockReset();
    db.rowCap = undefined;
    db.rows = {
      profiles: { user_id: userId, display_name: "Test person", secret: "must not be selected" },
      organization_members: [],
      workspace_members: [],
      conversations: [
        { id: "b0000000-0000-0000-0000-000000000020", user_id: userId, title: "Own" },
      ],
      messages: [
        {
          id: "b0000000-0000-0000-0000-000000000021",
          conversation_id: "b0000000-0000-0000-0000-000000000020",
          content: "Own message",
        },
      ],
      privacy_deletion_requests: [],
    };
  });

  it("uses explicit personal projections and the verified user, never a supplied subject", async () => {
    const result = (await exportMyData()) as ExportResponse;
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.export.account).toEqual({ id: userId, email: "person@example.test" });
    expect(result.export.complete).toBe(true);
    expect(db.calls.find((call) => call.table === "profiles")?.columns).toBe(
      "user_id,display_name,avatar_url,locale,created_at,updated_at",
    );
    expect(
      db.calls
        .filter((call) =>
          [
            "profiles",
            "organization_members",
            "workspace_members",
            "conversations",
            "privacy_deletion_requests",
          ].includes(call.table),
        )
        .every((call) => call.user === userId),
    ).toBe(true);
    expect(JSON.stringify(result.export)).not.toContain("must not be selected");
  });

  it("marks a capped message export incomplete instead of claiming completeness", async () => {
    db.rows["messages"] = Array.from({ length: 2001 }, (_, index) => ({
      id: `${index}`,
      content: "own",
      conversation_id: "b0000000-0000-0000-0000-000000000020",
    }));
    const result = (await exportMyData()) as ExportResponse;
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.export.complete).toBe(false);
    expect(result.export.truncated).toContain("messages");
    expect(result.export.messages).toHaveLength(2000);
  });

  it("marks unavailable request history incomplete, distinct from an empty history", async () => {
    db.rows["privacy_deletion_requests"] = Object.assign(new Error("missing table"), {
      code: "42P01",
    });
    const result = (await exportMyData()) as ExportResponse;
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.export.complete).toBe(false);
    expect(result.export.unavailable).toEqual(["deletion_requests"]);
    expect(result.export.deletion_requests_available).toBe(false);
    expect(result.export.truncated).toEqual([]);
  });

  it("detects a server row cap with fewer than 500 conversations from actual message counts", async () => {
    db.rowCap = 1000;
    db.rows["messages"] = Array.from({ length: 1200 }, (_, index) => ({
      id: `${index}`,
      conversation_id: "b0000000-0000-0000-0000-000000000020",
      content: "own",
    }));
    const result = (await exportMyData()) as ExportResponse;
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.export.complete).toBe(false);
    expect(result.export.truncated).toContain("messages");
    expect(result.export.messages).toHaveLength(1000);
  });

  it("returns only bounded memberships while reporting omitted rows", async () => {
    db.rows["organization_members"] = Array.from({ length: 501 }, (_, index) => ({
      org_id: `${index}`,
    }));
    db.rows["workspace_members"] = Array.from({ length: 501 }, (_, index) => ({
      workspace_id: `${index}`,
    }));
    const result = (await exportMyData()) as ExportResponse;
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.export.organization_memberships).toHaveLength(500);
    expect(result.export.workspace_memberships).toHaveLength(500);
    expect(result.export.truncated).toEqual(["organization_memberships", "workspace_memberships"]);
  });

  it("labels a capped request list instead of silently omitting history", async () => {
    db.rows["privacy_deletion_requests"] = Array.from({ length: 101 }, (_, index) => ({
      id: `${index}`,
    }));
    const result = await getMyPrivacyRequests();
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.truncated).toBe(true);
    expect(result.requests).toHaveLength(100);
  });

  it("fails closed when a personal read fails", async () => {
    db.rows["conversations"] = new Error("offline");
    expect(await exportMyData()).toEqual({ ok: false, error: "failed" });
  });

  it("sends only an idempotency key for personal deletion and preserves sole-owner refusal", async () => {
    db.rpc.mockResolvedValue({
      data: null,
      error: { code: "P0001", message: "sole_organization_owner" },
    });
    const idempotencyKey = "3b000000-0000-4000-8000-000000000030";
    expect(await requestPersonalDeletion({ data: { idempotencyKey } })).toEqual({
      ok: false,
      error: "sole_owner",
    });
    expect(db.rpc).toHaveBeenCalledExactlyOnceWith("request_personal_deletion", {
      _idempotency_key: idempotencyKey,
    });
    expect(db.rpc.mock.calls[0]?.[1]).not.toHaveProperty("_user");
  });

  it("never turns an arbitrary UUID into a deletion request", async () => {
    await expect(cancelPrivacyRequest({ data: { requestId: "not-a-uuid" } })).rejects.toThrow();
    expect(db.rpc).not.toHaveBeenCalled();
  });
});
