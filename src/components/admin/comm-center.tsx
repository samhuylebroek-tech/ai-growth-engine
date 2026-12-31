// Communication tab of the owner command center: which automatic e-mails exist and which are on, and messages
// the main administrator writes to customers (test to yourself first, then send, in recorded steps).
import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { Field } from "@/components/app/field";
import { Panel } from "@/components/app/status";
import { useI18n } from "@/lib/i18n";
import type { MessageKey } from "@/lib/i18n/messages";
import { AUDIENCES, messageProblem, type Audience, type CommSetting } from "@/lib/comm";
import {
  finishPlatformMessage,
  getCommCenter,
  sendPlatformMessageBatch,
  sendTestMessage,
  setCommSetting,
  startPlatformMessage,
} from "@/lib/comm.functions";

const sel =
  "h-11 w-full rounded-md border border-input bg-background px-3 text-sm focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring";

export function CommCenter({ orgs }: { orgs: { id: string; name: string }[] }) {
  const { t, tag } = useI18n();
  const qc = useQueryClient();
  const load = useServerFn(getCommCenter);
  const save = useServerFn(setCommSetting);
  const test = useServerFn(sendTestMessage);
  const start = useServerFn(startPlatformMessage);
  const batch = useServerFn(sendPlatformMessageBatch);
  const finish = useServerFn(finishPlatformMessage);
  const q = useQuery({ queryKey: ["owner-comm"], queryFn: () => load() });
  const [pending, setPending] = useState<{ key: CommSetting; enabled: boolean } | null>(null);
  const [reason, setReason] = useState("");
  const [subject, setSubject] = useState("");
  const [body, setBody] = useState("");
  const [audience, setAudience] = useState<Audience>("all");
  const [orgId, setOrgId] = useState("");
  const [busy, setBusy] = useState(false);
  const [confirm, setConfirm] = useState(false);
  const [progress, setProgress] = useState<{ done: number; total: number } | null>(null);

  if (q.isLoading)
    return (
      <p role="status" className="text-sm text-muted-foreground">
        {t("cc.comm.loading")}
      </p>
    );
  if (q.isError || !q.data || !q.data.ok)
    return (
      <div role="alert">
        <p className="text-sm">{t("cc.comm.failed")}</p>
        <Button variant="outline" className="mt-3" onClick={() => q.refetch()}>
          {t("pg.retry")}
        </Button>
      </div>
    );
  const d = q.data;
  const enabled = (key: CommSetting) => d.settings.find((s) => s.key === key)?.enabled === true;
  const input = { subject, body, audience, orgId: audience === "one" ? orgId || null : null };
  const problem = messageProblem(input);
  const count = audience === "one" ? (orgId ? 1 : 0) : d.counts[audience];
  const refresh = () => qc.invalidateQueries({ queryKey: ["owner-comm"] });

  async function applySetting() {
    if (!pending) return;
    setBusy(true);
    const r = await save({ data: { ...pending, reason } }).catch(() => null);
    setBusy(false);
    if (!r?.ok) return void toast.error(t("cc.comm.saveFailed"));
    toast.success(t("cc.comm.saved"));
    setPending(null);
    setReason("");
    void refresh();
  }
  async function sendTest() {
    setBusy(true);
    const r = await test({ data: input }).catch(() => null);
    setBusy(false);
    if (r?.ok) toast.success(t("cc.comm.testSent", { email: d.me }));
    else toast.error(t("cc.comm.notSent"));
  }
  async function sendAll() {
    setBusy(true);
    setConfirm(false);
    const s = await start({ data: input }).catch(() => null);
    if (!s?.ok) {
      setBusy(false);
      return void toast.error(
        t(
          s?.error === "no_recipients"
            ? "cc.comm.noRecipients"
            : s?.error === "too_many_messages"
              ? "cc.comm.tooMany"
              : "cc.comm.notSent",
        ),
      );
    }
    let offset = 0;
    let sent = 0;
    let failed = 0;
    const total = count ?? 0;
    setProgress({ done: 0, total });
    // A step that fails is not repeated blindly: the message is closed with what was really sent.
    for (let guard = 0; guard < 5000; guard++) {
      const r = await batch({ data: { id: s.id, offset } }).catch(() => null);
      if (!r?.ok) break;
      sent += r.sent;
      failed += r.failed;
      offset = r.next;
      setProgress({ done: offset, total: Math.max(total, offset) });
      if (r.done) break;
    }
    const closed = await finish({ data: { id: s.id, sent, failed } }).catch(() => null);
    setBusy(false);
    setProgress(null);
    if (closed?.ok && failed === 0 && sent > 0) {
      toast.success(t("cc.comm.sentAll", { n: sent }));
      setSubject("");
      setBody("");
    } else toast.error(t("cc.comm.sentPartly", { sent, failed }));
    void refresh();
  }

  const automatic: { key: CommSetting | null; name: MessageKey; when: MessageKey }[] = [
    { key: null, name: "cc.comm.mail.confirm", when: "cc.comm.mail.confirmWhen" },
    { key: null, name: "cc.comm.mail.reset", when: "cc.comm.mail.resetWhen" },
    { key: "welcome_customer", name: "cc.comm.mail.welcome", when: "cc.comm.mail.welcomeWhen" },
    {
      key: "notify_owner_new_customer",
      name: "cc.comm.mail.notice",
      when: "cc.comm.mail.noticeWhen",
    },
  ];

  return (
    <div className="space-y-8">
      <Panel>
        <h2 className="text-base font-semibold">{t("cc.comm.senderTitle")}</h2>
        <p className="mt-1 text-sm text-muted-foreground">{t("cc.comm.sender")}</p>
      </Panel>

      <section aria-labelledby="comm-auto">
        <h2 id="comm-auto" className="text-base font-semibold">
          {t("cc.comm.autoTitle")}
        </h2>
        <p className="mt-1 text-sm text-muted-foreground">{t("cc.comm.autoDesc")}</p>
        <ul className="mt-4 divide-y divide-border rounded-xl border border-border">
          {automatic.map((m) => (
            <li key={m.name} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 p-4">
              <div className="min-w-0">
                <p className="text-sm font-medium">{t(m.name)}</p>
                <p className="text-xs text-muted-foreground">{t(m.when)}</p>
              </div>
              {m.key ? (
                <Switch
                  aria-label={t(m.name)}
                  checked={pending?.key === m.key ? pending.enabled : enabled(m.key)}
                  disabled={busy}
                  onCheckedChange={(v) => {
                    setPending({ key: m.key!, enabled: v });
                    setReason("");
                  }}
                />
              ) : (
                <span className="text-xs text-muted-foreground">{t("cc.comm.alwaysOn")}</span>
              )}
              {m.key && pending?.key === m.key && (
                <form
                  className="col-span-2 grid gap-2 sm:grid-cols-[minmax(0,1fr)_auto_auto]"
                  onSubmit={(e) => {
                    e.preventDefault();
                    void applySetting();
                  }}
                >
                  <Input
                    aria-label={t("cc.comm.reason")}
                    placeholder={t("cc.comm.reason")}
                    value={reason}
                    maxLength={300}
                    onChange={(e) => setReason(e.target.value)}
                  />
                  <Button type="submit" disabled={busy || reason.trim().length < 3}>
                    {t(pending.enabled ? "cc.comm.turnOn" : "cc.comm.turnOff")}
                  </Button>
                  <Button type="button" variant="ghost" onClick={() => setPending(null)}>
                    {t("cc.comm.cancel")}
                  </Button>
                </form>
              )}
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="comm-write">
        <h2 id="comm-write" className="text-base font-semibold">
          {t("cc.comm.writeTitle")}
        </h2>
        <p className="mt-1 text-sm text-muted-foreground">{t("cc.comm.writeDesc")}</p>
        <div className="mt-4 grid max-w-2xl gap-4">
          <Field label={t("cc.comm.audience")}>
            <select
              className={sel}
              value={audience}
              onChange={(e) => {
                setAudience(e.target.value as Audience);
                setConfirm(false);
              }}
            >
              {AUDIENCES.map((a) => (
                <option key={a} value={a}>
                  {t(`cc.comm.aud.${a}` as MessageKey)}
                  {a !== "one" && d.counts[a] != null ? ` (${d.counts[a]})` : ""}
                </option>
              ))}
            </select>
          </Field>
          {audience === "one" && (
            <Field label={t("cc.comm.customer")}>
              <select className={sel} value={orgId} onChange={(e) => setOrgId(e.target.value)}>
                <option value="">{t("cc.comm.chooseCustomer")}</option>
                {orgs.map((o) => (
                  <option key={o.id} value={o.id}>
                    {o.name}
                  </option>
                ))}
              </select>
            </Field>
          )}
          <Field label={t("cc.comm.subject")}>
            <Input value={subject} maxLength={150} onChange={(e) => setSubject(e.target.value)} />
          </Field>
          <Field label={t("cc.comm.body")}>
            <Textarea
              rows={8}
              value={body}
              maxLength={5000}
              onChange={(e) => setBody(e.target.value)}
            />
          </Field>
          <p className="text-xs text-muted-foreground">{t("cc.comm.plain")}</p>
          {progress && (
            <p role="status" className="text-sm">
              {t("cc.comm.progress", { done: progress.done, total: progress.total })}
            </p>
          )}
          <div className="flex flex-col gap-2 sm:flex-row">
            <Button variant="outline" disabled={busy || !!problem} onClick={() => void sendTest()}>
              {t("cc.comm.test")}
            </Button>
            {confirm ? (
              <>
                <Button disabled={busy || !!problem || !count} onClick={() => void sendAll()}>
                  {t("cc.comm.confirmSend", { n: count ?? 0 })}
                </Button>
                <Button variant="ghost" onClick={() => setConfirm(false)}>
                  {t("cc.comm.cancel")}
                </Button>
              </>
            ) : (
              <Button disabled={busy || !!problem || !count} onClick={() => setConfirm(true)}>
                {t("cc.comm.send")}
              </Button>
            )}
          </div>
          {count === 0 && (
            <p className="text-sm text-muted-foreground">{t("cc.comm.noRecipients")}</p>
          )}
          {count == null && audience !== "one" && (
            <p className="text-sm text-destructive">{t("cc.comm.countUnknown")}</p>
          )}
        </div>
      </section>

      <section aria-labelledby="comm-sent">
        <h2 id="comm-sent" className="text-base font-semibold">
          {t("cc.comm.sentTitle")}
        </h2>
        {d.messages.length === 0 ? (
          <p className="mt-2 text-sm text-muted-foreground">{t("cc.comm.sentEmpty")}</p>
        ) : (
          <div className="mt-3 overflow-x-auto rounded-xl border border-border">
            <table className="w-full text-sm">
              <thead className="bg-muted/50 text-left text-xs text-muted-foreground">
                <tr>
                  <th className="px-3 py-2">{t("cc.comm.col.when")}</th>
                  <th className="px-3 py-2">{t("cc.comm.subject")}</th>
                  <th className="px-3 py-2">{t("cc.comm.audience")}</th>
                  <th className="px-3 py-2">{t("cc.comm.col.result")}</th>
                </tr>
              </thead>
              <tbody>
                {d.messages.map((m) => (
                  <tr key={m.id} className="border-t border-border">
                    <td className="whitespace-nowrap px-3 py-2">
                      {new Date(m.created_at).toLocaleString(tag)}
                    </td>
                    <td className="px-3 py-2">{m.subject}</td>
                    <td className="px-3 py-2">{t(`cc.comm.aud.${m.audience}` as MessageKey)}</td>
                    <td className="px-3 py-2">
                      {t("cc.comm.result", {
                        sent: m.sent_count,
                        total: m.recipient_count,
                        failed: m.failed_count,
                      })}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
