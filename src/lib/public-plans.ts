import { queryOptions } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

/** Public plan list and limits, read from the database so the website never states a price of its own. */
export const publicPlansQuery = queryOptions({
  queryKey: ["public-plans"],
  queryFn: async () => {
    const [p, e] = await Promise.all([
      supabase.from("plans").select("*").order("tier"),
      supabase.from("plan_entitlements").select("*"),
    ]);
    if (p.error) throw p.error;
    if (e.error) throw e.error;
    return { plans: (p.data ?? []).filter((x) => x.key !== "trial"), ents: e.data ?? [] };
  },
  staleTime: 5 * 60_000,
});
