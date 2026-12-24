import { z } from "zod";

/** Concepts are not business facts. Versioned, bounded JSON in a dedicated workspace extension. */
export const draftEnvelope = z.object({
  version: z.literal(1),
  baseline: z.string().max(20000),
  payload: z.json(),
});
export type DraftEnvelope = z.infer<typeof draftEnvelope>;
export type DraftRecord = { config: unknown; updated_at: string };
export type DraftPort = {
  read: () => Promise<DraftRecord | null>;
  write: (envelope: DraftEnvelope, previous: string | null, next: string) => Promise<boolean>;
};
export class DraftConflict extends Error {}
export class WorkspaceDraftStore {
  private previous: string | null = null;
  private loaded = false;
  private queue: Promise<unknown> = Promise.resolve();
  constructor(private port: DraftPort) {}
  async load(baseline: string) {
    this.loaded = false;
    const row = await this.port.read();
    const parsed = row ? draftEnvelope.parse(row.config) : null;
    this.previous = row?.updated_at ?? null;
    this.loaded = true;
    return parsed?.baseline === baseline ? parsed.payload : null;
  }
  save(baseline: string, payload: DraftEnvelope["payload"]) {
    // Capture the payload before queuing; a later edit must never alter an in-flight write.
    const envelope = draftEnvelope.parse(
      JSON.parse(JSON.stringify({ version: 1, baseline, payload })),
    );
    if (JSON.stringify(envelope).length > 100000)
      return Promise.reject(new Error("draft_too_large"));
    const job = this.queue.then(async () => {
      if (!this.loaded) throw new Error("draft_not_loaded");
      const next = new Date(
        Math.max(Date.now(), Date.parse(this.previous ?? "") + 1 || 0),
      ).toISOString();
      if (!(await this.port.write(envelope, this.previous, next)))
        throw new DraftConflict("draft_changed");
      this.previous = next;
    });
    this.queue = job.catch(() => undefined);
    return job;
  }
}
