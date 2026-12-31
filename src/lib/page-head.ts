import { readLocale } from "@/lib/i18n";
import { BRAND } from "@/lib/brand";
import { translate, type MessageKey } from "@/lib/i18n/messages";

/** Preferred public address of a page; the custom domain is the one address search engines should keep. */
export function canonicalUrl(path: string) {
  return `https://${BRAND.domain}${path === "/" ? "/" : path.replace(/\/+$/, "")}`;
}

export function pageHead(title: string, description: string, path?: string) {
  const fullTitle = title === BRAND.name ? title : `${title} — ${BRAND.name}`;
  return {
    ...(path ? { links: [{ rel: "canonical", href: canonicalUrl(path) }] } : {}),
    meta: [
      ...(path ? [{ property: "og:url", content: canonicalUrl(path) }] : []),
      { title: fullTitle },
      { name: "description", content: description },
      { property: "og:title", content: fullTitle },
      { property: "og:description", content: description },
      { property: "og:type", content: "website" },
      { property: "og:site_name", content: BRAND.name },
      { name: "twitter:card", content: "summary" },
    ],
  };
}

/** Title and description in the interface language (same cookie on server and client; re-read on language change). */
export function localHead(key: string, path?: string) {
  const l = readLocale();
  return pageHead(
    translate(l, `head.${key}.t` as MessageKey),
    translate(l, `head.${key}.d` as MessageKey),
    path,
  );
}
