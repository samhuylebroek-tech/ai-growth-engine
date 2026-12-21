import { canonicalUrl } from "@/lib/page-head";

// Public pages only; signed-in screens, sign-in and password recovery are never listed.
export const SITEMAP_PATHS = [
  "/",
  "/features",
  "/how-it-works",
  "/cases",
  "/pricing",
  "/security",
  "/sectors",
  "/privacy",
  "/terms",
  "/cookies",
] as const;

export function sitemapXml(paths: readonly string[] = SITEMAP_PATHS) {
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${paths.map((path) => `  <url><loc>${canonicalUrl(path)}</loc></url>`).join("\n")}
</urlset>
`;
}
