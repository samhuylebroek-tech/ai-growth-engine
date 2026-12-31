import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/integrations/supabase/types";
import { readBusinessDomains, renderBusinessContext } from "./business-context";
import { quoteUntrusted } from "./upload";

type DB = SupabaseClient<Database>;
export type WorkspaceScope = { orgId: string; workspaceId: string };

export async function requireWorkspace(sb: DB, scope: WorkspaceScope) {
  const result = await sb
    .from("workspaces")
    .select("id,org_id,name,kind")
    .eq("id", scope.workspaceId)
    .eq("org_id", scope.orgId)
    .maybeSingle();
  if (result.error || !result.data) throw new Error("Workspace not found.");
  return result.data;
}

export async function readConversation(sb: DB, scope: WorkspaceScope, id: string, userId: string) {
  const result = await sb
    .from("conversations")
    .select("id")
    .eq("id", id)
    .eq("org_id", scope.orgId)
    .eq("workspace_id", scope.workspaceId)
    .eq("user_id", userId)
    .maybeSingle();
  if (result.error || !result.data) throw new Error("Conversation not found in this workspace.");
  // One extra row tells the prompt packer that older messages exist. Never silently drop them.
  const history = await sb
    .from("messages")
    .select("role,content")
    .eq("conversation_id", id)
    .eq("org_id", scope.orgId)
    .order("created_at", { ascending: false })
    .limit(13);
  if (history.error) throw new Error("Could not read conversation.");
  const messages = history.data ?? [];
  return { messages, olderMessagesExist: messages.length > 12 };
}

export async function readDocument(sb: DB, scope: WorkspaceScope, id: string) {
  await requireWorkspace(sb, scope);
  const result = await sb
    .from("documents")
    .select("*")
    .eq("id", id)
    .eq("org_id", scope.orgId)
    .eq("workspace_id", scope.workspaceId)
    .maybeSingle();
  if (
    result.error ||
    !result.data ||
    !result.data.storage_path.startsWith(`${scope.orgId}/${scope.workspaceId}/`)
  )
    throw new Error("Document not found in this workspace.");
  return result.data;
}

/** Refetch the exact selected answer and authorize its private parent before using paid AI advice. */
export async function readStrategyAnalysis(
  sb: DB,
  scope: WorkspaceScope,
  messageId: string,
  userId: string,
) {
  const message = await sb
    .from("messages")
    .select("id,conversation_id,role")
    .eq("id", messageId)
    .eq("org_id", scope.orgId)
    .eq("role", "assistant")
    .maybeSingle();
  if (message.error || !message.data) throw new Error("Selected analysis is unavailable.");
  const parent = await sb
    .from("conversations")
    .select("id")
    .eq("id", message.data.conversation_id)
    .eq("org_id", scope.orgId)
    .eq("workspace_id", scope.workspaceId)
    .eq("user_id", userId)
    .maybeSingle();
  if (parent.error || !parent.data)
    throw new Error("Selected analysis is unavailable in this workspace.");
  const answer = await sb
    .from("messages")
    .select("id,content")
    .eq("id", messageId)
    .eq("org_id", scope.orgId)
    .eq("conversation_id", parent.data.id)
    .eq("role", "assistant")
    .maybeSingle();
  if (answer.error || !answer.data || !answer.data.content.trim())
    throw new Error("Selected analysis is unavailable.");
  return {
    id: answer.data.id,
    text: analysisExcerpt(answer.data.content),
    truncated: answer.data.content.length > 6000,
  };
}

/** Keep the recorded public source register when a long analysis must be shortened. */
function analysisExcerpt(content: string) {
  if (content.length <= 6000) return content;
  const marker = Math.max(
    content.lastIndexOf("\n\n<!-- upnova-public-research -->"),
    content.lastIndexOf("\n\n### Public web sources / Publieke webbronnen / Sources web publiques"),
  );
  if (marker < 0) return content.slice(0, 6000);
  const register = content.slice(marker, marker + 4500);
  const note = "\n\n[Analysis shortened; source register excerpt retained]\n";
  return content.slice(0, 6000 - register.length - note.length) + note + register;
}

/**
 * Unified business context for every AI surface: explicit org/workspace scope on every read,
 * evidence-classified sections, fail-closed on read errors, hard-capped at BUSINESS_CONTEXT_LIMIT.
 */
export async function workspaceContext(
  sb: DB,
  scope: WorkspaceScope,
  options: { now?: Date; focus?: readonly string[]; limit?: number } = {},
) {
  const workspace = await requireWorkspace(sb, scope);
  const domains = await readBusinessDomains(sb, scope, workspace);
  return renderBusinessContext(
    domains,
    options.now ?? new Date(),
    options.focus ?? [],
    options.limit,
  );
}
