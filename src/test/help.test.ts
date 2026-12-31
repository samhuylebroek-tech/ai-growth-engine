import { describe, expect, it } from "vitest";
import {
  EMPTY_HELP,
  HELP_PAGES,
  HELP_TERMS,
  parseHelpState,
  showsIntro,
  startChecklist,
} from "@/lib/help";
import { help } from "@/lib/i18n/areas/help";
import { CREDIT_WEIGHTS } from "@/lib/credits";

const base = {
  businessDone: true,
  hasGoal: true,
  hasPlan: true,
  tasksDone: 1,
  connected: 1,
  resultsSeen: true,
};

describe("guidance is offered, never imposed", () => {
  it("is not chosen until the person chooses", () => {
    expect(parseHelpState(null).mode).toBeNull();
    expect(parseHelpState("{broken").mode).toBeNull();
    expect(parseHelpState('{"mode":"always"}').mode).toBeNull();
  });
  it("shows a page tip only to people who asked for guidance, and only once", () => {
    expect(showsIntro(EMPTY_HELP, "tasks")).toBe(false);
    expect(showsIntro({ ...EMPTY_HELP, mode: "self" }, "tasks")).toBe(false);
    expect(showsIntro({ ...EMPTY_HELP, mode: "guided" }, "tasks")).toBe(true);
    expect(showsIntro({ ...EMPTY_HELP, mode: "guided", seen: ["tasks"] }, "tasks")).toBe(false);
  });
  it("ignores stored pages that do not exist", () => {
    expect(parseHelpState('{"mode":"guided","seen":["tasks","nope"]}').seen).toEqual(["tasks"]);
  });
});

describe("start checklist", () => {
  it("sends a new business to its first open step", () => {
    const r = startChecklist({
      ...base,
      businessDone: false,
      hasGoal: false,
      hasPlan: false,
      tasksDone: 0,
      connected: 0,
      resultsSeen: false,
    });
    expect(r.done).toBe(0);
    expect(r.current).toBe("business");
  });
  it("counts the plan step only with both a goal and a plan", () => {
    expect(startChecklist({ ...base, hasPlan: false }).current).toBe("plan");
    expect(startChecklist({ ...base, hasGoal: false }).current).toBe("plan");
  });
  it("never calls an unknown step open", () => {
    const r = startChecklist({ ...base, tasksDone: null, connected: 0 });
    expect(r.current).toBeNull();
    expect(r.items.find((x) => x.step === "task")?.done).toBeNull();
  });
  it("is finished when all five steps are done", () => {
    const r = startChecklist(base);
    expect(r.done).toBe(5);
    expect(r.current).toBeNull();
  });
});

describe("help texts", () => {
  it("explain every page and term", () => {
    for (const p of HELP_PAGES)
      for (const k of ["what", "first", "time"]) expect(help.en).toHaveProperty(`help.p.${p}.${k}`);
    for (const term of HELP_TERMS) expect(help.en).toHaveProperty(`help.t.${term}`);
  });
  it("quote the credit prices that are really charged", () => {
    const en = help.en as Record<string, string>;
    expect(en["help.p.nova.time"]).toContain(`costs ${CREDIT_WEIGHTS.novaQuestion} credits`);
    expect(en["help.p.nova.time"]).toContain(`or ${CREDIT_WEIGHTS.novaResearch} when`);
    expect(en["help.p.goals.time"]).toContain(`costs ${CREDIT_WEIGHTS.growthStrategy}.`);
    expect(en["help.p.documents.time"]).toContain(`costs ${CREDIT_WEIGHTS.extractFacts} credits`);
    expect(en["help.t.credits"]).toContain(`usually ${CREDIT_WEIGHTS.contentJob}`);
  });
});
