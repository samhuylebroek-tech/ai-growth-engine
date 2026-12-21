/** An empty website is allowed; anything else must be a real web address (https added when left out). */
export function normalWebsite(input: string): string | null {
  const raw = input.trim();
  if (!raw) return "";
  if (/\s/.test(raw)) return null;
  try {
    const url = new URL(/^https?:\/\//i.test(raw) ? raw : `https://${raw}`);
    return /^[^.]+(\.[^.]+)+$/.test(url.hostname) ? url.toString().replace(/\/$/, "") : null;
  } catch {
    return null;
  }
}
