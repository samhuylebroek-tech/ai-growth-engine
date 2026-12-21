import { useEffect, useState, type CSSProperties, type ReactNode } from "react";
import { Check, FileText, Globe, Pause, Play, RotateCcw, Search } from "lucide-react";
import { NovaAvatar } from "@/components/app/nova-avatar";
import { useI18n } from "@/lib/i18n";
import { cn } from "@/lib/utils";

const CHAPTERS = [0, 1, 2, 3, 4, 5] as const;
type Chapter = (typeof CHAPTERS)[number];
/** Six chapters of eighteen seconds: the whole tour takes 1 minute 48. */
export const CHAPTER_SECONDS = 18;
export const TOUR_SECONDS = CHAPTERS.length * CHAPTER_SECONDS;
const TICK_MS = 100;

const clock = (seconds: number) =>
  `${Math.floor(seconds / 60)}:${String(Math.floor(seconds % 60)).padStart(2, "0")}`;

function Reveal({
  at,
  now,
  children,
  className,
}: {
  at: number;
  now: number;
  children: ReactNode;
  className?: string;
}) {
  if (now < at) return null;
  return <div className={cn("tour-in", className)}>{children}</div>;
}

function Tag({ tone, children }: { tone: "mint" | "sun" | "sky"; children: ReactNode }) {
  const tones = {
    mint: "bg-mint text-mint-foreground",
    sun: "bg-sun text-sun-foreground",
    sky: "bg-sky text-sky-foreground",
  } as const;
  return (
    <span className={cn("shrink-0 rounded-full px-2.5 py-0.5 text-2xs font-semibold", tones[tone])}>
      {children}
    </span>
  );
}

function Row({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div
      className={cn(
        "flex items-center gap-3 rounded-xl border border-border bg-card px-3.5 py-3 text-sm",
        className,
      )}
    >
      {children}
    </div>
  );
}

/** Illustrative product screens. `now` is the number of seconds into the chapter. */
function Scene({ chapter, now }: { chapter: Chapter; now: number }) {
  const { t } = useI18n();
  const facts = ["web.tour.s.f0", "web.tour.s.f1", "web.tour.s.f2"] as const;
  if (chapter === 0) {
    const domain = t("web.tour.s.domain");
    const typed = domain.slice(0, Math.max(1, Math.round((now / 3) * domain.length)));
    return (
      <div className="grid gap-3">
        <p className="section-label">{t("web.tour.s.url")}</p>
        <Row>
          <Globe className="size-4 text-primary" />
          <span className="font-medium">{typed}</span>
        </Row>
        <Reveal at={3.5} now={now}>
          <p className="flex items-center gap-2 text-sm text-muted-foreground">
            <NovaAvatar size="sm" decorative />
            {now < 8 ? t("web.tour.s.reading") : t("web.tour.s.found")}
          </p>
        </Reveal>
        {facts.map((key, i) => (
          <Reveal key={key} at={8 + i * 2.2} now={now}>
            <Row>
              <span className="size-2 shrink-0 rounded-full bg-primary-glow" />
              {t(key)}
            </Row>
          </Reveal>
        ))}
      </div>
    );
  }
  if (chapter === 1) {
    return (
      <div className="grid gap-3">
        <p className="section-label">{t("web.tour.c.1.t")}</p>
        {facts.map((key, i) => {
          const done = now >= 3 + i * 2.5;
          return (
            <Row key={key} className="justify-between">
              <span className="min-w-0">{t(key)}</span>
              <span
                className={cn(
                  "flex shrink-0 items-center gap-1 rounded-full px-2.5 py-1 text-2xs font-semibold transition-colors",
                  done ? "bg-mint text-mint-foreground" : "bg-secondary text-secondary-foreground",
                )}
              >
                {done && <Check className="size-3" />}
                {done ? t("web.tour.s.confirmed") : t("web.tour.s.confirm")}
              </span>
            </Row>
          );
        })}
        <Reveal at={11} now={now}>
          <Row className="border-dashed">
            <FileText className="size-4 text-primary" />
            {t("web.tour.s.doc")}
          </Row>
        </Reveal>
      </div>
    );
  }
  if (chapter === 2) {
    const lines = [
      { key: "web.tour.s.a0", tag: "web.tour.s.fact", tone: "mint" },
      { key: "web.tour.s.a1", tag: "web.tour.s.est", tone: "sun" },
      { key: "web.tour.s.a2", tag: "web.tour.s.rec", tone: "sky" },
    ] as const;
    return (
      <div className="grid gap-3">
        <div className="tour-in ml-auto max-w-[85%] rounded-2xl rounded-br-md bg-primary px-4 py-3 text-sm text-primary-foreground">
          {t("web.tour.s.q")}
        </div>
        <Reveal at={3} now={now} className="flex items-start gap-2">
          <NovaAvatar size="sm" decorative />
          <div className="grid min-w-0 flex-1 gap-2">
            {lines.map((line, i) => (
              <Reveal key={line.key} at={4 + i * 3} now={now}>
                <Row className="items-start">
                  <Tag tone={line.tone}>{t(line.tag)}</Tag>
                  <span>{t(line.key)}</span>
                </Row>
              </Reveal>
            ))}
            <Reveal at={13} now={now}>
              <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
                <Search className="size-3.5" />
                {t("web.tour.s.src")}
              </p>
            </Reveal>
          </div>
        </Reveal>
      </div>
    );
  }
  if (chapter === 3) {
    const months = ["web.tour.s.m1", "web.tour.s.m2", "web.tour.s.m3"] as const;
    return (
      <div className="grid gap-3">
        <p className="tour-in rounded-xl bg-sun px-4 py-3 text-sm font-medium text-sun-foreground">
          {t("web.tour.s.goal")}
        </p>
        {months.map((key, i) => (
          <Reveal key={key} at={3 + i * 3} now={now}>
            <Row>
              <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-accent text-xs font-semibold text-accent-foreground">
                {i + 1}
              </span>
              {t(key)}
            </Row>
          </Reveal>
        ))}
        <Reveal at={12} now={now}>
          <p className="text-xs text-muted-foreground">{t("web.tour.s.editable")}</p>
        </Reveal>
      </div>
    );
  }
  if (chapter === 4) {
    const approved = now >= 9;
    return (
      <div className="grid gap-3">
        <p className="section-label">{t("web.tour.s.draft")}</p>
        <div className="tour-in rounded-xl border border-border bg-card p-4 text-base leading-relaxed">
          {t("web.tour.s.copy")}
        </div>
        <Reveal at={3} now={now} className="flex flex-wrap items-center gap-2">
          <span
            className={cn(
              "rounded-lg px-3.5 py-2 text-sm font-semibold transition-colors",
              approved ? "bg-mint text-mint-foreground" : "bg-primary text-primary-foreground",
            )}
          >
            {approved && <Check className="mr-1 inline size-4" />}
            {approved ? t("web.tour.s.approved") : t("web.hero.approve")}
          </span>
          {!approved && (
            <span className="rounded-lg border border-border px-3.5 py-2 text-sm font-medium">
              {t("web.hero.edit")}
            </span>
          )}
        </Reveal>
        {!approved && (
          <Reveal at={4} now={now}>
            <p className="text-xs text-muted-foreground">{t("web.tour.s.waiting")}</p>
          </Reveal>
        )}
      </div>
    );
  }
  const bars = [
    { label: "web.tour.s.rev", width: "72%", tone: "bg-primary" },
    { label: "web.tour.s.cost", width: "38%", tone: "bg-primary-glow" },
  ] as const;
  return (
    <div className="grid gap-4">
      <p className="section-label">{t("web.tour.s.res")}</p>
      {bars.map((bar, i) => (
        <Reveal key={bar.label} at={2 + i * 3} now={now}>
          <p className="text-sm font-medium">{t(bar.label)}</p>
          <div className="mt-2 h-3 rounded-full bg-secondary">
            <div className={cn("h-3 rounded-full", bar.tone)} style={{ width: bar.width }} />
          </div>
        </Reveal>
      ))}
      <Reveal at={8} now={now} className="flex flex-wrap gap-2">
        <Tag tone="mint">{t("web.tour.s.real")}</Tag>
        <Tag tone="sun">{t("web.tour.s.guess")}</Tag>
      </Reveal>
      <Reveal at={10} now={now}>
        <p className="rounded-xl border border-dashed border-border px-4 py-3 text-sm text-muted-foreground">
          {t("web.tour.s.yours")}
        </p>
      </Reveal>
    </div>
  );
}

/**
 * A two-minute guided tour that plays like a video: play, pause, chapters and a time line.
 * It never starts by itself, and every screen is an illustration without measured results.
 */
export function ProductTour({ className }: { className?: string }) {
  const { t } = useI18n();
  const [chapter, setChapter] = useState<Chapter>(0);
  const [elapsed, setElapsed] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [started, setStarted] = useState(false);

  useEffect(() => {
    if (!playing) return;
    const id = setInterval(() => {
      setElapsed((ms) => ms + TICK_MS);
    }, TICK_MS);
    return () => clearInterval(id);
  }, [playing]);

  useEffect(() => {
    if (elapsed < CHAPTER_SECONDS * 1000) return;
    const next = CHAPTERS[chapter + 1];
    if (next === undefined) {
      setPlaying(false);
      return;
    }
    setChapter(next);
    setElapsed(0);
  }, [elapsed, chapter]);

  const ended = chapter === 5 && elapsed >= CHAPTER_SECONDS * 1000;
  const go = (c: Chapter) => {
    setChapter(c);
    setElapsed(0);
    setStarted(true);
    setPlaying(true);
  };
  const toggle = () => {
    if (ended || !started) return go(ended ? 0 : chapter);
    setPlaying((p) => !p);
  };
  const seconds = elapsed / 1000;
  const total = chapter * CHAPTER_SECONDS + Math.min(seconds, CHAPTER_SECONDS);
  // Before the first play the stage shows the finished first screen as a poster.
  const now = started ? seconds : CHAPTER_SECONDS;

  return (
    <section
      aria-label={t("web.tour.label")}
      className={cn(
        "overflow-hidden rounded-3xl border border-border bg-card shadow-floating",
        className,
      )}
    >
      <div className="grid lg:grid-cols-[15rem_minmax(0,1fr)]">
        <ol
          aria-label={t("web.tour.chapters")}
          className="flex gap-2 overflow-x-auto border-b border-border bg-surface p-3 lg:flex-col lg:overflow-visible lg:border-b-0 lg:border-r lg:p-4"
        >
          {CHAPTERS.map((c) => (
            <li key={c} className="shrink-0">
              <button
                type="button"
                aria-current={chapter === c ? "step" : undefined}
                onClick={() => go(c)}
                className={cn(
                  "flex min-h-11 w-full items-center gap-2.5 rounded-xl px-3 text-left text-sm font-medium transition-colors",
                  chapter === c
                    ? "bg-card text-foreground shadow-control"
                    : "text-muted-foreground hover:bg-card/70 hover:text-foreground",
                )}
              >
                <span
                  className={cn(
                    "flex size-6 shrink-0 items-center justify-center rounded-full text-2xs font-semibold",
                    chapter === c
                      ? "bg-primary text-primary-foreground"
                      : c < chapter && started
                        ? "bg-mint text-mint-foreground"
                        : "bg-secondary text-secondary-foreground",
                  )}
                >
                  {c < chapter && started ? <Check className="size-3.5" /> : c + 1}
                </span>
                <span className="whitespace-nowrap">{t(`web.tour.c.${c}.t`)}</span>
              </button>
            </li>
          ))}
        </ol>
        <div className="flex min-w-0 flex-col">
          <div className="relative min-h-[23rem] bg-linear-to-b from-surface to-card p-5 sm:min-h-[24rem] sm:p-8">
            <div key={`${chapter}-${started}`} className="mx-auto max-w-xl">
              <Scene chapter={chapter} now={now} />
            </div>
            {!started && (
              <button
                type="button"
                onClick={toggle}
                className="absolute inset-0 flex items-center justify-center bg-background/55 backdrop-blur-[2px] transition-colors hover:bg-background/45"
              >
                <span className="flex items-center gap-3 rounded-full bg-primary py-3 pl-4 pr-6 text-base font-semibold text-primary-foreground shadow-floating">
                  <span className="flex size-10 items-center justify-center rounded-full bg-primary-foreground/15">
                    <Play className="size-5 fill-current" />
                  </span>
                  {t("web.tour.play")} · {clock(TOUR_SECONDS)}
                </span>
              </button>
            )}
          </div>
          <p
            aria-live={playing ? "off" : "polite"}
            className="min-h-[5.5rem] border-t border-border px-5 py-4 text-base leading-relaxed sm:min-h-[4.5rem] sm:px-8"
          >
            <span className="font-semibold">{t(`web.tour.c.${chapter}.t`)}. </span>
            <span className="text-muted-foreground">{t(`web.tour.c.${chapter}.say`)}</span>
          </p>
          <div className="flex items-center gap-3 border-t border-border bg-surface px-4 py-3 sm:px-6">
            <button
              type="button"
              onClick={toggle}
              aria-label={playing ? t("web.tour.pause") : t("web.tour.play")}
              className="flex size-11 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground"
            >
              {playing ? (
                <Pause className="size-4 fill-current" />
              ) : (
                <Play className="size-4 fill-current" />
              )}
            </button>
            <div className="flex min-w-0 flex-1 gap-1" aria-hidden="true">
              {CHAPTERS.map((c) => {
                const fill =
                  c < chapter
                    ? 100
                    : c === chapter && started
                      ? (seconds / CHAPTER_SECONDS) * 100
                      : 0;
                return (
                  <span key={c} className="h-1.5 flex-1 overflow-hidden rounded-full bg-border">
                    <span
                      className="block h-full rounded-full bg-primary"
                      style={{ width: `${Math.min(fill, 100)}%` } as CSSProperties}
                    />
                  </span>
                );
              })}
            </div>
            <span className="shrink-0 text-xs tabular-nums text-muted-foreground">
              {clock(started ? total : 0)} / {clock(TOUR_SECONDS)}
            </span>
            <button
              type="button"
              onClick={() => go(0)}
              aria-label={t("web.tour.restart")}
              className="flex size-11 shrink-0 items-center justify-center rounded-full text-muted-foreground hover:bg-card hover:text-foreground"
            >
              <RotateCcw className="size-4" />
            </button>
          </div>
        </div>
      </div>
      <p className="border-t border-border px-5 py-3 text-2xs text-muted-foreground sm:px-8">
        {t("web.example")}
      </p>
    </section>
  );
}
