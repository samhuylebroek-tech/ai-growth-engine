import { readLocale } from "@/lib/i18n";
import { translate, type MessageKey } from "@/lib/i18n/messages";
import { limitAware } from "@/lib/rate-limit";

/** A server refusal in the interface language (rate limits and known refusals); other messages pass through unchanged. */
export function serverErrorText(message: string): string {
  const locale = readLocale();
  return limitAware(message, (key, vars) => translate(locale, key as MessageKey, vars));
}

/**
 * Text for a failed save shown to a customer: a known refusal in their language, otherwise one general sentence.
 * Raw database wording is English and technical, so it goes to the console for support instead of the screen.
 */
export function userErrorText(message: string | null | undefined): string {
  const raw = message ?? "";
  const text = serverErrorText(raw);
  if (text !== raw) return text;
  if (raw) console.error(`[save failed] ${raw}`);
  return translate(readLocale(), "pg.actionFailed");
}
