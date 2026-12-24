import { useI18n } from "@/lib/i18n";
import { localHead } from "@/lib/page-head";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { authErrorKind, takeRecoveryIntent } from "@/lib/auth";
import { withAuthTimeout } from "@/lib/auth-request";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { AccessLayout } from "@/components/public/access-layout";

export const Route = createFileRoute("/reset-password")({
  head: () => ({ meta: [...localHead("reset").meta, { name: "robots", content: "noindex" }] }),
  component: ResetPassword,
});

function ResetPassword() {
  const [pw, setPw] = useState("");
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);
  const [weak, setWeak] = useState(false);
  const [state, setState] = useState<"checking" | "ready" | "invalid">("checking");
  const [recoveryIntent] = useState(() => takeRecoveryIntent());
  const navigate = useNavigate();
  const { t } = useI18n();

  useEffect(() => {
    if (!recoveryIntent) {
      setState("invalid");
      return;
    }
    let active = true;
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event) => {
      if (active && event === "PASSWORD_RECOVERY") setState("ready");
    });
    void supabase.auth.getSession().then(({ data }) => {
      if (active && data.session) setState("ready");
    });
    const timeout = window.setTimeout(() => {
      if (active) setState((current) => (current === "ready" ? "ready" : "invalid"));
    }, 8000);
    return () => {
      active = false;
      window.clearTimeout(timeout);
      subscription.unsubscribe();
    };
  }, [recoveryIntent]);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (state !== "ready") {
      setState("invalid");
      return;
    }
    setBusy(true);
    setFailed(false);
    setWeak(false);
    try {
      const { error } = await withAuthTimeout(
        supabase.auth.updateUser({ password: pw }),
        t("ux.reset.failed"),
      );
      if (error) throw error;
      toast.success(t("ux.reset.done"));
      navigate({ to: "/app" });
    } catch (err) {
      if (authErrorKind(err) === "weakPassword") setWeak(true);
      else setFailed(true);
    } finally {
      setBusy(false);
    }
  }

  if (state === "invalid")
    return (
      <AccessLayout>
        <div className="rounded-2xl border border-border bg-card p-7 text-center shadow-sm sm:p-8">
          <h1 className="text-2xl font-semibold">{t("ux.reset.invalid")}</h1>
          <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
            {t("ux.reset.invalidText")}
          </p>
          <Button asChild className="mt-6 w-full">
            <Link to="/auth" search={{ mode: "forgot" }}>
              {t("ux.reset.request")}
            </Link>
          </Button>
        </div>
      </AccessLayout>
    );

  return (
    <AccessLayout>
      <form
        onSubmit={submit}
        className="w-full space-y-5 rounded-2xl border border-border bg-card p-7 shadow-sm sm:p-8"
      >
        <h1 className="text-2xl font-semibold">{t("ux.reset.title")}</h1>
        {state === "checking" ? (
          <p role="status" className="text-sm text-muted-foreground">
            {t("ux.reset.checking")}
          </p>
        ) : (
          <>
            <div className="space-y-1.5">
              <Label htmlFor="pw">{t("ux.reset.new")}</Label>
              <Input
                id="pw"
                type="password"
                minLength={8}
                required
                value={pw}
                onChange={(e) => setPw(e.target.value)}
                autoComplete="new-password"
                disabled={busy}
              />
            </div>
            <Button className="w-full" disabled={busy}>
              {busy ? t("ux.reset.busy") : t("ux.reset.save")}
            </Button>
            {weak && (
              <p role="alert" className="text-sm text-destructive">
                {t("pages.au.err.weakPassword")}
              </p>
            )}
            {failed && (
              <div className="space-y-2">
                <p role="alert" className="text-sm text-destructive">
                  {t("ux.reset.failed")}
                </p>
                <Button asChild variant="link">
                  <Link to="/auth" search={{ mode: "forgot" }}>
                    {t("ux.reset.request")}
                  </Link>
                </Button>
              </div>
            )}
          </>
        )}
      </form>
    </AccessLayout>
  );
}
