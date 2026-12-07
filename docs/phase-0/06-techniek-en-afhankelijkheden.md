# Techniek en afhankelijkheden

- Stack: TanStack Start (React 19), Cloudflare Workers, Lovable Cloud. 43 pagina-/API-routes, 13 serverfunctiebestanden met 62 serverfuncties, 135 modules in `src/lib`.
- Data: tenant-isolatie via `org_id` + RLS; geen service-role in app-code behalve ondertekende Stripe-webhook.
- Rollen: `platform_roles` en `organization_members.role` gescheiden; werkruimtetoewijzingen begrensd door organisatierol.
- AI: alle aanroepen via `meteredGenerate` → entitlement → credits (reservering/afrekening via SQL) → provider → usage.
- Migraties: 63 bestanden in `drizzle/migrations` (live t/m 0060); 41 voorstellen in `docs/proposals` (0061–0095 alleen staging). Bestandsnamen wijken af van voorstelnummers (bv. `0059_0058_…`).

## Wat live niet werkt zolang 0061–0095 ontbreken
| Voorstel(len) | Afhankelijke functie |
| --- | --- |
| 0061–0064 | Onzekere AI-uitkomst sluiten, groeiplanbesluiten, taakuitvoering, cycli |
| 0065 | Integratiehub en externe acties |
| 0066–0071 | Omzet/BI, multi-business organisaties, wisselkoersen, org-credits |
| 0072–0087 | Budgetten, bewijs, beslisgeheugen, checks, experimenten, campagne-OS, economie |
| 0088–0092 | Beveiligingsverharding, baselines, rate limits, onboardingantwoorden, campagnevoorstellen |
| 0093 | Publieke aanvragen → CRM |
| 0094 | Actief-plan-controle (sluit 3 securityfouten) |
| 0095 | Stripe-abonnementen |

Detailinventaris per migratie (risico, rollback, tests) is fase 1.
