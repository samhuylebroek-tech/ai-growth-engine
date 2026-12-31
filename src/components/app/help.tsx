import { useCallback, useEffect, useSyncExternalStore } from "react";
import { Link } from "@tanstack/react-router";
import { ArrowRight, Check, CircleHelp, Lightbulb, X } from "lucide-react";
import { useOrg } from "@/lib/org-context";
import { useI18n } from "@/lib/i18n";
import type { MessageKey } from "@/lib/i18n/messages";
import {
  EMPTY_HELP,
  helpKey,
  parseHelpState,
  showsIntro,
  startChecklist,
  type HelpPage,
  type HelpState,
  type HelpTerm,
  type StartInput,
  type StartStep,
} from "@/lib/help";
import { Button, buttonVariants } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { cn } from "@/lib/utils";

const EVENT = "upnova:help";
let cache: { key: string; raw: string | null; value: HelpState } | null = null;
function read(key: string): HelpState {
  let raw: string | null = null;
  try {
    raw = localStorage.getItem(key);
  } catch {
    /* storage unavailable: guidance stays "not chosen" for this visit */
  }
  if (cache && cache.key === key && cache.raw === raw) return cache.value;
  cache = { key, raw, value: parseHelpState(raw) };
  return cache.value;
}
const subscribe = (cb: () => void) => {
  window.addEventListener(EVENT, cb);
  window.addEventListener("storage", cb);
  return () => {
    window.removeEventListener(EVENT, cb);
    window.removeEventListener("storage", cb);
  };
};
/** Saves the guidance choice for a person; usable outside React (the first screen has no business yet). */
export function saveHelp(userId: string, patch: (s: HelpState) => HelpState) {
  if (!userId) return;
  const key = helpKey(userId);
  try {
    localStorage.setItem(key, JSON.stringify(patch(read(key))));
  } catch {
    /* storage unavailable */
  }
  window.dispatchEvent(new Event(EVENT));
}

/** The person's guidance choice; null until the browser has loaded it, so server and client render alike. */
export function useHelp() {
  const { userId } = useOrg();
  const state = useSyncExternalStore(
    subscribe,
    () => (userId ? read(helpKey(userId)) : EMPTY_HELP),
    () => null,
  );
  const update = useCallback(
    (patch: (s: HelpState) => HelpState) => saveHelp(userId, patch),
    [userId],
  );
  return [state, update] as const;
}

const startGuide = (s: HelpState): HelpState => ({
  ...s,
  mode: "guided",
  seen: [],
  cardHidden: false,
});
const stopGuide = (s: HelpState): HelpState => ({ ...s, mode: "self" });

function Rows({ page }: { page: HelpPage }) {
  const { t } = useI18n();
  return (
    <dl className="space-y-3 text-sm">
      {(["what", "first", "time"] as const).map((k) => (
        <div key={k}>
          <dt className="text-xs font-semibold text-primary">{t(`help.${k}`)}</dt>
          <dd className="mt-0.5 leading-relaxed">{t(`help.p.${page}.${k}` as MessageKey)}</dd>
        </div>
      ))}
    </dl>
  );
}

/** The "?" beside a page title: what the page is, the first step, and what it costs in time and credits. */
export function PageHelp({ page }: { page: HelpPage }) {
  const { t } = useI18n();
  const [help, update] = useHelp();
  useEffect(() => {
    if (help && !help.visited.includes(page))
      update((s) => (s.visited.includes(page) ? s : { ...s, visited: [...s.visited, page] }));
  }, [help, page, update]);
  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          className="size-9 shrink-0 rounded-full text-muted-foreground hover:text-primary"
          aria-label={t("help.button")}
          title={t("help.button")}
        >
          <CircleHelp className="size-5" />
        </Button>
      </PopoverTrigger>
      <PopoverContent align="start" className="w-80">
        <p className="mb-3 text-sm font-semibold">{t("help.button")}</p>
        <Rows page={page} />
        {help && (
          <Button
            variant="link"
            size="sm"
            className="mt-3 h-auto min-h-9 justify-start p-0 text-left whitespace-normal"
            onClick={() => update(help.mode === "guided" ? stopGuide : startGuide)}
          >
            {t(help.mode === "guided" ? "help.guideOff" : "help.guideOn")}
          </Button>
        )}
      </PopoverContent>
    </Popover>
  );
}

/** For people who asked for guidance: the same explanation, shown once on the first visit to a page. */
export function HelpIntro({ page }: { page: HelpPage }) {
  const { t } = useI18n();
  const [help, update] = useHelp();
  // Home shows the start checklist instead, which already says what to do first.
  if (!help || page === "overview" || !showsIntro(help, page)) return null;
  const seen = (s: HelpState): HelpState =>
    s.seen.includes(page) ? s : { ...s, seen: [...s.seen, page] };
  return (
    <aside
      aria-label={t("help.intro.label")}
      className="-mt-3 mb-8 rounded-xl border border-primary/25 bg-primary/5 p-4"
    >
      <p className="mb-3 flex items-center gap-2 text-sm font-semibold">
        <Lightbulb className="size-4 shrink-0 text-primary" aria-hidden />
        {t("help.intro.label")}
      </p>
      <Rows page={page} />
      <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2">
        <Button size="sm" onClick={() => update(seen)}>
          {t("help.intro.ok")}
        </Button>
        <Button
          variant="link"
          size="sm"
          className="h-auto p-0 text-muted-foreground"
          onClick={() => update(stopGuide)}
        >
          {t("help.guideOff")}
        </Button>
      </div>
    </aside>
  );
}

/** A small "?" beside a word a newcomer may not know. */
export function HelpHint({ term, className }: { term: HelpTerm; className?: string }) {
  const { t } = useI18n();
  return (
    <Popover>
      <PopoverTrigger asChild>
        <button
          type="button"
          aria-label={t("help.term")}
          title={t("help.term")}
          className={cn(
            "inline-flex size-7 shrink-0 items-center justify-center rounded-full align-middle text-muted-foreground hover:text-primary focus-visible:ring-3 focus-visible:ring-ring focus-visible:outline-hidden",
            className,
          )}
        >
          <CircleHelp className="size-4" aria-hidden />
        </button>
      </PopoverTrigger>
      <PopoverContent className="text-sm leading-relaxed font-normal">
        {t(`help.t.${term}` as MessageKey)}
      </PopoverContent>
    </Popover>
  );
}

function StepLink({ step, children }: { step: StartStep; children: React.ReactNode }) {
  const cls = buttonVariants({ size: "sm" });
  if (step === "plan")
    return (
      <Link to="/app/onboarding" search={{ section: "plan" }} className={cls}>
        {children}
      </Link>
    );
  const to = (
    {
      business: "/app/onboarding",
      task: "/app/tasks",
      source: "/app/integrations",
      results: "/app/performance",
    } as const
  )[step];
  return (
    <Link to={to} className={cls}>
      {children}
    </Link>
  );
}

/** On Home: the offer of guidance, then five steps with what is really done; easy to hide and to bring back. */
export function StartCard(input: Omit<StartInput, "resultsSeen">) {
  const { t } = useI18n();
  const [help, update] = useHelp();
  if (!help) return null;
  if (help.mode === null)
    return (
      <section
        aria-labelledby="start-choice-title"
        className="mb-6 rounded-xl border border-primary/30 bg-primary/5 p-5 sm:p-6"
      >
        <h2 id="start-choice-title" className="text-lg font-semibold">
          {t("help.start.choiceTitle")}
        </h2>
        <p className="mt-1 max-w-2xl text-sm text-muted-foreground">{t("help.start.choiceText")}</p>
        <div className="mt-4 flex flex-col gap-2 sm:flex-row">
          <Button className="min-h-11" onClick={() => update(startGuide)}>
            {t("help.start.yes")}
          </Button>
          <Button variant="outline" className="min-h-11" onClick={() => update(stopGuide)}>
            {t("help.start.no")}
          </Button>
        </div>
      </section>
    );
  if (help.mode !== "guided" || help.cardHidden) return null;
  const list = startChecklist({ ...input, resultsSeen: help.visited.includes("performance") });
  const all = list.done === list.items.length;
  const hide = () => update((s) => ({ ...s, cardHidden: true }));
  return (
    <section
      aria-labelledby="start-title"
      className="mb-6 rounded-xl border border-border bg-card p-5 shadow-panel sm:p-6"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h2 id="start-title" className="text-lg font-semibold">
            {t(all ? "help.start.allTitle" : "help.start.title")}
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            {all
              ? t("help.start.allText")
              : t("help.start.progress", { n: list.done, total: list.items.length })}
          </p>
        </div>
        <Button
          variant="ghost"
          size="icon"
          className="shrink-0"
          aria-label={t("help.start.close")}
          title={t("help.start.close")}
          onClick={hide}
        >
          <X />
        </Button>
      </div>
      <div
        role="progressbar"
        aria-labelledby="start-title"
        aria-valuemin={0}
        aria-valuemax={list.items.length}
        aria-valuenow={list.done}
        className="mt-3 h-1.5 overflow-hidden rounded-full bg-muted"
      >
        <div
          className="h-full rounded-full bg-primary transition-[width] motion-reduce:transition-none"
          style={{ width: `${(list.done / list.items.length) * 100}%` }}
        />
      </div>
      <ol className="mt-4 divide-y divide-border">
        {list.items.map((item, i) => {
          const current = list.current === item.step;
          const title = t(`help.start.s.${item.step}.title` as MessageKey);
          return (
            <li
              key={item.step}
              className="grid grid-cols-[auto_minmax(0,1fr)] items-center gap-x-3 gap-y-2 py-3 sm:grid-cols-[auto_minmax(0,1fr)_auto]"
            >
              <span
                aria-hidden
                className={cn(
                  "flex size-7 items-center justify-center rounded-full text-xs font-semibold",
                  item.done
                    ? "bg-success/15 text-success"
                    : current
                      ? "bg-primary text-primary-foreground"
                      : "bg-muted text-muted-foreground",
                )}
              >
                {item.done ? <Check className="size-4" /> : i + 1}
              </span>
              <div className="min-w-0">
                <p
                  className={cn(
                    "text-sm font-medium",
                    item.done && "text-muted-foreground line-through",
                  )}
                >
                  {title}
                  {item.done && <span className="sr-only"> ({t("help.start.done")})</span>}
                </p>
                {!item.done && (
                  <p className="text-xs text-muted-foreground">
                    {t(`help.start.s.${item.step}.text` as MessageKey)}
                  </p>
                )}
              </div>
              {current && (
                <div className="col-start-2 justify-self-start sm:col-start-3">
                  <StepLink step={item.step}>
                    {t("help.start.do")} <ArrowRight aria-hidden />
                    <span className="sr-only">: {title}</span>
                  </StepLink>
                </div>
              )}
            </li>
          );
        })}
      </ol>
      {all && (
        <Button variant="outline" size="sm" className="mt-2" onClick={hide}>
          {t("help.start.close")}
        </Button>
      )}
    </section>
  );
}
