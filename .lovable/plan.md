# Masterplan AI Growth System — uitvoering volgens het definitieve mandaat

Leidend document: de definitieve master execution prompt. Doel: één werkend, veilig, intuïtief en verkoopbaar platform waarin Nova een ondernemer zonder technische kennis door de hele groeicyclus leidt (begrijpen → analyseren → kansen → strategie → plan → voorbereiden → goedkeuren → uitvoeren → meten → optimaliseren), voor horeca, fitness, lokale dienstverleners, praktijken, webshops, B2B/SaaS en bedrijven met meerdere locaties of merken.

## Werkwijze
- Acht fases (0–7), strikt na elkaar. Binnen een fase werk ik volledig autonoom van A tot Z: onderzoeken, beslissen, bouwen, integreren, testen, fouten oplossen, opnieuw testen, roadmap bijwerken.
- Geen tussentijdse vragen of voortgangsrapporten. Vragen alleen gebundeld bij: aparte toestemming, ontbrekend account/sleutel, fundamentele productkeuze, onoplosbaar veiligheidsrisico of onomkeerbare impact. Intussen werk ik door aan wat niet geblokkeerd is.
- Na elke fase één geconsolideerd rapport (12 punten uit het mandaat, inclusief commerciële beoordeling en status van alle checklistregels), met duidelijk "volledig afgerond" of "bevat geblokkeerde essentiële onderdelen". Daarna stop ik en wacht op jouw goedkeuring.
- Bestaande investering blijft: architectuur, data, logica, beveiliging, AI, integraties, abonnementen en credits. Niets vervangen of verwijderen zonder inventaris, motivering en behoudplan.
- Commerciële toets bij elke keuze: begrijpt, vertrouwt, gebruikt en betaalt de ondernemer?

## Absolute grenzen (zonder aparte toestemming nooit)
Gedeelde database wijzigen of 0061–0095 toepassen · productie wijzigen · live betalingen · advertentie-uitgaven · extern publiceren · marketingmails versturen · onomkeerbare of financiële externe acties · productieklanten raken. Preview deelt de database en wordt als beschermd behandeld. Stripe alleen testmodus. Sleutelkluis en ontwikkelaarsaccounts vergen aparte toestemming. Externe acties alleen na goedkeuring of een intrekbare autorisatie met kanaal, bedrag en periode.

## Centrale checklist (roadmap.md)
Per taak: gewenst resultaat · status (niet gestart / in uitvoering / geblokkeerd / geïmplementeerd / getest / goedgekeurd) · implementatie · afhankelijkheden · testmethode · acceptatiecriteria · bewijs (testrun, ingelogde browsertest, screenshot, SQL-isolatietest, scan, CI, commit). Bestaande code alleen is nooit "klaar".

## Fase 0 — Volledige inventaris en nulmeting (start na goedkeuring)
1. Routekaart: alle publieke en ingelogde routes, met screenshot desktop, tablet en mobiel, en per route een beslissing: opnieuw ontwerpen / samenvoegen / expertzone / behouden / uit het zicht (adres blijft).
2. Flowkaart: alle bestaande gebruikersflows met waar ze werken en waar ze breken.
3. Componentenoverzicht en UX-problemeninventaris (taalmenging, jargon, testdata, lege staten, fouttoestanden, mobiel).
4. Nova-functiekaart: per stap van de groeicyclus bestaat / verbeteren / nieuw, met codeverwijzing.
5. Integratiematrix: per kanaal authenticatie, lezen, sync, analyse, voorbereiden, uitvoeren, foutafhandeling, teststatus; status bestaand / gedeeltelijk / simulatie / toekomstig.
6. Technische afhankelijkhedenkaart: database en migraties (live vs staging), serverfuncties, rollen en rechten, abonnementen en credits, CRM/leads/campagnes/content/resultaten.
7. Beveiligingsoverzicht: openstaande scanbevindingen, SSRF/DNS-rebinding, multi-tenancy en RLS.
8. Nulmeting GitHub en CI per check, build, typecheck, volledige testsuite en RLS-isolatietest.
9. Oplosbare problemen binnen het mandaat (zonder database of productie te raken) meteen oplossen en hertesten.
10. Rapport fase 0, daarna stoppen.

## Fase 1 — Databasevoorstel en technische stabilisatie
Per migratie 0061–0095: wat ze wijzigt, betrokken tabellen/policies/functies, afhankelijkheden, afhankelijke functionaliteit, risico's, impact bij niet toepassen, rollback, benodigde tests. Eén apart wijzigingsvoorstel; niets uitvoeren. Stabiliseren: build, types, tests, CI, beveiliging, toegangscontrole, foutafhandeling. Tests met gevolgen alleen op aantoonbaar geïsoleerde staging.

## Fase 2 — Nieuwe productarchitectuur en ontwerpsysteem
Vanuit de ondernemer, niet vanuit de huidige interface: informatiearchitectuur, navigatie, typografie, kleur, componenten, formulieren, lege en fouttoestanden, desktop/tablet/mobiel, volledige NL/FR/EN.
```text
Vandaag      Nova, prioriteiten, goedkeuringen, volgende stap
Groeiplan    strategie, campagnes, tijdlijn, content, budget
Klanten      aanvragen, opvolging, verkopen
Resultaten   omzet, kosten, prestaties, metingen
Instellingen bedrijf, koppelingen, team, abonnement, facturatie, meldingen, privacy
Help         uitleg, Nova, ondersteuning
```
Rustig, premium, geen technische dashboards; elke bestaande waardevolle functie krijgt een plek.

## Fase 3 — Volledige website- en applicatieredesign
Alle onderdelen uit het mandaat, van publieke site, registratie, login en herstel tot onboarding (~3 minuten eerste waarde), Vandaag, Groeiplan, campagnes en tijdlijn, contentstudio, CRM, leads, goedkeuringen, koppelingen, resultaten, instellingen, team, abonnement, facturatie, meldingen, help en alle mobiele flows. Geen schijnfunctionaliteit; testdata en experimenten onzichtbaar; expertzone voor geavanceerde functies.

## Fase 4 — Nova als volledige groeipartner
Alle Nova-taken uit het mandaat (bedrijf begrijpen, website/documenten analyseren, concurrentie, strategie, 90/180-dagenplan, budgetscenario's, campagnes/content/taken, goedkeuringen, uitvoering via echte koppelingen, interpretatie, verbetervoorstellen). Elke uitspraak gelabeld (feit, berekend, schatting, hypothese, aanbeveling, ontbreekt), met bronnen en aannames; budget en ROI als bandbreedte; nooit verzonnen cijfers of acties.

## Fase 5 — Echte integraties en automatisering
Google Analytics, Search Console, HubSpot, Stripe, Meta, LinkedIn, Google Ads, e-mail, webhooks, Zapier/Make/n8n, voor zover accounts en toestemmingen er zijn. Testen van verlopen tokens, opnieuw verbinden, ingetrokken rechten, syncfouten, storingen, limieten, dubbels en veilig verbreken. Simulatie nooit als "verbonden".

## Fase 6 — Commerciële end-to-endvalidatie
Vijf scenario's (restaurant, fitness, B2B-software, webshop, lokale dienstverlening) door alle 16 stappen van registratie tot optimalisatie, ingelogd op desktop en mobiel, op geïsoleerde staging. Volledig Stripe-testproces inclusief downgrade, mislukte betalingen, webhook-herhaling en -dubbels, heractivering, facturen en herstel.

## Fase 7 — Kwaliteit, veiligheid en vrijgave
WCAG 2.2 AA, toetsenbord, schermlezer, contrast, mobiele prestaties, foutafhandeling, privacy, export en verwijdering, auditlogs, AI-beveiliging, multi-tenancy, SSRF/DNS-rebinding, integratiebeveiliging, logging en monitoring, back-ups, e-mailaflevering, operationele betrouwbaarheid. Volledige securityscan met documentatie, advies externe pentest, eindrapport met bewijs per checklistregel. Publiceren pas na jouw akkoord.

## Technische details
- Tests: Playwright E2E (staging-accounts per scenario), `tests/sql/rls_isolation.sql`, `bunx vitest run`, format- en typecontroles, vertaaltests NL/FR/EN, `src/test/navigation.test.ts`, axe-controles.
- Behouden afspraken: AI via `meteredGenerate`, centrale Nova-personamodule, `CLAIM_RULE`.
- Fase 0 levert zijn kaarten als documenten onder `docs/phase-0/` met screenshots, gekoppeld aan regels in `roadmap.md`.
