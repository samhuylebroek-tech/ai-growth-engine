import { describe, expect, it } from "vitest";
import { recentConversationHistory } from "@/lib/ai/conversation-history";

describe("Nova conversation history", () => {
  it("keeps the newest correction instead of truncating it at the character cap", () => {
    const result = recentConversationHistory(
      [
        { role: "assistant", content: "Latest correction: keep EUR" },
        { role: "user", content: "long earlier question ".repeat(20) },
        { role: "assistant", content: "Outdated decision: use USD" },
      ],
      180,
    );
    expect(result).toContain("Latest correction: keep EUR");
    expect(result).toContain("Older conversation history omitted");
    expect(result).not.toContain("Outdated decision: use USD");
    expect(result.length).toBeLessThanOrEqual(180);
  });

  it("restores chronological order when complete messages fit", () => {
    const result = recentConversationHistory([
      { role: "assistant", content: "New reply" },
      { role: "user", content: "New question" },
      { role: "assistant", content: "Old reply" },
    ]);
    expect(result.indexOf("Old reply")).toBeLessThan(result.indexOf("New question"));
    expect(result.indexOf("New question")).toBeLessThan(result.indexOf("New reply"));
  });

  it("announces omitted earlier messages even when thirteen short messages fit the character cap", () => {
    const messages = Array.from({ length: 13 }, (_, index) => ({
      role: index % 2 ? "assistant" : "user",
      content: `short-${index}`,
    }));
    const result = recentConversationHistory(messages, 12_000, true);
    expect(result).toContain("Older conversation history omitted");
    expect(result).toContain("short-0");
    expect(result.indexOf("short-12")).toBeLessThan(result.indexOf("short-0"));
  });
});
