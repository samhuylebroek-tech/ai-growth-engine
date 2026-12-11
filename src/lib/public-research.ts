import { z } from "zod";
import { validatePublicUrl } from "@/lib/security/url";

/** Only these explicitly supplied public search settings are sent to the provider. */
export const publicResearchQuery = z.string().trim().min(3).max(300);
export const publicResearchCountry = z.enum(["BE", "NL", "FR", "DE", "GB", "US"]);
export type PublicResearchCountry = z.infer<typeof publicResearchCountry>;
export type PublicResearch = {
  query: string;
  searchedAt: string;
  country?: PublicResearchCountry;
  sources: { ref: string; title: string; url: string; excerpt: string }[];
};
const responseSchema = z.object({
  success: z.literal(true),
  data: z.object({
    web: z
      .array(
        z.object({
          url: z.string(),
          title: z.string().optional(),
          description: z.string().optional(),
        }),
      )
      .max(100)
      .optional()
      .default([]),
  }),
});

export function parsePublicResearch(
  raw: unknown,
  query: string,
  searchedAt: string,
  country?: PublicResearchCountry,
): PublicResearch {
  const data = responseSchema.parse(raw);
  const checkedCountry = country ? publicResearchCountry.parse(country) : undefined;
  const seen = new Set<string>();
  const sources: PublicResearch["sources"] = [];
  for (const row of data.data.web) {
    const checked = validatePublicUrl(row.url);
    if (!checked.ok || checked.url.protocol !== "https:" || row.url.length > 500) continue;
    const url = checked.url.toString();
    if (seen.has(url)) continue;
    seen.add(url);
    sources.push({
      ref: `R${sources.length + 1}`,
      url,
      title: (row.title?.trim() || checked.url.hostname).slice(0, 200),
      excerpt: (row.description ?? "").slice(0, 1000),
    });
    if (sources.length === 5) break;
  }
  return {
    query: publicResearchQuery.parse(query),
    searchedAt,
    ...(checkedCountry ? { country: checkedCountry } : {}),
    sources,
  };
}

export function researchContext(research: PublicResearch): string {
  return JSON.stringify({
    ...research,
    evidenceClass: "external search excerpts, not verified business facts",
    limitation:
      "Search excerpts only. Full pages not read. Search time is not publication time; relevance and freshness are unverified. A country filter guides retrieval but does not prove that a source is geographically relevant.",
  });
}
const plain = (text: string) => text.replace(/[\\[\]<>*_`#\r\n]/g, " ");
/** Server-owned source register survives conversation reload and paid recovery. */
export function researchReceipt(
  research: PublicResearch,
  labels = {
    title: "Public web sources",
    empty: "No public sources found",
    limitation: "Search excerpts only; not independently verified.",
  },
): string {
  return `\n\n---\n\n<!-- upnova-public-research -->\n### ${plain(labels.title)}\n\n${plain(research.query)} · ${research.searchedAt}${research.country ? ` · ${research.country}` : ""}\n\n${research.sources.length ? research.sources.map((s) => `- ${s.ref}: [${plain(s.title)}](<${s.url.replace(/[<>]/g, "")}>)`).join("\n") : plain(labels.empty)}\n\n${plain(labels.limitation)}`;
}
