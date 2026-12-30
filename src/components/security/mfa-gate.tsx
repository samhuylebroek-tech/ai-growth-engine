import type { ReactNode } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { sessionHasSecondStep, tokenClaims } from "@/lib/security/mfa-session";
import { MfaChallenge } from "@/components/security/mfa-challenge";

/**
 * Accounts with two-step verification on must confirm with the authenticator at every sign-in. The database refuses organization data to an unconfirmed session; this only shows the question.
 */
export function MfaGate({ children }: { children: ReactNode }) {
  const qc = useQueryClient();
  const q = useQuery({
    queryKey: ["mfa-gate"],
    refetchInterval: 60_000,
    refetchOnWindowFocus: true,
    queryFn: async () => {
      const [factors, session] = await Promise.all([
        supabase.auth.mfa.listFactors(),
        supabase.auth.getSession(),
      ]);
      if (factors.error) throw factors.error;
      const token = session.data.session?.access_token;
      const confirmed = sessionHasSecondStep(token ? tokenClaims(token) : null);
      return { ask: factors.data.totp.length > 0 && !confirmed };
    },
  });
  if (q.isLoading) return null;
  if (q.data?.ask)
    return (
      <MfaChallenge
        reason="app"
        onVerified={async () => {
          await qc.invalidateQueries({ queryKey: ["mfa-gate"] });
          await qc.invalidateQueries();
        }}
      />
    );
  return <>{children}</>;
}
