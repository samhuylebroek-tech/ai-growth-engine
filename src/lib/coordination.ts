import { z } from "zod";
import { executionSelectionSchema } from "@/lib/execution-context";
import {
  specialistKeySchema,
  SPECIALISTS,
  specialistOutputSchema,
  type SpecialistKey,
} from "@/lib/specialists";
import { quoteUntrusted } from "@/lib/security/upload";

export const coordinationInputSchema = z
  .object({
    orgId: z.guid(),
    workspaceId: z.guid(),
    requestKey: z.guid(),
    request: z.string().trim().min(3).max(4000),
    mode: z.enum(["manual", "auto"]).default("manual"),
    agents: z
      .array(specialistKeySchema)
      .length(2)
      .refine((a) => new Set(a).size === 2, "Choose two different specialists")
      .optional(),
    executionContext: executionSelectionSchema,
    // Optional: absent keeps the legacy fresh-analysis behaviour; null explicitly starts fresh; a UUID is ownership-checked server-side.
    conversationId: z.guid().nullable().optional(),
  })
  .superRefine((value, context) => {
    if (value.mode === "manual" && !value.agents) {
      context.addIssue({
        code: "custom",
        path: ["agents"],
        message: "Manual coordination requires two specialists.",
      });
    }
    if (value.mode === "auto" && value.agents) {
      context.addIssue({
        code: "custom",
        path: ["agents"],
        message: "Specialists are selected internally in automatic mode.",
      });
    }
  })
  .transform((value) => ({ ...value, agents: value.agents ?? [] }));

/** Bounded routing from the request topic; no AI call is spent on selecting specialists. */
export function selectSpecialistsForRequest(request: string): [SpecialistKey, SpecialistKey] {
  const text = request.toLowerCase();
  const seo =
    /(^|[^a-z])seo([^a-z]|$)|search engine|organic search|keyword|ranking|search visibility|technical seo|zoekmachineoptimalisatie|zoekmachine|organische zoekresultaten|zoekwoorden|zoekzichtbaarheid|référencement|mots-clés|visibilité organique|optimisation des moteurs/.test(
      text,
    );
  const content =
    /content|inhoud|contenu|article|artikels?|blog|newsletter|nieuwsbrief|lettre d'information|social media|sociale media|réseaux sociaux|social post|sociale posts?|copywriting|copy|rédaction|tekst|texte|creative|video script|videoscript|script vidéo/.test(
      text,
    );
  const research =
    /market|markt|marché|competitor|concurrent|competition|concurrence|audience|doelgroep|public cible|customer segment|klantsegment|segment client|persona|pricing|prijszetting|prijzen|tarification|positioning|positionering|positionnement|demand|vraag|demande|industry|industrie|branche|secteur|research|onderzoek|étude/.test(
      text,
    );
  if (seo && content) return ["seo", "content"];
  if (seo) return ["research", "seo"];
  if (content) return ["strategy", "content"];
  if (research) return ["research", "strategy"];
  return ["strategy", "research"];
}
export const COORDINATION_LIMITS = {
  specialists: 2,
  calls: 3,
  /** Fixed price of each of the three steps (CREDIT_WEIGHTS.coordinationStep); the database reserves the same. */
  reservePerCall: 5,
  maxCredits: 15,
} as const;
export const coordinationClaimSchema = z.object({
  claimed: z.boolean(),
  id: z.guid(),
  status: z.enum(["running", "succeeded", "failed"]),
  runIds: z.array(z.guid()).length(3).optional(),
  conversationId: z.guid().nullable().optional(),
  messageId: z.guid().nullable().optional(),
  error: z.string().nullable().optional(),
});
export const coordinationReceiptSchema = z.object({
  conversationId: z.guid(),
  messageId: z.guid(),
  credits: z.number().int().min(0).max(150).optional(),
});
export type SpecialistAnalysis = {
  agent: z.infer<typeof specialistKeySchema>;
  output: z.infer<typeof specialistOutputSchema>;
};
export function synthesisEvidence(results: SpecialistAnalysis[]) {
  if (results.length !== 2 || new Set(results.map((r) => r.agent)).size !== 2)
    throw new Error("Two independent analyses are required");
  return results
    .map((r) =>
      quoteUntrusted(
        `${SPECIALISTS[r.agent].name} analysis — hypotheses, not verified facts`,
        JSON.stringify(specialistOutputSchema.parse(r.output)),
        10000,
      ),
    )
    .join("\n\n");
}

/** No retries or recursive dispatch: each child once, then one synthesis. */
export async function coordinateOnce<T, R>(
  agents: z.infer<typeof specialistKeySchema>[],
  analyze: (agent: z.infer<typeof specialistKeySchema>, index: number) => Promise<T>,
  synthesize: (results: T[]) => Promise<R>,
): Promise<R> {
  const selected = z
    .array(specialistKeySchema)
    .length(2)
    .refine((a) => new Set(a).size === 2)
    .parse(agents);
  const results: T[] = [];
  for (const [index, agent] of selected.entries()) results.push(await analyze(agent, index));
  return synthesize(results);
}
