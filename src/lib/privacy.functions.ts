import { createServerFn } from "@tanstack/react-start";
import { setResponseHeader } from "@tanstack/react-start/server";
import type { SupabaseClient } from "@supabase/supabase-js";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import type { Database } from "@/integrations/supabase/types";
import { isNotInstalled, type PendingDatabase, type PrivacyRequestRow } from "@/lib/pending-schema";

const ID = z
  .string()
  .regex(/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i);
const MAX_CONVERSATIONS = 500;
const MAX_MESSAGES = 2_000;
const MAX_MEMBERSHIPS = 500;
const MAX_REQUESTS = 100;

type JsonRecord = Record<string, string | number | boolean | null>;

export type PersonalExport = {
  format: "ai-growth-engine-personal-export-v1";
  generated_at: string;
  complete: boolean;
  truncated: string[];
  unavailable: string[];
  account: { id: string; email: string | null };
  profile: JsonRecord | null;
  organization_memberships: JsonRecord[];
  workspace_memberships: JsonRecord[];
  conversations: JsonRecord[];
  messages: JsonRecord[];
  deletion_requests: JsonRecord[];
  deletion_requests_available: boolean;
};

type ExportResult = { ok: true; export: PersonalExport } | { ok: false; error: "failed" };
type RequestResult =
  | { ok: true; request: PrivacyRequestRow }
  | { ok: false; error: "failed" | "not_installed" | "forbidden" | "sole_owner" | "not_found" };

function required<T>(result: { data: T | null; error: unknown }): T {
  if (result.error || result.data === null) throw new Error("privacy_read_failed");
  return result.data;
}

export const exportMyData = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }): Promise<ExportResult> => {
    setResponseHeader("Cache-Control", "private, no-store");
    const sb = context.supabase;
    const user = await sb.auth.getUser();
    if (user.error || !user.data.user) return { ok: false, error: "failed" };
    try {
      const [profileResult, orgResult, workspaceResult, conversationResult] = await Promise.all([
        sb
          .from("profiles")
          .select("user_id,display_name,avatar_url,locale,created_at,updated_at")
          .eq("user_id", context.userId)
          .maybeSingle(),
        sb
          .from("organization_members")
          .select("org_id,role,created_at", { count: "exact" })
          .eq("user_id", context.userId)
          .order("org_id")
          .limit(MAX_MEMBERSHIPS + 1),
        sb
          .from("workspace_members")
          .select("workspace_id,role,created_at", { count: "exact" })
          .eq("user_id", context.userId)
          .order("workspace_id")
          .limit(MAX_MEMBERSHIPS + 1),
        sb
          .from("conversations")
          .select("id,org_id,workspace_id,title,created_at", { count: "exact" })
          .eq("user_id", context.userId)
          .order("id")
          .limit(MAX_CONVERSATIONS + 1),
      ]);
      if (profileResult.error) throw new Error("privacy_read_failed");
      const profile = profileResult.data;
      const orgMemberships = required(orgResult);
      const workspaceMemberships = required(workspaceResult);
      const conversationRows = required(conversationResult);
      const truncated: string[] = [];
      if (
        orgResult.count === null ||
        workspaceResult.count === null ||
        conversationResult.count === null
      )
        throw new Error("privacy_read_failed");
      if (orgResult.count > Math.min(orgMemberships.length, MAX_MEMBERSHIPS))
        truncated.push("organization_memberships");
      if (workspaceResult.count > Math.min(workspaceMemberships.length, MAX_MEMBERSHIPS))
        truncated.push("workspace_memberships");
      if (conversationResult.count > Math.min(conversationRows.length, MAX_CONVERSATIONS))
        truncated.push("conversations");
      const conversations = conversationRows.slice(0, MAX_CONVERSATIONS);
      const messages: JsonRecord[] = [];
      for (
        let offset = 0;
        offset < conversations.length && messages.length <= MAX_MESSAGES;
        offset += 50
      ) {
        const ids = conversations.slice(offset, offset + 50).map((row) => row.id);
        if (!ids.length) continue;
        const result = await sb
          .from("messages")
          .select("id,conversation_id,org_id,role,content,created_at")
          .in("conversation_id", ids)
          .order("id")
          .limit(MAX_MESSAGES + 1 - messages.length);
        messages.push(...required(result));
      }
      if (messages.length > MAX_MESSAGES) truncated.push("messages");
      if (conversations.length > 0) {
        const countResult = await sb
          .from("messages")
          .select("id", { count: "exact", head: true })
          .in(
            "conversation_id",
            conversations.map((row) => row.id),
          );
        if (countResult.error || countResult.count === null) throw new Error("privacy_read_failed");
        if (
          countResult.count > messages.slice(0, MAX_MESSAGES).length &&
          !truncated.includes("messages")
        )
          truncated.push("messages");
      }
      const pending = sb as unknown as SupabaseClient<PendingDatabase>;
      const requestResult = await pending
        .from("privacy_deletion_requests")
        .select(
          "id,org_id,scope,status,requested_at,account_ended_at,retain_until,cancelled_at,reviewed_at,completed_at",
          { count: "exact" },
        )
        .eq("user_id", context.userId)
        .order("requested_at", { ascending: false })
        .limit(MAX_REQUESTS + 1);
      if (requestResult.error && !isNotInstalled(requestResult.error))
        throw new Error("privacy_read_failed");
      const requests = requestResult.error ? [] : (requestResult.data ?? []);
      if (!requestResult.error && requestResult.count === null)
        throw new Error("privacy_read_failed");
      if ((requestResult.count ?? 0) > Math.min(requests.length, MAX_REQUESTS))
        truncated.push("deletion_requests");
      const unavailable = requestResult.error ? ["deletion_requests"] : [];
      return {
        ok: true,
        export: {
          format: "ai-growth-engine-personal-export-v1",
          generated_at: new Date().toISOString(),
          complete: truncated.length === 0 && unavailable.length === 0,
          truncated,
          unavailable,
          account: { id: context.userId, email: user.data.user.email ?? null },
          profile: profile as JsonRecord | null,
          organization_memberships: orgMemberships.slice(0, MAX_MEMBERSHIPS) as JsonRecord[],
          workspace_memberships: workspaceMemberships.slice(0, MAX_MEMBERSHIPS) as JsonRecord[],
          conversations: conversations as JsonRecord[],
          messages: messages.slice(0, MAX_MESSAGES) as JsonRecord[],
          deletion_requests: requests.slice(0, MAX_REQUESTS) as JsonRecord[],
          deletion_requests_available: !requestResult.error,
        },
      };
    } catch {
      return { ok: false, error: "failed" };
    }
  });

export const getMyPrivacyRequests = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(
    async ({
      context,
    }): Promise<
      | { ok: true; requests: PrivacyRequestRow[]; truncated: boolean }
      | { ok: false; error: "failed" | "not_installed" }
    > => {
      setResponseHeader("Cache-Control", "private, no-store");
      const sb = context.supabase as unknown as SupabaseClient<PendingDatabase>;
      const result = await sb
        .from("privacy_deletion_requests")
        .select("*", { count: "exact" })
        .eq("user_id", context.userId)
        .order("requested_at", { ascending: false })
        .limit(MAX_REQUESTS + 1);
      if (result.error)
        return { ok: false, error: isNotInstalled(result.error) ? "not_installed" : "failed" };
      if (result.count === null) return { ok: false, error: "failed" };
      return {
        ok: true,
        requests: result.data.slice(0, MAX_REQUESTS),
        truncated: result.count > Math.min(result.data.length, MAX_REQUESTS),
      };
    },
  );

async function requestCall(
  sb: SupabaseClient<Database>,
  name: "request_personal_deletion" | "request_customer_termination" | "cancel_privacy_request",
  args: Record<string, string>,
): Promise<RequestResult> {
  const pending = sb as unknown as SupabaseClient<PendingDatabase>;
  const result = await pending.rpc(name, args as never);
  if (result.error) {
    if (isNotInstalled(result.error)) return { ok: false, error: "not_installed" };
    if (/sole_organization_owner/.test(result.error.message))
      return { ok: false, error: "sole_owner" };
    if (/not_found/.test(result.error.message)) return { ok: false, error: "not_found" };
    if (result.error.code === "42501") return { ok: false, error: "forbidden" };
    return { ok: false, error: "failed" };
  }
  return { ok: true, request: result.data as PrivacyRequestRow };
}

export const requestPersonalDeletion = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data: unknown) => z.object({ idempotencyKey: ID }).parse(data))
  .handler(async ({ data, context }): Promise<RequestResult> =>
    requestCall(context.supabase, "request_personal_deletion", {
      _idempotency_key: data.idempotencyKey,
    }),
  );

export const requestCustomerTermination = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data: unknown) => z.object({ orgId: ID, idempotencyKey: ID }).parse(data))
  .handler(async ({ data, context }): Promise<RequestResult> =>
    requestCall(context.supabase, "request_customer_termination", {
      _org: data.orgId,
      _idempotency_key: data.idempotencyKey,
    }),
  );

export const cancelPrivacyRequest = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data: unknown) => z.object({ requestId: ID }).parse(data))
  .handler(async ({ data, context }): Promise<RequestResult> =>
    requestCall(context.supabase, "cancel_privacy_request", { _request: data.requestId }),
  );
