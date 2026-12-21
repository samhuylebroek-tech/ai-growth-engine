import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { localHead } from "@/lib/page-head";
import { PageHeader } from "@/components/app/status";
import { Button } from "@/components/ui/button";
import { completeGoogleIntegration, pendingGoogleIntegration } from "@/lib/integrations.functions";
import { useI18n } from "@/lib/i18n";
import { GooglePropertyPicker } from "@/components/integrations/google-property-picker";
import type { GoogleSelection } from "@/lib/integrations/google-properties";

export const Route = createFileRoute("/_authenticated/app/integrations_/google")({
  validateSearch: z.object({
    code: z.string().optional(),
    state: z.string().optional(),
    error: z.string().optional(),
  }),
  head: () => localHead("google"),
  component: GoogleReturn,
});

function GoogleReturn() {
  const { code, state, error } = Route.useSearch();
  const complete = useServerFn(completeGoogleIntegration);
  const resume = useServerFn(pendingGoogleIntegration);
  const { t: tx } = useI18n();
  const [selection, setSelection] = useState<GoogleSelection | null>(null);
  const [result, setResult] = useState<string | null>(error ? tx("pages.int.g.cancelled") : null);
  const started = useRef(false);
  useEffect(() => {
    if (started.current || error) return;
    started.current = true;
    // The code is exchanged once; reload resumes only the encrypted selection cookie.
    window.history.replaceState(null, "", window.location.pathname);
    const request = code && state ? complete({ data: { code, state } }) : resume({ data: {} });
    request
      .then((r) => {
        if (r.ok && r.data) setSelection(r.data);
        else setResult(r.ok ? tx("pages.int.g.nothing") : r.error);
      })
      .catch(() => setResult(tx("pages.int.g.failed")));
  }, [code, state, error, complete, resume, tx]);
  return (
    <>
      <PageHeader title={tx("pages.int.g.title")} description={tx("pages.int.g.desc")} />
      {!selection && (
        <p role="status" className="text-sm">
          {result ?? (code ? tx("pages.int.g.finishing") : tx("pages.int.g.nothing"))}
        </p>
      )}
      {selection && (
        <GooglePropertyPicker
          selection={selection}
          onSaved={(status) => {
            setSelection(null);
            setResult(tx(status === "connected" ? "pages.int.g.connected" : "pages.int.g.noScope"));
          }}
          onCancel={() => {
            setSelection(null);
            setResult(tx("pages.int.g.cancelled"));
          }}
        />
      )}
      <Button variant="link" className="mt-4 px-0" asChild>
        <Link to="/app/integrations">{tx("pages.int.g.back")}</Link>
      </Button>
    </>
  );
}
