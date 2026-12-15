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
