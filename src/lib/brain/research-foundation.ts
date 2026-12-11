import { detectFactConflicts, factTopic, type FactRow } from "@/lib/fact-conflicts";

/** Uses only the verified facts Nova reads, never descriptive profile mirrors or research guesses. */
export const RESEARCH_TOPICS = {
  offering: ["offerings", "offering", "products services", "products", "product sold"],
  audience: [
    "audiences",
    "audience",
    "target audience",
    "target audiences",
    "ideal customer",
    "customer segments",
    "customer needs and problems",
  ],
  region: ["markets", "market", "geographic limits"],
  positioning: ["positioning", "brand positioning", "usps", "unique selling points"],
} as const;

export type ResearchTopic = keyof typeof RESEARCH_TOPICS;
export function researchFoundation(facts: readonly FactRow[], complete: boolean) {
  return (Object.keys(RESEARCH_TOPICS) as ResearchTopic[]).map((key) => {
    const topics: readonly string[] = RESEARCH_TOPICS[key];
    const matching = facts.filter((f) => topics.includes(factTopic(f.key)) && f.value.trim());
    const confirmed = matching.filter((f) => f.verified);
    const pending = matching.filter((f) => !f.verified);
    const conflicting = detectFactConflicts(matching).some((c) => c.confirmedConflict);
    return {
      key,
      confirmed,
      pending,
      conflicting,
      state: conflicting
        ? "review"
        : confirmed.length
          ? "known"
          : pending.length
            ? "review"
            : complete
              ? "missing"
              : "unknown",
    } as const;
  });
}
