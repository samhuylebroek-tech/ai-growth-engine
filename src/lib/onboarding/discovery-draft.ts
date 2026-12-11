import { DISCOVERY_FIELDS, type DiscoveryFact } from "@/lib/discovery";
import type { ProfileLike } from "@/lib/business-understanding";

export type OriginalFactSource = {
  id: string;
  value: string;
  source_type: string;
  source_ref: string | null;
};
export type ConfirmedDiscoveryFact = DiscoveryFact & {
  accepted: true;
  original: OriginalFactSource | null;
};
export type DiscoveryFactRow = {
  id: string;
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

/** Keep unchanged provenance; a changed value becomes a new user correction, never a rewritten source. */
export function discoverySource(fact: DiscoveryFact & { original?: OriginalFactSource | null }) {
  if (fact.original && fact.original.value === fact.value)
    return {
      source_type: fact.original.source_type,
      source_ref: fact.original.source_ref,
    };
  if (fact.original)
    return {
      source_type: "user",
      source_ref: `Customer correction of fact ${fact.original.id}`,
    };
  return {
    source_type: fact.source
      ? fact.provenance === "assumption"
        ? "ai_assumption"
        : "website"
      : "user",
    source_ref: fact.source || "Customer confirmation",
  };
}

/**
 * Restore every confirmed discovery field when the basics editor reopens. Profile columns win;
 * fields that live only as business facts retain their original identity and provenance so an
 * unchanged save cannot rename a document/external source and a changed save can add a correction.
 */
export function confirmedDiscoveryFacts(
  profile: ProfileLike | undefined,
  facts: readonly DiscoveryFactRow[],
): ConfirmedDiscoveryFact[] {
  const restored: ConfirmedDiscoveryFact[] = [];
  for (const field of DISCOVERY_FIELDS) {
    if (PROFILE_FIELDS.has(field.key)) {
      const value = text(profile?.[field.key as keyof NonNullable<ProfileLike>]);
      if (value)
        restored.push({
          key: field.key,
          value,
          confidence: 1,
          source: "",
          provenance: "extracted",
          accepted: true,
          original: null,
        });
      continue;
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
    if (fact)
      restored.push({
        key: field.key,
        value: fact.value.trim(),
        confidence: fact.confidence ?? 1,
        source: /^https?:\/\//i.test(fact.source_ref ?? "") ? (fact.source_ref ?? "") : "",
        provenance: fact.source_type === "ai_assumption" ? "assumption" : "extracted",
        accepted: true,
        original: {
          id: fact.id,
          value: fact.value.trim(),
          source_type: fact.source_type,
          source_ref: fact.source_ref,
        },
      });
  }
  return restored;
}
