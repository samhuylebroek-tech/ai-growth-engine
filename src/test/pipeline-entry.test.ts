import { describe, expect, it } from "vitest";
import { pipelineEntry } from "@/lib/pipeline-entry";
const contact = "b0000000-0000-0000-0000-000000000001";
describe("enquiry sale shortcut", () => {
  it("retains the exact contact and explicit preparation intent", () => {
    expect(pipelineEntry({ contact, sale: "true" })).toEqual({ contact, sale: true });
  });
  it("never starts sale preparation without a valid contact", () => {
    expect(pipelineEntry({ contact: "invalid", sale: true })).toEqual({});
    expect(pipelineEntry({ sale: true })).toEqual({});
  });
  it("keeps the ordinary contact destination read-only until an action", () => {
    expect(pipelineEntry({ contact, sale: "false" })).toEqual({ contact });
  });
});
