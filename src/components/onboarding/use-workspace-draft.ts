import { useEffect, useMemo, useRef, useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { can } from "@/lib/permissions";
import { useOrg } from "@/lib/org-context";
import { DraftConflict, WorkspaceDraftStore, type DraftEnvelope } from "@/lib/onboarding/draft";

export type DraftStatus = "loading" | "saved" | "saving" | "failed" | "conflict" | "unavailable";
/**
 * Parent is keyed by organization/workspace/section. No browser storage or confirmed-fact writes.
 * Organization admins and editors of the business may save a concept (editors since proposal 0106).
 */
export function useWorkspaceDraft({
  name,
  baseline,
  ready,
  editable,
  value,
  restore,
}: {
  name: string;
  baseline: string;
  ready: boolean;
  editable: boolean;
  value: DraftEnvelope["payload"];
  restore: (payload: unknown) => void;
}) {
  const o = useOrg();
  const writable =
    editable && (can(o.role, "extensions.manage") || can(o.workspaceRole, "profile.confirm"));
  const [status, setStatus] = useState<DraftStatus>("loading");
  const [loaded, setLoaded] = useState(false);
  const latest = useRef({ value, restore, baseline });
  latest.current = { value, restore, baseline };
  const persisted = useRef("");
  const blocked = useRef(false);
  const key = `onboarding-draft-v1:${name}`;
  const org = o.org?.id ?? "";
  const ws = o.workspace?.id ?? "";
  const store = useMemo(
    () =>
      new WorkspaceDraftStore({
        read: async () => {
          const r = await supabase
            .from("workspace_extensions")
            .select("config,updated_at")
            .eq("org_id", org)
            .eq("workspace_id", ws)
            .eq("extension_key", key)
            .maybeSingle();
          if (r.error) throw r.error;
          return r.data;
        },
        write: async (config, previous, next) => {
          if (previous === null) {
            const r = await supabase.from("workspace_extensions").insert({
              org_id: org,
              workspace_id: ws,
              extension_key: key,
              enabled: false,
              config,
              updated_at: next,
            });
            if (r.error?.code === "23505") return false;
            if (r.error) throw r.error;
            return true;
          }
          const r = await supabase
            .from("workspace_extensions")
            .update({ config, updated_at: next })
            .eq("org_id", org)
            .eq("workspace_id", ws)
            .eq("extension_key", key)
            .eq("updated_at", previous)
            .select("updated_at")
            .maybeSingle();
          if (r.error) throw r.error;
          return !!r.data;
        },
      }),
    [org, ws, key],
  );
  const mutation = useMutation({
    mutationFn: (input: { payload: DraftEnvelope["payload"]; baseline: string }) =>
      store.save(input.baseline, input.payload),
  });
  const mutate = mutation.mutateAsync;
  useEffect(() => {
    if (!ready || !org || !ws) return;
    if (editable && !writable) {
      setLoaded(true);
      setStatus("unavailable");
      return;
    }
    let active = true;
    store
      .load(latest.current.baseline)
      .then((payload) => {
        if (!active) return;
        if (payload !== null) {
          latest.current.restore(payload);
          persisted.current = JSON.stringify(payload);
        }
        // A stale baseline deliberately saves current confirmed defaults, never restores obsolete input.
        setLoaded(true);
        setStatus("saved");
      })
      .catch(() => {
        if (active) setStatus("failed");
      });
    return () => {
      active = false;
    };
  }, [ready, org, ws, store, writable, editable]);
  async function flush(payload?: DraftEnvelope["payload"], nextBaseline?: string) {
    if (blocked.current || !editable) return false;
    // Existing editors retain confirmation; this does NOT claim their draft was persisted.
    if (!writable) return true;
    if (!loaded) {
      setStatus("loading");
      try {
        const payload = await store.load(latest.current.baseline);
        if (payload !== null) {
          latest.current.restore(payload);
          persisted.current = JSON.stringify(payload);
        }
        setLoaded(true);
        setStatus("saved");
      } catch {
        setStatus("failed");
      }
      return false;
    }
    const serialized = JSON.stringify(payload ?? latest.current.value);
    if (persisted.current === serialized && !nextBaseline) return true;
    setStatus("saving");
    try {
      await mutate({
        payload: JSON.parse(serialized),
        baseline: nextBaseline ?? latest.current.baseline,
      });
      persisted.current = serialized;
      setStatus("saved");
      return true;
    } catch (e) {
      if (e instanceof DraftConflict) {
        blocked.current = true;
        setStatus("conflict");
      } else setStatus("failed");
      return false;
    }
  }
  const serialized = JSON.stringify(value);
  const flushRef = useRef(flush);
  flushRef.current = flush;
  useEffect(() => {
    if (!loaded || !writable || blocked.current || serialized === persisted.current) return;
    setStatus("saving");
    const timer = setTimeout(() => {
      void flushRef.current();
    }, 400);
    return () => clearTimeout(timer);
  }, [serialized, loaded, writable]);
  useEffect(() => {
    if (
      !editable ||
      (status !== "saving" &&
        status !== "failed" &&
        status !== "conflict" &&
        status !== "unavailable")
    )
      return;
    const warn = (e: BeforeUnloadEvent) => {
      e.preventDefault();
    };
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [status, editable]);
  return { status, loaded, flush };
}
