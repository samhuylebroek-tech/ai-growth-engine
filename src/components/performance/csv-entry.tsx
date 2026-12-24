import { useId, useRef, useState } from "react";
import { FileUp, Loader2, Check } from "lucide-react";
import { useI18n } from "@/lib/i18n";
import { useOrg } from "@/lib/org-context";
import { growthDb } from "@/lib/pending-schema";
import {
  parsePerformanceCsv,
  csvMeasurementMatches,
  CSV_MAX_BYTES,
  type CsvValue,
} from "@/lib/performance-csv";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { Metric } from "./data";

type Entry = CsvValue & { key: string; saved: boolean };
export function CsvEntry({ metric, onSaved }: { metric: Metric; onSaved: () => Promise<unknown> }) {
  const o = useOrg();
  const { t, tag } = useI18n();
  const id = useId();
  const generation = useRef(0);
  const [open, setOpen] = useState(false);
  const [entries, setEntries] = useState<Entry[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  async function choose(file: File | undefined) {
    const current = ++generation.current;
    setError("");
    setEntries([]);
    if (!file) return;
    if (file.size > CSV_MAX_BYTES) {
      setError(t("mp.csvInvalid"));
      return;
    }
    try {
      const rows = parsePerformanceCsv(await file.text(), metric.unit);
      if (current === generation.current)
        setEntries(rows.map((row) => ({ ...row, key: crypto.randomUUID(), saved: false })));
    } catch {
      if (current === generation.current) setError(t("mp.csvInvalid"));
    }
  }
  async function save() {
    if (busy || !o.org || !o.workspace || !entries.length) return;
    const scope = { org: o.org.id, workspace: o.workspace.id, metric: metric.id };
    setBusy(true);
    setError("");
    try {
      for (const row of entries.filter((e) => !e.saved)) {
        let rpcError: { message: string } | null = null;
        try {
          const r = await growthDb.rpc("record_measurement", {
            _metric: metric.id,
            _kind: "manual_actual",
            _period_start: row.start,
            _period_end: row.end,
            _value: row.value,
            _note: row.note,
            _source_ref: "User-selected CSV",
            _request: row.key,
            _corrects: null,
          });
          rpcError = r.error;
        } catch {
          rpcError = { message: "transport" };
        }
        // Even a failed response may have committed. Read back only the original business, metric and immutable request.
        const saved = await growthDb
          .from("performance_measurements")
          .select(
            "metric_id,org_id,workspace_id,kind,period_start,period_end,value,request_key,note,source_ref,corrects_id",
          )
          .eq("org_id", scope.org)
          .eq("workspace_id", scope.workspace)
          .eq("metric_id", scope.metric)
          .eq("request_key", row.key)
          .maybeSingle();
        if (saved.error || !saved.data || !csvMeasurementMatches(saved.data, scope, row, row.key)) {
          setError(
            t(
              rpcError?.message.includes("already exists for this period")
                ? "mp.csvConflict"
                : "mp.csvFailed",
            ),
          );
          break;
        }
        setEntries((all) => all.map((e) => (e.key === row.key ? { ...e, saved: true } : e)));
      }
      await onSaved();
    } catch {
      setError(t("mp.csvFailed"));
    } finally {
      setBusy(false);
    }
  }
  return (
    <section className="border-y border-border py-4">
      <Button
        variant="outline"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-controls={`${id}-csv`}
        disabled={busy}
      >
        <FileUp />
        {t("mp.csvTitle")}
      </Button>
      {open && (
        <div id={`${id}-csv`} className="mt-4 space-y-4">
          <p className="text-sm text-muted-foreground">{t("mp.csvIntro")}</p>
          <Label htmlFor={`${id}-file`}>{t("mp.csvFile")}</Label>
          <Input
            id={`${id}-file`}
            type="file"
            accept=".csv,text/csv"
            disabled={busy}
            onChange={(e) => void choose(e.target.files?.[0])}
          />
          {error && (
            <p role="alert" className="text-sm text-destructive">
              {error}
            </p>
          )}
          {!!entries.length && (
            <>
              <div className="max-h-80 overflow-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-border text-left">
                      <th className="py-2">{t("performance.month")}</th>
                      <th>{t("performance.value")}</th>
                      <th>{t("performance.note")}</th>
                      <th>{t("mp.csvStatus")}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {entries.map((row) => (
                      <tr key={row.key} className="border-b border-border">
                        <td className="py-2">{row.month}</td>
                        <td className="tabular-nums">
                          {new Intl.NumberFormat(tag, { maximumFractionDigits: 6 }).format(
                            row.value,
                          )}
                        </td>
                        <td className="max-w-64 whitespace-pre-wrap break-words px-2">
                          {row.note}
                        </td>
                        <td>
                          {row.saved ? (
                            <span className="flex items-center gap-1 text-success">
                              <Check className="h-3 w-3" />
                              {t("mp.csvSaved")}
                            </span>
                          ) : (
                            t("mp.csvPending")
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <p role="status" className="text-sm text-muted-foreground">
                {t("mp.csvProgress", {
                  n: entries.filter((e) => e.saved).length,
                  total: entries.length,
                })}
              </p>
              <Button onClick={() => void save()} disabled={busy || entries.every((e) => e.saved)}>
                {busy && <Loader2 className="animate-spin" />}
                {t(busy ? "performance.saving" : "mp.csvSave")}
              </Button>
            </>
          )}
        </div>
      )}
    </section>
  );
}
