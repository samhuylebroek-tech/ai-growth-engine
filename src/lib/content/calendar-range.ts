export type CalendarView = "day" | "week" | "month";

/** Monday-first visible days for a calendar view around the cursor date. */
export function calendarDays(view: CalendarView, cursor: Date): Date[] {
  const base = new Date(cursor.getFullYear(), cursor.getMonth(), cursor.getDate());
  if (view === "day") return [base];
  const start = view === "week" ? new Date(base) : new Date(base.getFullYear(), base.getMonth(), 1);
  start.setDate(start.getDate() - ((start.getDay() + 6) % 7));
  const n = view === "week" ? 7 : 42;
  return Array.from({ length: n }, (_, i) => {
    const d = new Date(start);
    d.setDate(start.getDate() + i);
    return d;
  });
}

/** Moves the cursor by one step of the view. */
export function shiftCursor(view: CalendarView, cursor: Date, n: number): Date {
  if (view === "month") return new Date(cursor.getFullYear(), cursor.getMonth() + n, 1);
  const d = new Date(cursor.getFullYear(), cursor.getMonth(), cursor.getDate());
  d.setDate(d.getDate() + n * (view === "week" ? 7 : 1));
  return d;
}
