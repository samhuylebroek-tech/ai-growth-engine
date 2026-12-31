/** Stable ID keyset traversal. A captured creation watermark excludes later inserts.
 * Callers must keep tenant predicates on every page and fail closed on any error.
 */
export type CursorRow = { id: string };
export async function collectPages<T extends CursorRow>(
  fetchPage: (
    cursor: string | undefined,
    size: number,
  ) => Promise<{ data: T[] | null; error: unknown }>,
  size = 500,
): Promise<T[]> {
  if (!Number.isInteger(size) || size < 1 || size > 1000) throw new Error("Invalid page size");
  const rows: T[] = [];
  let cursor: string | undefined;
  for (;;) {
    const result = await fetchPage(cursor, size);
    if (result.error) throw result.error;
    if (!result.data) throw new Error("A work page could not be read");
    if (result.data.length === 0) return rows;
    for (const row of result.data) {
      if (cursor !== undefined && row.id <= cursor) throw new Error("Non-advancing work cursor");
      rows.push(row);
      cursor = row.id;
    }
    // Continue even after a short page: the provider may enforce a smaller cap.
  }
}
export function pageSlice<T>(rows: T[], requestedPage: number, size = 50) {
  const pages = Math.max(1, Math.ceil(rows.length / size));
  const page = Math.max(1, Math.min(pages, requestedPage));
  return { rows: rows.slice((page - 1) * size, page * size), page, pages, total: rows.length };
}

/** Rows the database returns for one request at most; a list read without paging silently stops here. */
export const RESPONSE_ROW_CAP = 1000;

/**
 * Reads every matching row in offset pages, for figures that are summed or counted. The caller's query must end
 * its order with a unique column (normally `id`) so pages do not overlap. The result has the same shape as one
 * read: `count` is the number of rows actually read, or `max + 1` when more than `max` exist, so existing
 * "too many to show reliably" checks keep working and a total is never computed from a truncated list.
 */
export async function readAllRows<T, E>(
  page: (from: number, to: number) => PromiseLike<{ data: T[] | null; error: E | null }>,
  max: number,
): Promise<{ data: T[] | null; error: E | null; count: number | null }> {
  const rows: T[] = [];
  while (rows.length <= max) {
    const result = await page(rows.length, rows.length + RESPONSE_ROW_CAP - 1);
    if (result.error) return { data: null, error: result.error, count: null };
    const got = result.data ?? [];
    if (got.length === 0) return { data: rows, error: null, count: rows.length };
    for (const row of got) rows.push(row);
  }
  return { data: rows.slice(0, max), error: null, count: max + 1 };
}
