import { validatePublicUrl } from "./url";
import { assertPublicHost, dohResolver, type DnsResolver } from "./dns-guard";

export type FetchedPublicPage = { status: number; url: string; body: string; type: string };
export type PublicFetcher = (url: string, init: RequestInit) => Promise<Response>;
const host = (url: URL) =>
  url.hostname
    .toLowerCase()
    .replace(/\.$/, "")
    .replace(/^www\./, "");

/** Bounded read-only fetch. Every redirect stays on the original hostname (www aliases allowed), never downgrades HTTPS. */
export async function fetchPublicPage(
  raw: string,
  accept: string,
  limit = 800000,
  fetcher: PublicFetcher = fetch,
  resolve: DnsResolver = dohResolver,
): Promise<FetchedPublicPage> {
  const initial = validatePublicUrl(raw);
  if (!initial.ok) throw new Error(initial.reason);
  if (!Number.isSafeInteger(limit) || limit < 1 || limit > 2000000)
    throw new Error("Invalid response limit");
  let current = initial.url;
  for (let hop = 0; hop < 4; hop++) {
    const checked = validatePublicUrl(current.toString());
    if (!checked.ok) throw new Error(checked.reason);
    if (
      host(checked.url) !== host(initial.url) ||
      (initial.url.protocol === "https:" && checked.url.protocol !== "https:")
    )
      throw new Error("Website redirect is outside the allowed site");
    await assertPublicHost(checked.url.hostname.replace(/\.$/, ""), resolve);
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 8000);
    try {
      const response = await fetcher(checked.url.toString(), {
        method: "GET",
        redirect: "manual",
        signal: controller.signal,
        cache: "no-store",
        headers: { "user-agent": "AIGrowthEngine-Analyzer/1.0", accept },
      });
      if (response.status >= 300 && response.status < 400) {
        const location = response.headers.get("location");
        await response.body?.cancel();
        if (!location) throw new Error("Bad redirect");
        current = new URL(location, checked.url);
        continue;
      }
      const reader = response.body?.getReader();
      let body = "";
      if (reader && response.ok) {
        const decoder = new TextDecoder();
        let size = 0;
        try {
          while (size < limit) {
            const chunk = await reader.read();
            if (chunk.done) break;
            const bounded = chunk.value.subarray(0, limit - size);
            size += bounded.byteLength;
            body += decoder.decode(bounded, { stream: true });
          }
          body += decoder.decode();
        } finally {
          await reader.cancel();
        }
      } else if (reader) await reader.cancel();
      return {
        status: response.status,
        url: checked.url.toString(),
        body,
        type: response.headers.get("content-type") ?? "",
      };
    } finally {
      clearTimeout(timeout);
    }
  }
  throw new Error("Too many redirects");
}
