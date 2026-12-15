// Company brain overview (pure, no AI, no credits): one line per knowledge section with what Upnova knows,
// where it came from and what is missing. It reads the same profile, business facts and workspace records that
// Nova's context reader uses, so the brain and Nova never disagree. Provenance is never upgraded:
// profile fields and verified facts are "confirmed", unverified website/document/external facts are "external",
// unverified AI assumptions are "ai". "Missing" is only said after a complete read; otherwise "unknown".
import { factTopic, type FactRow } from "@/lib/fact-conflicts";
import type { ProfileLike } from "@/lib/business-understanding";

export type BrainSectionKey =
  | "profile"
  | "offerings"
  | "audiences"
  | "icp"
  | "region"
  | "market"
  | "competitors"
  | "website"
  | "documents"
  | "goals"
  | "facts";
export type BrainState = "known" | "review" | "missing" | "unknown";
export type Provenance = { confirmed: number; external: number; ai: number };
export type BrainSection = {
  key: BrainSectionKey;
  state: BrainState;
  provenance: Provenance;
  records: number;
};
/** Record counts read under the caller's RLS; null = could not be read (never treated as zero). */
export type BrainCounts = {
  documents: number | null;
  competitors: number | null;
  goals: number | null;
  websiteChecks: number | null;
};

type Spec = {
  key: BrainSectionKey;
  fields: readonly (keyof NonNullable<ProfileLike>)[];
  topics: readonly string[];
  count?: keyof BrainCounts;
};
export const BRAIN_SECTIONS: readonly Spec[] = [
  {
    key: "profile",
    fields: ["description", "industry", "business_model"],
    topics: [
      "company identity",
      "description",
      "business description",
      "industry",
      "business model",
    ],
  },
  {
    key: "offerings",
    fields: ["offerings"],
    topics: [
      "offerings",
      "offering",
      "products services",
      "product",
      "products",
      "product sold",
      "current pricing",
    ],
  },
  {
    key: "audiences",
    fields: ["audiences"],
    topics: [
      "audiences",
      "audience",
      "target audience",
      "target audiences",
      "customer segments",
      "customer type",
    ],
  },
  {
    key: "icp",
    fields: [],
    topics: ["ideal customer", "customer needs and problems", "who decides on a purchase"],
  },
  { key: "region", fields: ["markets"], topics: ["markets", "market", "geographic limits"] },
  {
    key: "market",
    fields: [],
    topics: [
      "positioning",
      "brand positioning",
      "usps",
      "unique selling points",
      "channels",
      "marketing channels",
      "how customers find the business",
      "tone",
      "tone of voice",
    ],
  },
  { key: "competitors", fields: ["competitors"], topics: ["competitors"], count: "competitors" },
  { key: "website", fields: ["website"], topics: ["website"], count: "websiteChecks" },
  { key: "documents", fields: [], topics: [], count: "documents" },
  {
    key: "goals",
    fields: ["objectives"],
    topics: [
      "desired outcomes",
      "revenue ambition",
      "priority for the next 30 days",
      "time horizon for results",
    ],
    count: "goals",
  },
];

const filled = (v: unknown) =>
  Array.isArray(v)
    ? v.some((x) => String(x ?? "").trim() !== "")
    : typeof v === "string"
      ? v.trim() !== ""
      : v != null;

export function provenanceOf(f: FactRow): keyof Provenance {
  if (f.verified) return "confirmed";
  return f.source_type === "ai_assumption" ? "ai" : "external";
}

function stateOf(p: Provenance, records: number, readable: boolean): BrainState {
  if (p.confirmed > 0 || records > 0) return "known";
  if (p.external > 0 || p.ai > 0) return "review";
  return readable ? "missing" : "unknown";
}

export function brainOverview(
  profile: ProfileLike | undefined,
  facts: readonly FactRow[],
  factsComplete: boolean,
  counts: BrainCounts,
): BrainSection[] {
  const byTopic = new Map<string, FactRow[]>();
  for (const f of facts) {
    const t = factTopic(f.key);
    byTopic.set(t, [...(byTopic.get(t) ?? []), f]);
  }
  const out: BrainSection[] = BRAIN_SECTIONS.map((s) => {
    const p: Provenance = { confirmed: 0, external: 0, ai: 0 };
    for (const field of s.fields) if (profile && filled(profile[field])) p.confirmed++;
    for (const t of s.topics) for (const f of byTopic.get(t) ?? []) p[provenanceOf(f)]++;
    const c = s.count ? counts[s.count] : 0;
    const records = c ?? 0;
    const readable = factsComplete && (s.count ? c !== null : true);
    return { key: s.key, state: stateOf(p, records, readable), provenance: p, records };
  });
  const all: Provenance = { confirmed: 0, external: 0, ai: 0 };
  for (const f of facts) all[provenanceOf(f)]++;
  out.push({
    key: "facts",
    state: stateOf(all, 0, factsComplete),
    provenance: all,
    records: facts.length,
  });
  return out;
}

export const brainProgress = (sections: readonly BrainSection[]) => ({
  known: sections.filter((s) => s.state === "known").length,
  total: sections.length,
});
