import {
  parsePublicResearch,
  publicResearchCountry,
  publicResearchQuery,
  type PublicResearch,
  type PublicResearchCountry,
} from "./public-research";

/** Fixed provider endpoint: never forwards company context, files, credentials or a caller URL. */
export async function searchPublicWeb(
  query: string,
  country?: PublicResearchCountry,
): Promise<PublicResearch> {
  const safeQuery = publicResearchQuery.parse(query);
  const safeCountry = country ? publicResearchCountry.parse(country) : undefined;
  const key = process.env["FIRECRAWL_API_KEY"];
  const gatewayKey = process.env["LOVABLE_API_KEY"];
  if (!key || !gatewayKey) throw new Error("Public research is not configured.");
  const response = await fetch("https://connector-gateway.lovable.dev/firecrawl/v2/search", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${gatewayKey}`,
      "X-Connection-Api-Key": key,
    },
    body: JSON.stringify({
      query: safeQuery,
      limit: 5,
      ...(safeCountry ? { country: safeCountry } : {}),
    }),
  });
  // Read bounded native data, not scraped instructions or unlimited page bodies.
  const reader = response.body?.getReader();
  if (!reader) throw new Error("Public research returned no response.");
  const chunks: Uint8Array[] = [];
  let size = 0;
  while (true) {
    const next = await reader.read();
    if (next.done) break;
    size += next.value.byteLength;
    if (size > 256_000) {
      await reader.cancel();
      throw new Error("Public research response is too large.");
    }
    chunks.push(next.value);
  }
  const bytes = new Uint8Array(size);
  let offset = 0;
  for (const chunk of chunks) {
    bytes.set(chunk, offset);
    offset += chunk.byteLength;
  }
  const body = new TextDecoder().decode(bytes);
  if (!response.ok) {
    // The provider body is retained server-side for diagnosis, never credentials or the private business context.
    console.error(`Public research failed [${response.status}]: ${body.slice(0, 2000)}`);
    if (response.status === 402)
      throw new Error(
        "Public research stopped because credits are unavailable. Check workspace credits.",
      );
    throw new Error(
      `Public research failed (${response.status}). No AI analysis was started. Check the Firecrawl connection before a new request.`,
    );
  }
  return parsePublicResearch(JSON.parse(body), safeQuery, new Date().toISOString(), safeCountry);
}
