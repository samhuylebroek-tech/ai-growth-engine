# Integratiematrix

Statussen: **Bestaand** werkt · **Gedeeltelijk** · **Simulatie** · **Toekomstig**. Bron: `src/lib/registry/connectors.ts`, `src/lib/integrations*`, catalogus (40 kanalen) in `/app/integrations`.

| Kanaal | Auth | Lezen | Sync | Analyse | Voorbereiden | Uitvoeren | Fouten | Test | Status |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Website | n.v.t. | Ja (begrensd, DNS-check) | Nee | Ja | Ja | — | Ja | Unit | Bestaand |
| Documenten | n.v.t. | Ja (begrensde ZIP/XML) | — | Ja | Ja | — | Ja | Unit | Bestaand |
| Google Analytics 4 | OAuth-code | Ja | Import | Ja | — | — | Status verlopen/rechten | Staging | Gedeeltelijk (live geblokkeerd: sleutelkluis) |
| Search Console | OAuth-code | Ja | Import | Ja | — | — | idem | Staging | Gedeeltelijk |
| HubSpot | Token | Ja | Import | Ja | — | — | idem | Staging | Gedeeltelijk |
| Stripe (abonnement) | Platform | Webhook | Ja | — | — | Checkout/portaal testmodus | Ondertekend | Staging 8/8 | Gedeeltelijk (live 0095 ontbreekt) |
| Meta Ads | — | — | — | — | Voorstel | Simulatie | — | — | Simulatie |
| Google Ads | — | — | — | — | Voorstel | Simulatie | — | — | Simulatie |
| LinkedIn | — | — | — | — | Voorstel | Simulatie | — | — | Simulatie |
| Mailchimp / e-mail | — | — | — | — | Concept | — | — | — | Toekomstig |
| Shopify | — | — | — | — | — | — | — | — | Toekomstig |
| Webhooks, Zapier/Make/n8n, eigen koppeling | — | — | — | — | Aanvraag als taak | — | — | — | Toekomstig |
| Overige catalogus (≈28) | — | — | — | — | — | — | — | — | Toekomstig |

Niet getest: verlopen tokens, opnieuw verbinden, ingetrokken rechten, dubbele data, veilig verbreken — op geen enkel kanaal end-to-end.
