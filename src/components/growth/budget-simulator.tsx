import { useId, useState } from "react";
import { ChevronDown, ChevronUp, Calculator } from "lucide-react";
import { budgetScenarios } from "@/lib/budget-scenarios";
import { PLANNING_DAYS, type PlanningDays } from "@/lib/onboarding/entry";
import { useI18n } from "@/lib/i18n";
import type { MessageKey } from "@/lib/i18n/messages";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export function BudgetSimulator() {
  const { t, tag } = useI18n();
  const id = useId();
  const [open, setOpen] = useState(false);
  const [amount, setAmount] = useState("");
  const [currency, setCurrency] = useState("EUR");
  const [days, setDays] = useState<PlanningDays>(90);
  const [cost, setCost] = useState("");
  const [rate, setRate] = useState("");
  const [value, setValue] = useState("");
  const number = (s: string) => (s.trim() ? Number(s) : null);
  const results = amount.trim()
    ? budgetScenarios({
        monthly: Number(amount),
        days,
        costPerEnquiry: number(cost),
        saleRate: number(rate),
        revenuePerSale: number(value),
      })
    : null;
  const money = (n: number | null) =>
    n === null
      ? t("mp.unknown")
      : new Intl.NumberFormat(tag, { style: "currency", currency }).format(n);
  const count = (n: number | null) =>
    n === null
      ? t("mp.unknown")
      : new Intl.NumberFormat(tag, { maximumFractionDigits: 1 }).format(n);
  return (
    <section className="border-y border-border py-5">
      <Button
        variant="ghost"
        className="h-auto w-full justify-between gap-3 whitespace-normal text-left"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-controls={`${id}-model`}
      >
        <span className="flex items-center gap-2">
          <Calculator className="h-4 w-4 shrink-0" />
          {t(open ? "mp.hideBudget" : "mp.showBudget")}
        </span>
        {open ? <ChevronUp /> : <ChevronDown />}
      </Button>
      {open && (
        <div id={`${id}-model`} className="mt-5 space-y-5">
          <div>
            <h2 className="text-lg font-semibold">{t("mp.budgetTitle")}</h2>
            <p className="mt-1 text-sm text-muted-foreground">{t("mp.budgetIntro")}</p>
          </div>
          <div className="grid gap-4 sm:grid-cols-3">
            <div className="space-y-2">
              <Label htmlFor={`${id}-amount`}>{t("mp.monthly")}</Label>
              <Input
                id={`${id}-amount`}
                type="number"
                min={0}
                step="any"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor={`${id}-currency`}>{t("mp.currency")}</Label>
              <select
                id={`${id}-currency`}
                value={currency}
                onChange={(e) => setCurrency(e.target.value)}
                className="h-9 w-full rounded-md border border-input bg-background px-3 text-sm"
              >
                {["EUR", "USD", "GBP"].map((c) => (
                  <option key={c}>{c}</option>
                ))}
              </select>
            </div>
            <div className="space-y-2">
              <Label htmlFor={`${id}-days`}>{t("mp.horizon")}</Label>
              <select
                id={`${id}-days`}
                value={days}
                onChange={(e) => setDays(e.target.value === "180" ? 180 : 90)}
                className="h-9 w-full rounded-md border border-input bg-background px-3 text-sm"
              >
                {PLANNING_DAYS.map((d) => (
                  <option key={d} value={d}>
                    {t(d === 90 ? "mp.days90" : "mp.days180")}
                  </option>
                ))}
              </select>
            </div>
          </div>
          <fieldset className="space-y-3 border-t border-border pt-4">
            <legend className="text-sm font-medium">{t("mp.assumptions")}</legend>
            <div className="grid gap-4 sm:grid-cols-3">
              {[
                {
                  key: "cost",
                  label: "mp.cost" as const,
                  val: cost,
                  set: setCost,
                  min: 0.01,
                  max: undefined,
                },
                {
                  key: "rate",
                  label: "mp.rate" as const,
                  val: rate,
                  set: setRate,
                  min: 0,
                  max: 100,
                },
                {
                  key: "value",
                  label: "mp.value" as const,
                  val: value,
                  set: setValue,
                  min: 0,
                  max: undefined,
                },
              ].map((f) => (
                <div key={f.key} className="space-y-2">
                  <Label htmlFor={`${id}-${f.key}`}>{t(f.label)}</Label>
                  <Input
                    id={`${id}-${f.key}`}
                    type="number"
                    min={f.min}
                    {...(f.max === undefined ? {} : { max: f.max })}
                    step="any"
                    value={f.val}
                    onChange={(e) => f.set(e.target.value)}
                  />
                </div>
              ))}
            </div>
          </fieldset>
          <p className="text-sm text-muted-foreground">{t("mp.model")}</p>
          {!amount.trim() ? (
            <p role="status" className="text-sm text-muted-foreground">
              {t("mp.enter")}
            </p>
          ) : !results ? (
            <p role="alert" className="text-sm text-destructive">
              {t("mp.modelInvalid")}
            </p>
          ) : (
            <div className="grid gap-4 lg:grid-cols-3" aria-live="polite">
              {results.map((r) => (
                <article
                  key={r.key}
                  className="min-w-0 rounded-lg border border-border bg-card p-4"
                >
                  <h3 className="font-semibold">{t(`mp.${r.key}` as MessageKey)}</h3>
                  <dl className="mt-4 space-y-3 text-sm">
                    {[
                      ["mp.monthly", money(r.monthly)],
                      ["mp.daily", money(r.daily)],
                      ["mp.total", money(r.total)],
                      ["mp.enquiries", count(r.enquiries)],
                      ["mp.sales", count(r.sales)],
                      ["mp.revenue", money(r.revenue)],
                      ["mp.roas", count(r.roas)],
                    ].map(([label, val]) => (
                      <div key={label} className="flex flex-wrap justify-between gap-x-3 gap-y-1">
                        <dt className="text-muted-foreground">{t(label as MessageKey)}</dt>
                        <dd className="break-words font-medium tabular-nums">{val}</dd>
                      </div>
                    ))}
                  </dl>
                </article>
              ))}
            </div>
          )}
        </div>
      )}
    </section>
  );
}
