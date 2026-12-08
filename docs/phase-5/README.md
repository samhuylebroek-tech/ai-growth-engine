# Fase 5 — Echte integraties en automatisering (8 dec 2026)

Masterplan: Google Analytics, Search Console, HubSpot, Stripe, Meta, LinkedIn, Google Ads, e-mail, webhooks,
Zapier/Make/n8n, *voor zover accounts en toestemmingen er zijn*; foutscenario's testen; simulatie nooit als "verbonden".

## Nieuw gebouwd in deze fase
- **Ondertekende inkomende webhooks** (voorstel `docs/proposals/0097_inbound_webhooks.sql`, staging): één webhook per
  gevolgde maatstaf, voor Zapier, Make, n8n of een eigen tool. Adres `/api/public/integrations/webhook/<id>`,
  HMAC-SHA256 over `<timestamp>.<body>`, venster 5 minuten, max. 16 kB, 120 leveringen per uur, sleutel één keer getoond
  en daarna door niemand leesbaar, intrekken verwijdert de sleutel. Waarden worden "geïmporteerd resultaat" met bron
  `webhook:<tool>`; herhaling = genegeerd, zelfde gebeurtenis met andere waarde = geweigerd, nieuwe waarde voor dezelfde
  maand = correctie. Geen service-role: alle controles in één databasefunctie. Scherm op Koppelingen, NL/EN/FR.

## Getest
| Scenario | Bewijs | Resultaat |
|---|---|---|
| Geldige levering | browser + echte HTTP-aanroep op staging | 201 bewaard |
| Dubbele levering | idem | 200 "herhaling genegeerd", geen tweede waarde |
| Hergebruikte gebeurtenis, andere waarde | idem | 409 geweigerd |
| Correctie | idem | 200 correctie, vorige waarde blijft bewaard |
| Verkeerde handtekening | idem | 401 |
| Verouderde levering (15 min) | idem | 401 |
| Ongeldige inhoud / negatieve telling | idem + SQL | 422, zichtbaar als "Geweigerd" |
| Ingetrokken webhook | idem | 404, niets bewaard |
| Sleutel leesbaar voor app of bezoeker | SQL-test | geweigerd |
| Limiet, inactief abonnement, maker niet meer lid | in de databasefunctie | geweigerd + reden |
| Verlopen token (401), ingetrokken rechten (403), limiet (429), storing (5xx), onleesbaar antwoord, afgekapte data, valuta-mismatch | bestaande unit-tests providers/sync | correcte status, geen import |
| Opnieuw verbinden / veilig verbreken GA4, SC, Stripe, HubSpot | bestaande serverfuncties en tests | aanwezig |

SQL: `tests/proposals/0097_inbound_webhooks.test.sql` 13/13 PASS (rollback). Unit: `src/test/inbound-webhook.test.ts`.
Volledige reeks: 163 bestanden, 1.207 tests (na herstel van één grenscontrole) groen. Schermbewijs: `screenshots/webhooks-1280.png`.

## Stand
- **Werkt echt:** webhooks voor Zapier/Make/n8n/eigen tool (staging); alleen-lezen import en foutafhandeling voor GA4,
  Search Console, Stripe en HubSpot in code; simulaties blijven gelabeld als testmodus en tellen nooit als "verbonden".
- **Gedeeltelijk:** Stripe en HubSpot werken met een door de klant geplakte alleen-lezen sleutel, maar zijn niet met een
  echt klantaccount getest (er is geen klantaccount); de Stripe-sandboxsleutel van dit project is een volledige sleutel en
  wordt bewust geweigerd.
- **Geblokkeerd door ontbrekende accounts/toestemming:** Google Analytics en Search Console voor klanten (vereist een eigen
  Google-OAuth-app: `GOOGLE_OAUTH_CLIENT_ID`, `GOOGLE_OAUTH_CLIENT_SECRET`, `INTEGRATIONS_STATE_SECRET`,
  `APP_PUBLIC_ORIGINS` ontbreken); Meta, LinkedIn en Google Ads schrijven (vereisen ontwikkelaarstoegang en app-review
  bij die platformen, nu alleen simulatie); e-mail versturen (vereist jouw uitdrukkelijke goedkeuring en een
  verzenddomein); voorstel 0097 en 0096 op de live database (vereisen jouw goedkeuring).
