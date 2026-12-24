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

---

# Geconsolideerd fase-5-rapport (afronding, 8 dec 2026)

Alle tests draaiden uitsluitend op de geïsoleerde staging (`scripts/staging/*`, doel- en identiteitscontrole in de
database). Geen wijziging aan de gedeelde/live database, productie, betalingen, advertenties, publicaties of e-mail.

## 1. Regressie
Definitieve run op de actuele code: **164 testbestanden, 1.212 tests: 1.212 geslaagd, 0 mislukt, 0 overgeslagen**;
typecontrole schoon; build OK; opmaakcontrole schoon; geen waarschuwingen in de testuitvoer. Eerdere tussenrun vond
één verouderde verwachting (maandreeks bevat nu de oorspronkelijke waarde bij correcties) en één typefout; beide hersteld.
SQL-suites op staging: 63/63 groen na herstel (zie §3, bevinding S2), rijen voor/na gelijk (alles teruggedraaid).

## 2. Webhookcontroles
| Controle | Bewijs | Resultaat |
|---|---|---|
| Multi-tenantisolatie | `tests/proposals/0098_…test.sql`: lid van andere organisatie | ziet 0 webhooks, 0 leveringen, 0 meetwaarden; kan niet intrekken of aanmaken |
| Replay | 0097-test + 0098 | herhaling = "duplicate", oud tijdstempel (>5 min) = "stale", hergebruikte gebeurtenis met andere waarde = "conflict" |
| Gelijktijdigheid | `scripts/staging/webhook-concurrency.ts` (echte parallelle verbindingen) | 6× dezelfde levering tegelijk → 1 bewaard, 5 duplicaat; 3 verschillende waarden tegelijk → 1 origineel + 2 correcties in volgorde, 1 actuele waarde (rijvergrendeling per webhook) |
| Idempotentie | request-key per webhook+gebeurtenis | nooit dubbel bewaard |
| Correcties/historiek | 0098-test | origineel blijft, correctie verwijst ernaar; meetwaarden zijn permanent (database weigert verwijderen) |
| Datums/eenheden/waarden | 0098-test, 7 gevallen | "NaN", "Infinity", tekst, 1e15, toekomstige maand, ongeldige gebeurtenis-id, geen JSON → geweigerd met reden |
| Geheimbeheer | 0097 + 0098 | sleutel nooit leesbaar voor app of bezoeker; intrekken verwijdert sleutel, historiek blijft |
| Audit/fouten | 0098-test | elke inhoudelijke weigering staat met reden in de leveringslijst |

## 3. Securitybevindingen (deze ronde)
- **S1 (opgelost, voorstel 0098, staging):** waarde `"NaN"`/`"Infinity"` als tekst passeerde de controle en liep vast op
  een tabelregel → foutmelding i.p.v. nette weigering en geen auditregel. Nu: alleen JSON-getallen, |waarde| ≤ 10¹².
  Aangetoond: zonder 0098 faalt de test, met 0098 18/18.
- **S2 (opgelost):** de privilegecontrole kende de bewust publieke webhookfunctie niet → toegevoegd aan de allowlist
  (beveiliging zit in de handtekeningcontrole in de database).
- **Restpunt (bewust):** leveringen met een foute handtekening worden niet gelogd en niet meegeteld in de uurlimiet,
  zodat onbekenden de auditlijst niet kunnen vullen. Gevolg: een aanvaller kan databasewerk veroorzaken; mitigatie hoort
  bij de hosting-/netwerklaag.

## 4. Nova-integratie (bewijs: `screenshots/nova-herkomst-1280.png`)
- **Gevonden:** Nova kreeg webhookcijfers als "geïmporteerd" zonder tool en zonder correctiegeschiedenis; ze antwoordde
  eerlijk "geen wijzigingsgeschiedenis meegeleverd". **Opgelost:** context noemt nu "verstuurd door de eigen
  Zapier/Make/n8n-webhook, ondertekend, niet onafhankelijk geverifieerd" en "gecorrigeerde waarde, oorspronkelijk X",
  ook per maand (`src/lib/performance.ts`, `business-context.ts`, test `nova-measurement-provenance.test.ts`).
- **Hertest FitLab Gent (echte AI-vraag):** sept 5 via Zapier-webhook, correctie (oorspronkelijk 4), niet geverifieerd;
  okt 5 / nov 6 / dec 9 handmatig, niet geverifieerd; december als lopende maand gemarkeerd. Klopt exact met de database.
- **Isolatie:** gevraagd naar Bistro Meise → "geen cijfers in de context", niets gelekt.

## 5. Status per integratie
| Integratie | Gebouwd | Getest op staging | Alleen mock/simulatie | Ontbreekt voor echte E2E |
|---|---|---|---|---|
| Webhooks (Zapier/Make/n8n/eigen) | volledig | ja, echte HTTP + DB + Nova | — | een echte Zap/scenario van een klant (optioneel) |
| Google Analytics 4 | lezen, mapping, foutafhandeling | unit-tests | API-antwoorden | eigen Google OAuth-app: client-ID/secret, `INTEGRATIONS_STATE_SECRET`, `APP_PUBLIC_ORIGINS`, testproperty met leesrecht |
| Search Console | idem | unit-tests | idem | idem + geverifieerde testsite |
| Stripe (klantdata) | lezen met beperkte sleutel | unit-tests; eigen sandboxsleutel bewust geweigerd | API-antwoorden | een Stripe **restricted key, alleen lezen** van een testaccount |
| HubSpot | lezen met private-app-token | unit-tests | API-antwoorden | HubSpot testportal + private-app-token met alleen leesscopes |
| Meta / LinkedIn / Google Ads | conceptvoorstellen + goedkeuringsflow | ja, als gelabelde simulatie | ja, uitsluitend | ontwikkelaarsapps + platformreview; daarna testadaccount zonder budget |
| E-mail versturen | niet actief | — | — | jouw goedkeuring + verzenddomein |

Simulaties tonen altijd "testmodus" en tellen nooit als "verbonden".

## 6. Benodigde externe toegang later (minimaal)
1. Google Cloud OAuth-client (web) met alleen-lezen scopes Analytics + Search Console, en een testproperty/-site.
2. Stripe restricted key (read-only) uit een **testmodus**-account.
3. HubSpot testportal met private-app-token (alleen lezen: contacts, deals).
4. Later, aparte goedkeuring: Meta/LinkedIn/Google Ads developer-toegang; verzenddomein voor e-mail.
Geen productiecredentials nodig voor fase 5.

## 7. QA-omgeving
- Webhooks: 5 QA-webhooks gevonden, **alle ingetrokken** (sleutels verwijderd). Er is er geen meer actief.
- Testgegevens: 8 webhookwaarden (FitLab Gent, sept 2026) en 4 van de gelijktijdigheidstest (Bistro Meise, juli/aug
  2026). Verwijderen is onmogelijk: de database bewaart meetwaarden permanent (auditregel); ze blijven als gelabelde
  QA-historiek. Het script gebruikt voortaan het QA-bedrijf FitLab Gent.
- Live database: 0096, 0097, 0098 staan **alleen op staging** en wachten op jouw goedkeuring.

## 8. Commerciële beoordeling
Sterk: elk cijfer dat Nova gebruikt draagt herkomst, controlestatus en correctiegeschiedenis; isolatie en
idempotentie zijn in de database afgedwongen; webhooks maken vandaag al elke tool met Zapier/Make/n8n bruikbaar.
Zwak voor verkoop: zonder echte GA4/Search Console/Stripe/HubSpot-koppeling moet de klant cijfers zelf aanleveren
(webhook, CSV of handmatig); advertentieplatformen blijven simulatie. Fase 5 is daarmee af binnen de goedgekeurde
scope, maar "automatisch je cijfers ophalen" is pas verkoopbaar na de toegang uit §6.

## 9. GitHub en CI
Synchronisatie: gesynchroniseerd; PR #1 open naar main (head 601a1e4); CI "Validate pull request" geslaagd
(dependency audit, production build, ESLint, secret scan, unit tests). Wijzigingen van deze ronde volgen na commit.
