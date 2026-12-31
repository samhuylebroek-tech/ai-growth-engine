import { DISCOVERY_FIELDS } from "@/lib/discovery";
import { QUESTIONS } from "@/lib/onboarding/questions";
import { MESSAGES, type MessageKey } from "@/lib/i18n/messages";

const norm = (key: string) => key.trim().toLowerCase();
const KNOWN = new Map<string, string>([
  ...DISCOVERY_FIELDS.map((f) => [norm(f.label), `account.field.${f.key}`] as const),
  ...QUESTIONS.map((q) => [norm(q.key), `ob.q.${q.id}.label`] as const),
]);

/**
 * Stored fact keys stay English and stable; the screen shows the standard ones in the chosen language.
 * A key a customer or a document introduced has no translation and is shown as written.
 */
export function factKeyMessage(key: string): MessageKey | null {
  const message = KNOWN.get(norm(key));
  return message && message in MESSAGES.en ? (message as MessageKey) : null;
}
export function factKeyLabel(key: string, t: (k: MessageKey) => string): string {
  const message = factKeyMessage(key);
  return message ? t(message) : key;
}
