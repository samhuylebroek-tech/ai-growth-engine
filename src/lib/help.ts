// Help for newcomers (pure): which pages and terms have a "?" explanation, the person's guidance choice and the
// start checklist. The checklist reads the same records Home already reads; an unknown read is never shown as
// "not done" with a call to action, so a failed read cannot send someone to redo finished work.
export const HELP_PAGES = [
  "overview",
  "onboarding",
  "profile",
  "goals",
  "campaigns",
  "tasks",
  "integrations",
  "performance",
  "approvals",
  "nova",
  "documents",
  "billing",
  "settings",
] as const;
export type HelpPage = (typeof HELP_PAGES)[number];
export const HELP_TERMS = [
  "credits",
  "cap",
  "paused",
  "approval",
  "sources",
  "trial",
  "privacy",
  "website",
  "review",
  "goal",
] as const;
export type HelpTerm = (typeof HELP_TERMS)[number];

export type GuideMode = "guided" | "self";
export type HelpState = {
  /** null until the person chooses: guidance is offered, never imposed. */
  mode: GuideMode | null;
  /** Pages whose first-visit tip was read or dismissed. */
  seen: HelpPage[];
  /** Pages opened at least once. */
  visited: HelpPage[];
  cardHidden: boolean;
};
export const EMPTY_HELP: HelpState = { mode: null, seen: [], visited: [], cardHidden: false };
/** Per person, not per business: the product works the same in every business. */
export const helpKey = (userId: string) => `upnova.help.v1:${userId}`;

const pages = (v: unknown): HelpPage[] =>
  Array.isArray(v) ? HELP_PAGES.filter((p) => v.includes(p)) : [];

/** Reads a stored choice; anything unreadable counts as "not chosen yet". */
export function parseHelpState(raw: string | null): HelpState {
  if (!raw) return EMPTY_HELP;
  try {
    const p: unknown = JSON.parse(raw);
    if (!p || typeof p !== "object") return EMPTY_HELP;
    const r = p as Record<string, unknown>;
    const mode = r["mode"];
    return {
      mode: mode === "guided" || mode === "self" ? mode : null,
      seen: pages(r["seen"]),
      visited: pages(r["visited"]),
      cardHidden: r["cardHidden"] === true,
    };
  } catch {
    return EMPTY_HELP;
  }
}

/** The first-visit tip shows only to people who asked for guidance, once per page. */
export const showsIntro = (s: HelpState, page: HelpPage) =>
  s.mode === "guided" && !s.seen.includes(page);

export const START_STEPS = ["business", "plan", "task", "source", "results"] as const;
export type StartStep = (typeof START_STEPS)[number];
export type StartInput = {
  /** null means unknown (still loading or the read failed). */
  businessDone: boolean | null;
  hasGoal: boolean | null;
  hasPlan: boolean | null;
  tasksDone: number | null;
  connected: number | null;
  resultsSeen: boolean;
};
export type StartItem = { step: StartStep; done: boolean | null };

const both = (a: boolean | null, b: boolean | null) =>
  a === false || b === false ? false : a === null || b === null ? null : true;

export function startChecklist(i: StartInput): {
  items: StartItem[];
  done: number;
  /** The first step that is certainly open; null when an earlier step is unknown or everything is done. */
  current: StartStep | null;
} {
  const items: StartItem[] = [
    { step: "business", done: i.businessDone },
    { step: "plan", done: both(i.hasGoal, i.hasPlan) },
    { step: "task", done: i.tasksDone === null ? null : i.tasksDone > 0 },
    { step: "source", done: i.connected === null ? null : i.connected > 0 },
    { step: "results", done: i.resultsSeen },
  ];
  const first = items.find((x) => x.done !== true);
  return {
    items,
    done: items.filter((x) => x.done === true).length,
    current: first && first.done === false ? first.step : null,
  };
}
