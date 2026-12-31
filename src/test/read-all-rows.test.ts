import { describe, expect, it } from "vitest";
import { readAllRows } from "@/lib/pagination";

const source = (total: number, cap = 1000) => {
  const all = Array.from({ length: total }, (_, i) => ({ id: i }));
  return (from: number, to: number) =>
    Promise.resolve({ data: all.slice(from, Math.min(to + 1, from + cap)), error: null });
};

describe("readAllRows", () => {
  it("reads past the 1,000-row response cap so totals are complete", async () => {
    const r = await readAllRows(source(2350), 5000);
    expect(r.data).toHaveLength(2350);
    expect(r.count).toBe(2350);
  });
  it("keeps reading when the database returns smaller pages than asked", async () => {
    const r = await readAllRows(source(450, 200), 5000);
    expect(r.data).toHaveLength(450);
  });
  it("reports more rows than the ceiling instead of a silently shortened list", async () => {
    const r = await readAllRows(source(3200), 3000);
    expect(r.count).toBe(3001);
    expect(r.data).toHaveLength(3000);
  });
  it("returns the error of a later page and no partial rows", async () => {
    let calls = 0;
    const r = await readAllRows(async (from, to) => {
      calls += 1;
      return calls === 2
        ? { data: null, error: { message: "down" } }
        : {
            data: Array.from({ length: to - from + 1 }, (_, i) => ({ id: from + i })),
            error: null,
          };
    }, 5000);
    expect(r.error).toEqual({ message: "down" });
    expect(r.data).toBeNull();
  });
});
