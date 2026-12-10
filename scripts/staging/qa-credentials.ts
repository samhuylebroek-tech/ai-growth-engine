// Email domain alone is not proof of an explicitly marked QA account.
export function verifyMarkedQaCredentials(
  env: Record<string, string | undefined>,
  markedEmails: string[],
) {
  const allowed = new Set(markedEmails.map((e) => e.toLowerCase()));
  const keys = Object.keys(env).filter((k) => /^QA_.+_EMAIL$/.test(k));
  if (!keys.length) throw new Error("Normal QA credentials are missing");
  for (const key of keys) {
    const email = env[key]?.toLowerCase();
    if (!email || !allowed.has(email))
      throw new Error(
        "A supplied QA identity is not an existing explicitly marked staging account",
      );
    if (!env[key.replace(/_EMAIL$/, "_PASSWORD")])
      throw new Error("Normal QA credentials are incomplete");
  }
  return keys.length;
}
