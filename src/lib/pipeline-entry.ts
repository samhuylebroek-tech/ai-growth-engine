import { z } from "zod";

/** A sale shortcut needs an exact contact, never a generic fallback to another customer. */
export function pipelineEntry(search: Record<string, unknown>): { contact?: string; sale?: true } {
  const contact = z.guid().safeParse(search["contact"]);
  if (!contact.success) return {};
  return {
    contact: contact.data,
    ...(search["sale"] === true || search["sale"] === "true" ? { sale: true as const } : {}),
  };
}
