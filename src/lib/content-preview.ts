import type { DraftBrief } from "@/lib/content-draft";

export type PreviewKind = "social" | "ad" | "search" | "email" | "post";

/** How a channel is shown to the owner, and which draft type the assistant writes for it. */
export function previewStyle(channel: string): {
  kind: PreviewKind;
  contentType: DraftBrief["contentType"];
} {
  switch (channel) {
    case "ad":
      return { kind: "ad", contentType: "Advertising copy" };
    case "email":
      return { kind: "email", contentType: "Marketing email" };
    case "website":
      return { kind: "search", contentType: "Landing page" };
    case "linkedin":
      return { kind: "post", contentType: "LinkedIn company post" };
    case "blog":
      return { kind: "post", contentType: "Blog article" };
    default:
      return { kind: "social", contentType: "Instagram caption" };
  }
}

/** Owner feedback plus the current text, kept within the brief's 1000-character limit. */
export function feedbackObjective(feedback: string, current: string): string {
  const head = `Rewrite the current text using this feedback from the business owner: ${feedback.trim().slice(0, 400)}`;
  const text = current.trim();
  if (!text) return head.slice(0, 1000);
  const room = 1000 - head.length - 20;
  return `${head}\n\nCurrent text:\n${text.slice(0, Math.max(0, room))}`.slice(0, 1000);
}
