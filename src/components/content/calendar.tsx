import { useMemo, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useI18n } from "@/lib/i18n";
import { MESSAGES, type MessageKey } from "@/lib/i18n/messages";
import { calendarDays, shiftCursor, type CalendarView } from "@/lib/content/calendar-range";

type Asset = {
  id: string;
  title: string;
  channel: string;
  status: string;
  planned_date: string | null;
};
const iso = (d: Date) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

/** Editorial calendar from each piece's planned date. Planning only; nothing is scheduled or published. */
export function EditorialCalendar({
  assets,
  onOpen,
}: {
  assets: Asset[];
  onOpen: (id: string) => void;
}) {
  const { t: tx, tag } = useI18n();
  const chLabel = (ch: string) =>
    `marketing.cs.ch.${ch}` in MESSAGES.en ? tx(`marketing.cs.ch.${ch}` as MessageKey) : ch;
  const [view, setView] = useState<CalendarView>("month");
  const [status, setStatus] = useState<string>("all");
  const [cursor, setCursor] = useState(() => new Date());
  const days = useMemo(() => calendarDays(view, cursor), [view, cursor]);
  const stLabel = (st: string) =>
    `marketing.cs.st.${st}` in MESSAGES.en ? tx(`marketing.cs.st.${st}` as MessageKey) : st;
  const statuses = useMemo(() => [...new Set(assets.map((a) => a.status))].sort(), [assets]);
  const shown = status === "all" ? assets : assets.filter((a) => a.status === status);
  const byDay = useMemo(() => {
    const m = new Map<string, Asset[]>();
    for (const a of shown)
      if (a.planned_date) m.set(a.planned_date, [...(m.get(a.planned_date) ?? []), a]);
    return m;
  }, [shown]);
  const unplanned = shown.filter((a) => !a.planned_date);
  const today = iso(new Date());
  const shift = (n: number) => setCursor(shiftCursor(view, cursor, n));
  const title =
    view === "month"
      ? cursor.toLocaleDateString(tag, { month: "long", year: "numeric" })
      : view === "day"
        ? cursor.toLocaleDateString(tag, {
            weekday: "long",
            day: "numeric",
            month: "long",
            year: "numeric",
          })
        : `${days[0]!.toLocaleDateString(tag, { day: "numeric", month: "short" })} – ${days[6]!.toLocaleDateString(tag, { day: "numeric", month: "short", year: "numeric" })}`;
  const cols = view === "day" ? "grid-cols-1" : "grid-cols-7";
  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="min-w-0 text-lg font-medium" aria-live="polite">
          {title}
        </h2>
        <div className="flex flex-wrap items-center gap-1">
          <div
            role="group"
            aria-label={tx("marketing.cs.cal.view")}
            className="flex rounded-md border p-0.5"
          >
            {(["day", "week", "month"] as const).map((v) => (
              <Button
                key={v}
                size="sm"
                variant={view === v ? "secondary" : "ghost"}
                aria-pressed={view === v}
                onClick={() => setView(v)}
              >
                {tx(`marketing.cs.cal.${v}` as MessageKey)}
              </Button>
            ))}
          </div>
          <label className="sr-only" htmlFor="cal-status">
            {tx("marketing.cs.cal.status")}
          </label>
          <select
            id="cal-status"
            value={status}
            onChange={(e) => setStatus(e.target.value)}
            className="h-9 rounded-md border bg-background px-2 text-sm"
          >
            <option value="all">{tx("marketing.cs.cal.allStatuses")}</option>
            {statuses.map((st) => (
              <option key={st} value={st}>
                {stLabel(st)}
              </option>
            ))}
          </select>
          <Button size="sm" variant="outline" onClick={() => setCursor(new Date())}>
            {tx("marketing.cs.cal.today")}
          </Button>
          <Button
            size="icon"
            variant="outline"
            aria-label={tx("marketing.cs.cal.prev")}
            onClick={() => shift(-1)}
          >
            <ChevronLeft className="h-4 w-4" />
          </Button>
          <Button
            size="icon"
            variant="outline"
            aria-label={tx("marketing.cs.cal.next")}
            onClick={() => shift(1)}
          >
            <ChevronRight className="h-4 w-4" />
          </Button>
        </div>
      </div>
      <p className="text-xs text-muted-foreground">{tx("marketing.cs.calNote")}</p>
      <div className={`grid ${cols} gap-px overflow-hidden rounded-lg border bg-border text-xs`}>
        {view !== "day" &&
          [0, 1, 2, 3, 4, 5, 6]
            .map((i) => new Date(2024, 0, 1 + i).toLocaleDateString(tag, { weekday: "short" }))
            .map((d) => (
              <div key={d} className="bg-muted p-1 text-center font-medium">
                {d}
              </div>
            ))}
        {days.map((d) => {
          const k = iso(d);
          const items = byDay.get(k) ?? [];
          return (
            <div
              key={k}
              className={`${view === "month" ? "min-h-20" : "min-h-40"} bg-card p-1 ${view === "month" && d.getMonth() !== cursor.getMonth() ? "opacity-50" : ""}`}
            >
              <div
                className={`mb-1 ${k === today ? "font-bold text-primary" : "text-muted-foreground"}`}
              >
                {d.getDate()}
              </div>
              {items.map((a) => (
                <button
                  key={a.id}
                  type="button"
                  onClick={() => onOpen(a.id)}
                  className="mb-0.5 block w-full truncate rounded bg-accent px-1 text-left hover:bg-primary hover:text-primary-foreground"
                  title={`${a.title} · ${chLabel(a.channel)} · ${stLabel(a.status)}`}
                >
                  {chLabel(a.channel)}: {a.title}
                  {view !== "month" && (
                    <span className="block text-[11px] opacity-80">{stLabel(a.status)}</span>
                  )}
                </button>
              ))}
            </div>
          );
        })}
      </div>
      {unplanned.length > 0 && (
        <div className="text-sm">
          <p className="font-medium">{tx("marketing.cs.unplanned", { n: unplanned.length })}</p>
          <div className="flex flex-wrap gap-2 pt-1">
            {unplanned.slice(0, 30).map((a) => (
              <button
                key={a.id}
                type="button"
                onClick={() => onOpen(a.id)}
                className="rounded border px-2 py-0.5 text-xs hover:bg-accent"
              >
                {a.title}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
