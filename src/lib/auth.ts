export function isRecoveryHash(hash: string): boolean {
  return new URLSearchParams(hash.replace(/^#/, "")).get("type") === "recovery";
}

// Capture only the user's recovery intent before the auth provider removes its callback hash.
// Tokens stay with the auth provider and are never copied into this module.
let pendingRecoveryIntent = false;
export function captureRecoveryIntent(): boolean {
  if (
    typeof window !== "undefined" &&
    window.location.pathname === "/reset-password" &&
    isRecoveryHash(window.location.hash)
  )
    pendingRecoveryIntent = true;
  return pendingRecoveryIntent;
}

export function takeRecoveryIntent(): boolean {
  const intent = captureRecoveryIntent();
  pendingRecoveryIntent = false;
  return intent;
}

captureRecoveryIntent();

// Sign-in failures are shown in the visitor's language and never repeat the provider's own wording, which is
// English and can describe account state. Unknown failures fall back to one general message.
export type AuthErrorKind = "credentials" | "weakPassword" | "unconfirmed" | "tooMany" | "general";

export function authErrorKind(error: unknown): AuthErrorKind {
  const e = (error ?? {}) as { code?: unknown; status?: unknown; name?: unknown };
  const code = typeof e.code === "string" ? e.code : "";
  if (code === "weak_password" || e.name === "AuthWeakPasswordError") return "weakPassword";
  if (code === "invalid_credentials") return "credentials";
  if (code === "email_not_confirmed") return "unconfirmed";
  if (code.startsWith("over_") || e.status === 429) return "tooMany";
  return "general";
}
