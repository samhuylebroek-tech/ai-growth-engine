import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { platformOwnerGate } from "@/lib/security/owner";
import { AUDIENCES, COMM_SETTINGS, MESSAGE_BATCH, deliverable, messageProblem } from "@/lib/comm";

// Communication from the control center. Authorization: exact Platform Owner role plus a two-step verified session
// before every read and send; recipients, settings and the message record come from role-checked database functions
// (0122) under the caller's own session, never a service-role client. The one customer-callable function sends the
// fixed welcome e-mail to the caller's own address and the fixed notice to the administrator, once per business.

const claimEmail = (claims: unknown): string =>
  typeof claims === "object" &&
  claims !== null &&
  typeof (claims as { email?: unknown }).email === "string"
    ? (claims as { email: string }).email
    : "";

export const getCommCenter = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const sb = context.supabase;
    const gate = await platformOwnerGate(sb, context.claims, "communication");
    if (gate !== "ok") return { ok: false as const, error: gate };
    const [settings, messages, ...groups] = await Promise.all([
      sb.from("platform_comm_settings").select("key,enabled,updated_at").order("key"),
      sb
        .from("platform_messages")
        .select("id,subject,audience,recipient_count,sent_count,failed_count,status,created_at")
        .order("created_at", { ascending: false })
        .limit(50),
      ...AUDIENCES.filter((a) => a !== "one").map((a) =>
        sb.rpc("platform_message_recipients", { _audience: a, _org: null as unknown as string }),
      ),
    ]);
    if (settings.error || messages.error)
      return { ok: false as const, error: "unavailable" as const };
    const counts: Record<string, number | null> = {};
    AUDIENCES.filter((a) => a !== "one").forEach((a, i) => {
      const g = groups[i];
      counts[a] = !g || g.error ? null : g.data.length;
    });
    return {
      ok: true as const,
      me: claimEmail(context.claims),
      settings: settings.data,
      messages: messages.data,
      counts,
    };
  });

export const setCommSetting = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) =>
    z
      .object({
        key: z.enum(COMM_SETTINGS),
        enabled: z.boolean(),
        reason: z.string().trim().min(3).max(300),
      })
      .parse(d),
  )
  .handler(async ({ data, context }) => {
    const gate = await platformOwnerGate(context.supabase, context.claims, "communication");
    if (gate !== "ok") return { ok: false as const, error: gate };
    const r = await context.supabase.rpc("set_platform_comm_setting", {
      _key: data.key,
      _enabled: data.enabled,
      _reason: data.reason,
    });
    return r.error ? { ok: false as const, error: "unavailable" as const } : { ok: true as const };
  });

const messageInput = z.object({
  subject: z.string().max(150),
  body: z.string().max(5000),
  audience: z.enum(AUDIENCES),
  orgId: z.string().uuid().nullable().optional(),
});

/** Sends the message to the administrator's own address only, so it can be read before customers get it. */
export const sendTestMessage = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) => messageInput.parse(d))
  .handler(async ({ data, context }) => {
    const gate = await platformOwnerGate(context.supabase, context.claims, "communication");
    if (gate !== "ok") return { ok: false as const, error: gate };
    const problem = messageProblem(data);
    if (problem) return { ok: false as const, error: problem };
    const me = claimEmail(context.claims);
    if (!deliverable(me)) return { ok: false as const, error: "unavailable" as const };
    try {
      const { sendTemplateEmail } = await import("@/lib/email-templates/send-email");
      const r = await sendTemplateEmail("platform-message", me, {
        templateData: {
          subject: `[Test] ${data.subject.trim()}`.slice(0, 150),
          body: data.body.trim(),
        },
      });
      return r.sent ? { ok: true as const } : { ok: false as const, error: "not_sent" as const };
    } catch (e) {
      console.error("[comm] test message failed", e instanceof Error ? e.message : e);
      return { ok: false as const, error: "not_sent" as const };
    }
  });

export const startPlatformMessage = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) => messageInput.parse(d))
  .handler(async ({ data, context }) => {
    const gate = await platformOwnerGate(context.supabase, context.claims, "communication");
    if (gate !== "ok") return { ok: false as const, error: gate };
    const problem = messageProblem(data);
    if (problem) return { ok: false as const, error: problem };
    const r = await context.supabase.rpc("start_platform_message", {
      _subject: data.subject,
      _body: data.body,
      _audience: data.audience,
      _org: (data.orgId ?? null) as unknown as string,
    });
    if (r.error) {
      const known = ["no_recipients", "too_many_messages"].find((k) => r.error.message.includes(k));
      return {
        ok: false as const,
        error: (known ?? "unavailable") as "no_recipients" | "too_many_messages" | "unavailable",
      };
    }
    return { ok: true as const, id: r.data as string };
  });

/** Sends one step of an open message. The screen repeats it until `done`, then records the totals. */
export const sendPlatformMessageBatch = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) =>
    z.object({ id: z.string().uuid(), offset: z.number().int().min(0).max(100000) }).parse(d),
  )
  .handler(async ({ data, context }) => {
    const sb = context.supabase;
    const gate = await platformOwnerGate(sb, context.claims, "communication");
    if (gate !== "ok") return { ok: false as const, error: gate };
    const m = await sb
      .from("platform_messages")
      .select("id,subject,body,audience,org_id,status,created_by")
      .eq("id", data.id)
      .maybeSingle();
    if (m.error || !m.data || m.data.status !== "sending" || m.data.created_by !== context.userId)
      return { ok: false as const, error: "unavailable" as const };
    const list = await sb.rpc("platform_message_recipients", {
      _audience: m.data.audience,
      _org: m.data.org_id as unknown as string,
    });
    if (list.error) return { ok: false as const, error: "unavailable" as const };
    const all = [...list.data].sort((a, b) => a.email.localeCompare(b.email));
    const step = all.slice(data.offset, data.offset + MESSAGE_BATCH);
    const { sendTemplateEmail } = await import("@/lib/email-templates/send-email");
    let sent = 0;
    let failed = 0;
    for (const r of step) {
      if (!deliverable(r.email)) {
        failed++;
        continue;
      }
      try {
        const out = await sendTemplateEmail("platform-message", r.email, {
          templateData: { subject: m.data.subject, body: m.data.body },
          // One e-mail per message and address, also when a step is repeated after a lost answer.
          idempotencyKey: `msg-${m.data.id}-${r.email}`,
        });
        if (out.sent) sent++;
        else failed++;
      } catch (e) {
        failed++;
        console.error("[comm] message not sent", e instanceof Error ? e.message : e);
      }
    }
    const next = data.offset + step.length;
    return { ok: true as const, sent, failed, next, done: next >= all.length };
  });

export const finishPlatformMessage = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) =>
    z
      .object({
        id: z.string().uuid(),
        sent: z.number().int().min(0),
        failed: z.number().int().min(0),
      })
      .parse(d),
  )
  .handler(async ({ data, context }) => {
    const gate = await platformOwnerGate(context.supabase, context.claims, "communication");
    if (gate !== "ok") return { ok: false as const, error: gate };
    const r = await context.supabase.rpc("finish_platform_message", {
      _id: data.id,
      _sent: data.sent,
      _failed: data.failed,
    });
    return r.error ? { ok: false as const, error: "unavailable" as const } : { ok: true as const };
  });

/**
 * After a customer creates a business: the welcome e-mail to their own address and a notice to the administrator,
 * each only when switched on and each once per business. A failure here never blocks the customer.
 */
export const notifyOrganizationCreated = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) =>
    z.object({ orgId: z.string().uuid(), locale: z.enum(["nl", "fr", "en"]) }).parse(d),
  )
  .handler(async ({ data, context }) => {
    const sb = context.supabase;
    const org = await sb
      .from("organizations")
      .select("id,name,created_by,created_at")
      .eq("id", data.orgId)
      .maybeSingle();
    if (
      org.error ||
      !org.data ||
      org.data.created_by !== context.userId ||
      Date.now() - new Date(org.data.created_at).getTime() > 15 * 60_000
    )
      return { ok: false as const };
    const created = org.data;
    const email = claimEmail(context.claims);
    const [welcome, notice] = await Promise.all([
      sb.rpc("comm_setting_enabled", { _key: "welcome_customer" }),
      sb.rpc("comm_setting_enabled", { _key: "notify_owner_new_customer" }),
    ]);
    const { sendTemplateEmail } = await import("@/lib/email-templates/send-email");
    const attempt = async (label: string, run: () => Promise<unknown>) => {
      try {
        await run();
      } catch (e) {
        console.error(`[comm] ${label} not sent`, e instanceof Error ? e.message : e);
      }
    };
    if (welcome.data === true && deliverable(email))
      await attempt("welcome", () =>
        sendTemplateEmail("welcome", email, {
          templateData: { orgName: created.name, locale: data.locale },
          idempotencyKey: `welcome-${created.id}`,
          replyTo: "info@upnova.be",
        }),
      );
    if (notice.data === true)
      await attempt("owner notice", () =>
        sendTemplateEmail("owner-new-customer", "", {
          templateData: {
            orgName: created.name,
            email,
            createdAt: new Date(created.created_at).toLocaleString("nl-BE", {
              timeZone: "Europe/Brussels",
            }),
          },
          idempotencyKey: `newcust-${created.id}`,
        }),
      );
    return { ok: true as const };
  });
