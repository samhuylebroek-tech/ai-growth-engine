import { describe, expect, it } from "vitest";
import { calendarDays, shiftCursor } from "@/lib/content/calendar-range";

const iso = (d: Date) => `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;

describe("calendar range", () => {
  it("day view shows exactly the cursor day", () => {
    expect(calendarDays("day", new Date(2026, 11, 9)).map(iso)).toEqual(["2026-12-9"]);
  });
  it("week view starts on Monday and has 7 days", () => {
    const d = calendarDays("week", new Date(2026, 11, 9)); // Wednesday
    expect(d).toHaveLength(7);
    expect(iso(d[0]!)).toBe("2026-12-7");
    expect(iso(d[6]!)).toBe("2026-12-13");
  });
  it("month view covers 6 weeks from the Monday before the 1st", () => {
    const d = calendarDays("month", new Date(2026, 11, 20));
    expect(d).toHaveLength(42);
    expect(iso(d[0]!)).toBe("2026-11-30");
  });
  it("shifts by one view step", () => {
    expect(iso(shiftCursor("week", new Date(2026, 11, 30), 1))).toBe("2027-1-6");
    expect(iso(shiftCursor("day", new Date(2026, 11, 31), 1))).toBe("2027-1-1");
    expect(iso(shiftCursor("month", new Date(2026, 11, 31), -1))).toBe("2026-11-1");
  });
});
