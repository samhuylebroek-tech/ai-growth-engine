import { getCookie, getRequestHeader } from "@tanstack/react-start/server";
import { resolveLocale, type Locale } from "@/lib/i18n/messages";

/** Interface language of the current request; the cookie name matches LOCALE_COOKIE in `i18n/index.tsx`. */
export function requestLocale(): Locale {
  return resolveLocale(getCookie("ago_lang"), getRequestHeader("accept-language"));
}
