// Publishable-key RPC for the public webhook route; the database function does every check (proposal 0097).
import { createClient } from "@supabase/supabase-js";

export async function receiveWebhook(
  id: string,
  ts: number,
  signature: string,
  body: string,
): Promise<string | null> {
  const url = process.env["SUPABASE_URL"],
    key = process.env["SUPABASE_PUBLISHABLE_KEY"];
  if (!url || !key) return null;
  // New-format publishable keys are not bearer tokens; send them as the API key only.
  const sb = createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
    global: {
      fetch: (input, init) => {
        const headers = new Headers(init?.headers);
        if (key.startsWith("sb_") && headers.get("Authorization") === `Bearer ${key}`)
          headers.delete("Authorization");
        headers.set("apikey", key);
        return fetch(input, { ...init, headers });
      },
    },
  });
  const r = await sb.rpc(
    "receive_integration_webhook" as never,
    {
      _id: id,
      _ts: ts,
      _signature: signature,
      _body: body,
    } as never,
  );
  if (r.error) {
    console.error("inbound webhook failed", r.error.code);
    return null;
  }
  return String((r.data as { status?: string } | null)?.status ?? "") || null;
}
