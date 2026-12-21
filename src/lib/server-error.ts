import { translateServerMessage } from "@/lib/i18n/server-messages";
import { readLocale } from "@/lib/i18n";
import { translate, type MessageKey } from "@/lib/i18n/messages";
import { limitAware } from "@/lib/rate-limit";

/** A server refusal in the interface language (rate limits and known refusals); other messages pass through unchanged. */
export function serverErrorText(message: string): string {
  const locale = readLocale();
  const limited = limitAware(message, (key, vars) => translate(locale, key as MessageKey, vars));
  return limited === message ? (translateServerMessage(message, locale) ?? message) : limited;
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

/**
 * Text for a caught failure. A database refusal (it carries a code and details) is technical English, so the
 * screen's own translated sentence is shown and the detail goes to the console; a server-function message is
 * already written for the customer and only gets its known refusals translated.
 */
export function caughtErrorText(error: unknown, fallback: string): string {
  if (error && typeof error === "object" && "code" in error && "details" in error) {
    const message = (error as { message?: unknown }).message;
    console.error(`[action failed] ${typeof message === "string" ? message : "database error"}`);
    return fallback;
  }
  return error instanceof Error && error.message ? serverErrorText(error.message) : fallback;
}
