import { useEffect, useId, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useI18n } from "@/lib/i18n";
import { computeRoi, parseAmount } from "@/lib/roi";
import { publicPlansQuery } from "@/lib/public-plans";
import { cn } from "@/lib/utils";

function Range({
  label,
  value,
  max,
  onChange,
}: {
  label: string;
  value: number;
  max: number;
  onChange: (n: number) => void;
}) {
  const id = useId();
  return (
    <div>
      <div className="flex items-baseline justify-between gap-3">
        <label htmlFor={id} className="text-sm font-medium">
          {label}
        </label>
        <output htmlFor={id} className="font-display text-xl font-semibold tabular-nums">
          {value}
        </output>
      </div>
      <input
        id={id}
        type="range"
        min={0}
        max={max}
        step={1}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="mt-2 h-11 w-full cursor-pointer accent-primary"
      />
    </div>
  );
}

/** Amount field that keeps what the visitor typed: an empty field stays empty instead of snapping back to 0. */
function Money({
  label,
  value,
  onChange,
}: {
  label: string;
  value: number;
  onChange: (n: number) => void;
}) {
  const id = useId();
  const [text, setText] = useState(value > 0 ? String(value) : "");
  // Follow changes made elsewhere (choosing a plan) without overwriting what is being typed.
  useEffect(() => {
    setText((cur) => (parseAmount(cur) === value ? cur : value > 0 ? String(value) : ""));
  }, [value]);
  return (
    <div>
      <label htmlFor={id} className="text-sm font-medium">
        {label}
      </label>
      <input
        id={id}
        type="text"
        inputMode="decimal"
        autoComplete="off"
        placeholder="0"
        value={text}
        onFocus={(e) => e.currentTarget.select()}
        onChange={(e) => {
          const next = e.target.value.replace(/[^0-9.,]/g, "").slice(0, 9);
          setText(next);
          onChange(parseAmount(next));
        }}
        className="mt-2 h-12 w-full rounded-lg border border-input bg-card px-3 text-base tabular-nums"
      />
    </div>
  );
}

/** Return calculator on the visitor's own numbers; only the plan price comes from Upnova. */
export function RoiCalculator() {
  const { t, tag } = useI18n();
  const plans = useQuery(publicPlansQuery);
  // Every estimate starts empty: the page never suggests a result the visitor did not enter.
  const [hours, setHours] = useState(0);
  const [saved, setSaved] = useState(0);
  const [rate, setRate] = useState(0);
  const [customers, setCustomers] = useState(0);
  const [profit, setProfit] = useState(0);
  const [price, setPrice] = useState(0);
  const [plan, setPlan] = useState<string | null>(null);

  const priced = (plans.data?.plans ?? []).filter((p) => p.price_monthly_eur !== null);
  const first = priced[0];
  useEffect(() => {
    if (plan === null && first) {
      setPlan(first.key);
      setPrice(Number(first.price_monthly_eur));
    }
  }, [plan, first]);

  const hoursSaved = Math.min(saved, hours);
  const r = computeRoi({
    hoursSaved,
    hourValue: rate,
    extraCustomers: customers,
    profitPerCustomer: profit,
    monthlyPrice: price,
  });
  const eur = (n: number) =>
    new Intl.NumberFormat(tag, {
      style: "currency",
      currency: "EUR",
      maximumFractionDigits: 0,
    }).format(n);

  return (
    <div className="grid overflow-hidden rounded-3xl border border-border bg-card shadow-floating lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)]">
      <div className="grid gap-8 p-6 sm:p-9">
        <fieldset className="grid gap-5">
          <legend className="section-label mb-4 text-primary">{t("web.roi.sales")}</legend>
          <p className="-mt-2 text-sm leading-relaxed text-muted-foreground">
            {t("web.roi.sales.d")}
          </p>
          <Range
            label={t("web.roi.customers")}
            value={customers}
            max={50}
            onChange={setCustomers}
          />
          <Money label={t("web.roi.profit")} value={profit} onChange={setProfit} />
        </fieldset>
        <fieldset className="grid gap-5">
          <legend className="section-label mb-4 text-primary">{t("web.roi.time")}</legend>
          <p className="-mt-2 text-sm leading-relaxed text-muted-foreground">
            {t("web.roi.time.d")}
          </p>
          <Range
            label={t("web.roi.hours")}
            value={hours}
            max={40}
            onChange={(n) => {
              setHours(n);
              if (saved > n) setSaved(n);
            }}
          />
          <Range
            label={t("web.roi.saved")}
            value={hoursSaved}
            max={Math.max(hours, 1)}
            onChange={setSaved}
          />
          <Money label={t("web.roi.rate")} value={rate} onChange={setRate} />
        </fieldset>
        <fieldset className="grid gap-4">
          <legend className="section-label mb-4 text-primary">{t("web.roi.plan")}</legend>
          {priced.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {priced.map((p) => (
                <button
                  key={p.key}
                  type="button"
                  aria-pressed={plan === p.key}
                  onClick={() => {
                    setPlan(p.key);
                    setPrice(Number(p.price_monthly_eur));
                  }}
                  className={cn(
                    "min-h-11 rounded-full border px-4 text-sm font-medium transition-colors",
                    plan === p.key
                      ? "border-primary bg-primary text-primary-foreground"
                      : "border-border bg-card hover:bg-accent",
                  )}
                >
                  {p.name}
                </button>
              ))}
            </div>
          )}
          <Money
            label={t("web.roi.price")}
            value={price}
            onChange={(n) => {
              setPlan("custom");
              setPrice(n);
            }}
          />
        </fieldset>
      </div>
      <div
        aria-live="polite"
        className="flex flex-col justify-between gap-8 bg-sidebar p-6 text-sidebar-foreground sm:p-9"
      >
        <dl className="grid gap-7">
          <div>
            <dt className="text-sm text-sidebar-muted">{t("web.roi.r.net")}</dt>
            <dd className="mt-1 font-display text-5xl font-semibold tabular-nums text-sidebar-primary sm:text-6xl">
              {eur(r.net)}
            </dd>
            <dd className="text-sm text-sidebar-muted">{t("web.roi.perMonth")}</dd>
          </div>
          <div className="grid gap-5 border-t border-sidebar-border pt-6 sm:grid-cols-2">
            <div>
              <dt className="text-sm text-sidebar-muted">{t("web.roi.r.sales")}</dt>
              <dd className="mt-1 font-display text-2xl font-semibold tabular-nums">
                {eur(r.salesValue)}
              </dd>
            </div>
            <div>
              <dt className="text-sm text-sidebar-muted">{t("web.roi.r.timeValue")}</dt>
              <dd className="mt-1 font-display text-2xl font-semibold tabular-nums">
                {eur(r.timeValue)}
              </dd>
            </div>
            <div>
              <dt className="text-sm text-sidebar-muted">{t("web.roi.r.value")}</dt>
              <dd className="mt-1 font-display text-2xl font-semibold tabular-nums">
                {eur(r.value)}
              </dd>
            </div>
            <div>
              <dt className="text-sm text-sidebar-muted">{t("web.roi.r.roi")}</dt>
              <dd className="mt-1 font-display text-2xl font-semibold tabular-nums">
                {r.roiPercent === null ? "–" : `${Math.round(r.roiPercent).toLocaleString(tag)}%`}
              </dd>
            </div>
          </div>
          <div className="rounded-2xl border border-sidebar-border bg-sidebar-accent p-5">
            <dt className="text-sm text-sidebar-muted">{t("web.roi.r.break")}</dt>
            <dd className="mt-1 font-display text-3xl font-semibold tabular-nums">
              {r.breakEvenCustomers === null ? (
                <span className="font-sans text-sm font-normal">{t("web.roi.r.breakNone")}</span>
              ) : (
                r.breakEvenCustomers.toLocaleString(tag)
              )}
            </dd>
          </div>
        </dl>
        <p className="text-xs leading-relaxed text-sidebar-muted">{t("web.roi.disclaimer")}</p>
      </div>
    </div>
  );
}
