// Admin actions for signed inbound webhooks (proposal 0097). The secret is returned once, at creation.
import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { WEBHOOK_TOOLS } from "@/lib/integrations/webhook";

type Result<T> = { ok: true; data: T } | { ok: false; error: string };
const msg = (e: { message?: string } | null) => (e?.message ?? "error").slice(0, 120);

export const createInboundWebhook = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) =>
    z
      .object({
        metricId: z.guid(),
        tool: z.enum(WEBHOOK_TOOLS),
        label: z.string().trim().min(1).max(80),
      })
      .parse(d),
  )
  .handler(async ({ data, context }): Promise<Result<{ id: string; secret: string }>> => {
    const r = await context.supabase.rpc(
      "create_integration_webhook" as never,
      {
        _metric: data.metricId,
        _tool: data.tool,
        _label: data.label,
      } as never,
    );
    if (r.error) return { ok: false, error: msg(r.error) };
    const out = z.object({ id: z.guid(), secret: z.string().length(64) }).safeParse(r.data);
    return out.success ? { ok: true, data: out.data } : { ok: false, error: "error" };
  });

export const revokeInboundWebhook = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => z.object({ id: z.guid() }).parse(d))
  .handler(async ({ data, context }): Promise<Result<null>> => {
    const r = await context.supabase.rpc(
      "revoke_integration_webhook" as never,
      { _id: data.id } as never,
    );
    return r.error ? { ok: false, error: msg(r.error) } : { ok: true, data: null };
  });
