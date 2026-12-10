import { DISCOVERY_FIELDS, type DiscoveryFact } from "@/lib/discovery";
import type { ProfileLike } from "@/lib/business-understanding";

export type ConfirmedDiscoveryFact = DiscoveryFact & { accepted: true };
export type DiscoveryFactRow = {
  key: string;
  value: string;
  source_type: string;
  source_ref: string | null;
  confidence: number | null;
  verified: boolean;
  created_at?: string | null;
};

const PROFILE_FIELDS = new Set([
  "description",
  "industry",
  "business_model",
  "offerings",
  "audiences",
  "markets",
  "competitors",
]);

const text = (value: unknown) =>
  Array.isArray(value)
    ? value
        .filter((item): item is string => typeof item === "string")
        .map((item) => item.trim())
        .filter(Boolean)
        .join("\n")
    : typeof value === "string"
      ? value.trim()
      : "";

/**
 * Restore every confirmed discovery field when the basics editor reopens. Profile columns win;
 * fields that live only as business facts (positioning, tone, USPs, channels and identity) are
 * restored from the newest confirmed fact. Unverified source/AI claims are never silently accepted.
 */
export function confirmedDiscoveryFacts(
  profile: ProfileLike | undefined,
  facts: readonly DiscoveryFactRow[],
): ConfirmedDiscoveryFact[] {
  return DISCOVERY_FIELDS.flatMap((field) => {
    if (PROFILE_FIELDS.has(field.key)) {
      const value = text(profile?.[field.key as keyof NonNullable<ProfileLike>]);
      return value
        ? [
            {
              key: field.key,
              value,
              confidence: 1,
              source: "",
              provenance: "extracted" as const,
              accepted: true as const,
            },
          ]
        : [];
    }
    const names = new Set([field.key, field.label].map((name) => name.trim().toLowerCase()));
    const fact = [...facts]
      .filter(
        (candidate) =>
          candidate.verified &&
          names.has(candidate.key.trim().toLowerCase()) &&
          !!candidate.value.trim(),
      )
      .sort((a, b) => (b.created_at ?? "").localeCompare(a.created_at ?? ""))[0];
    return fact
      ? [
          {
            key: field.key,
            value: fact.value.trim(),
            confidence: fact.confidence ?? 1,
            source: /^https?:\/\//i.test(fact.source_ref ?? "") ? (fact.source_ref ?? "") : "",
            provenance:
              fact.source_type === "ai_assumption"
                ? ("assumption" as const)
                : ("extracted" as const),
            accepted: true as const,
          },
        ]
      : [];
  });
}
