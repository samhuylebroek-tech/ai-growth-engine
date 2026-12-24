export const AUTH_REQUEST_TIMEOUT_MS = 20_000;

/** Our own waiting-time failure; its message is already translated for the visitor. */
export class AuthTimeoutError extends Error {}

/** Stop the waiting state without replaying or cancelling the underlying auth request. */
export async function withAuthTimeout<T>(
  request: Promise<T>,
  message: string,
  timeoutMs = AUTH_REQUEST_TIMEOUT_MS,
): Promise<T> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    return await Promise.race([
      request,
      new Promise<never>((_resolve, reject) => {
        timer = setTimeout(() => reject(new AuthTimeoutError(message)), timeoutMs);
      }),
    ]);
  } finally {
    if (timer) clearTimeout(timer);
  }
}
