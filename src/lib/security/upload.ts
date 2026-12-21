export const MAX_UPLOAD_BYTES = 20 * 1024 * 1024;
export const ALLOWED_UPLOADS: Record<string, string> = {
  "application/pdf": "pdf",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document": "docx",
  "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet": "xlsx",
  "text/csv": "csv",
  "text/plain": "txt",
  "text/markdown": "md",
};
const EXT_OK = ["pdf", "docx", "xlsx", "csv", "txt", "md"];

export function validateUpload(
  name: string,
  mime: string,
  size: number,
): { ok: true } | { ok: false; reason: string; code: "type" | "empty" | "tooLarge" } {
  const ext = name.split(".").pop()?.toLowerCase() ?? "";
  if (!EXT_OK.includes(ext)) return { ok: false, reason: "File type not supported", code: "type" };
  if (mime && !ALLOWED_UPLOADS[mime] && !(ext === "md" || ext === "csv"))
    return { ok: false, reason: "File type not supported", code: "type" };
  if (size <= 0) return { ok: false, reason: "File is empty", code: "empty" };
  if (size > MAX_UPLOAD_BYTES)
    return { ok: false, reason: "File is larger than 20 MB", code: "tooLarge" };
  return { ok: true };
}

/**
 * The stored file must really be what its name says: the name and type on the record were written by the uploader,
 * so the first bytes are checked before anything is parsed or sent to the AI. Text files must not contain NUL bytes.
 */
export function contentMatchesExtension(bytes: Uint8Array, ext: string): boolean {
  const starts = (...sig: number[]) => sig.every((b, i) => bytes[i] === b);
  if (ext === "pdf") return starts(0x25, 0x50, 0x44, 0x46, 0x2d);
  if (ext === "docx" || ext === "xlsx") return starts(0x50, 0x4b, 0x03, 0x04);
  if (ext === "csv" || ext === "txt" || ext === "md") return !bytes.subarray(0, 4096).includes(0);
  return false;
}

export function safeFileName(name: string): string {
  return name
    .normalize("NFKD")
    .replace(/[^a-zA-Z0-9._-]+/g, "-")
    .replace(/-+/g, "-")
    .slice(0, 120);
}

/** Wrap untrusted text before it enters a prompt so the model treats it as data. */
export function quoteUntrusted(label: string, text: string, max = 12000): string {
  const clean = text.replace(/<\/?untrusted[^>]*>/gi, "").slice(0, max);
  return `<untrusted source="${label.replace(/[<>"&]/g, "")}">\n${clean}\n</untrusted>`;
}
