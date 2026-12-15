# Upnova — referentiearchitectuur (goedgekeurd 10 dec 2026)

Uitgangspunt: branch `edit/ast-BC3X3QW2`, HEAD `0c37619`, werkmap schoon. Dat is dezelfde commit als de vorige inventaris; er zijn geen verschillen. Dit document is de goedgekeurde referentiearchitectuur voor de volgende fasen. 0099, 0100 en 0103 zijn drie afzonderlijke besluiten; geen uitvoering zonder afzonderlijke toestemming.

## 1. Nieuwe hoofdstructuur (van 35 naar 5 bestemmingen)
```text
Vandaag      Bedrijf          Groeiplan          Uitvoering            Resultaten
(dashboard)  (wie ben ik)     (wat gaan we doen) (maken+goedkeuren)    (wat werkte)
             - Profiel&feiten - Doelen & KPI's   - Campagnes           - Overzicht KPI
             - Documenten     - Strategie        - Content & kalender  - Rapporten/export
             - Doelgroep      - 90/180-dagenplan - Goedkeuringen       - Omzet & attributie
             - Markt&regio    - Budget           - Taken               - Lessen voor Nova
             - Concurrenten   - Kansen           - CRM & leads
Nova: altijd beschikbaar paneel (niet een aparte bestemming), contextgebonden.
Instellingen (apart): team, integraties, abonnement, privacy, help.
```
De vier huidige dagelijkse groepen (`SECONDARY_GROUPS`) gaan naar deze vijf. Alle bestaande URL's blijven geldig via een redirect of alias. De navigatietest bewaakt de grenzen: maximaal 5 bestemmingen en maximaal 7 tabbladen per bestemming.

## 2. Klantreis (schema in het document)
```text
Registreren → Onboarding (website, documenten, vragen) → Bevestigde feiten
 → Analyse (doelgroep/markt/regio/concurrent; label: feit/bron/AI-afleiding)
 → Doelen+KPI → Strategie → Plan 90/180d → Budget met motivering
 → Campagne → Content → Goedkeuring (voor/na, bedrag, terugdraaien)
 → Uitvoering (alleen via echte koppeling, anders "Niet geconfigureerd")
 → Meting → Nova-analyse → Beslissing volgende cyclus → terug naar Plan
```

## 3. Ontwerp per hoofdonderdeel
- **Vandaag:** de pagina `app.overview` en de één-volgende-stap-functie blijven. Vier blokken: Status, Vraagt aandacht, Gepland en Resultaten. Zonder databron staat er "Niet geconfigureerd", nooit een voorbeeldcijfer.
- **Onboarding:** één wizard in vijf stappen (website, documenten, aanbod en doelgroep, regio, doelen) met een concept dat per werkruimte bewaard wordt. Zo gaat er niets verloren bij herladen. De bevestiging verloopt via de bestaande `save_business_answers` en `confirm_business_profile`.
- **Bedrijf:** profiel, documenten, concurrenten en het nieuwe onderdeel Doelgroep en Regio vormen één kennisoverzicht. Elke uitspraak krijgt een bronlabel volgens `CLAIM_RULE`.
- **Groeiplan:** strategie, doelen en budget worden één plan met horizonten van 90 en 180 dagen. Dat lost de huidige keuze uit 4/8/13/26 weken op. Elk kanaal krijgt een verplichte motivering, een verwacht resultaat en de onzekerheid.
- **Budget:** de zeven budgetbegrippen worden er drie: voorgesteld, goedgekeurd en besteed (alleen gemeten). Scenario's staan naast elkaar.
- **Uitvoering:** campagne als bovenliggend werkonderdeel, met daaronder content, advertenties, nieuwsbrief en sociale media in Content Studio. De kalender toont alle items van de campagne.
- **Goedkeuring:** de status "terugsturen met opmerking" komt erbij, met een voor/na-overzicht, het bedrag, het doelkanaal en een terugdraaipad. Externe acties blijven altijd goedkeuring vereisen.
- **Resultaten:** prestaties, rapporten en BI komen samen op één pagina. Lessen die Nova leert, worden alleen opgeslagen als ze op gemeten data gebaseerd zijn.

## 4. Mapping van alle 38 onderdelen

| # | Onderdeel | Huidige status | Bestaande code | Keuze | Nieuwe plek | Fase | Afhankelijkheid / risico | Bekend probleem |
|---|---|---|---|---|---|---|---|---|
| 1 | Publieke website | Gebouwd; publiek in browser getest | `src/routes/{index,pricing,sectors,privacy,terms,cookies}.tsx`, `C/public/experience.tsx`; 20 browsercontroles | Behouden | Vandaag (publiek) | A | Plan/sector meegeven bij registratie | Planskeuze en sectorkeuze gaan verloren bij registratie |
| 2 | Registratie/authenticatie | Gebouwd, niet end-to-end getest | `src/routes/auth.tsx`, `reset-password.tsx`; `auth-request`, `password-recovery-screen`, `account-security`-tests | Behouden | Fundament | A | Mail upnova.be (B) | Bevestigings- en herstelmail komen niet aan; echte registratie nooit doorlopen |
| 3 | Onboarding | Unit-getest | `R/app.onboarding.tsx` (801 regels), `L/onboarding/`, `confirm_business_profile`, `save_business_answers` | Aanpassen | Bedrijf | C | Concept per workspace; feiten via save_business_answers | Ingelogde doorloop; concepten vóór bevestiging gaan verloren bij herladen |
| 4 | Bedrijfsprofiel en workspaces | Unit-getest | `R/app.business.tsx`, `app.organization.tsx`, migraties 0006/0011; RLS-isolatietest | Behouden | Bedrijf | B | RLS/workspace-scope | Live wisselen van workspace niet gevalideerd |
| 5 | Website-import en -analyse | Unit-getest | `analyzeWebsite`, `discoverBusiness` (`L/ai.functions.ts`), `L/website-scope.ts` | Aanpassen | Bedrijf | C | website-scope; bevestiging expliciet | Echte site → AI → bevestigde feiten nooit doorlopen |
| 6 | Documentupload en -analyse | Unit-getest | `R/app.documents.tsx`, `extractDocumentFacts`, opslag `documents` | Aanpassen | Bedrijf | C | Uploadvoortgang; rate limits | Uploadwachtrij en voortgang; end-to-end ongetest |
| 7 | Bedrijfskennis en AI-context | Unit-getest | `L/facts-read`, `business-understanding`, `fact-conflicts`, `evidence` | Behouden | Bedrijf | C | Verified facts only | Echte promptopbouw niet live gevalideerd |
| 8 | Doelgroepanalyse | **Gedeeltelijk** | Alleen als input (onboardingvragen, `writing_profiles.audience`) en in de prompt van de onderzoeksspecialist | Nieuw | Bedrijf › Doelgroep | D | Bevestigde feiten + CLAIM_RULE | Geen eigen scherm, geen segmentatie |
| 9 | Regionale/geografische analyse | **Niet gebouwd** | Alleen het veld "geografische grenzen" in onboarding | Nieuw | Bedrijf › Markt & regio | D | Geen regiodata-bron: alleen feiten/AI-afleiding | Geen regioanalyse, -vergelijking of -data |
| 10 | Marktanalyse | **Gedeeltelijk** | Onderzoeksspecialist (`L/specialists.ts`, `runSpecialist`) | Nieuw (op specialist) | Bedrijf › Markt & regio | D | Geen live marktdata zonder bron (B) | Werkt alleen met aangeleverd bewijs, zonder live webonderzoek of marktdata |
| 11 | Concurrentieanalyse | Unit-getest, beveiligingsbevinding open | `R/app.competitors.tsx`, `checkCompetitor`, migratie 0043 | Aanpassen | Bedrijf › Concurrenten | D | Besluit 0103 (B voor 'geverifieerd') | Feiten kunnen onterecht "geverifieerd" heten (0103 niet uitgevoerd) |
| 12 | Doelen en KPI's | Unit-getest | `R/app.goals.tsx`, `kpi-progress`, `kpi-definitions` | Behouden | Groeiplan | E | Echte meting (G) | Echte meetgegevens ontbreken (geen koppelingen) |
| 13 | Strategie | Unit-getest | `C/growth/strategy-panel.tsx`, `planGrowthStrategy` | Behouden | Groeiplan | E | Analyse uit D | Echte AI-run in een ingelogde sessie nooit doorlopen |
| 14 | 90-/180-dagenplannen | Unit-getest | `horizonDays 90/180`, `growth_plan_versions` | Aanpassen | Groeiplan | E | UI naar 90/180 dagen | Interface toont 4/8/13/26 weken, inconsistent met 90/180 dagen |
| 15 | Budgetvoorstellen/-beheer | Unit-getest | `budget-allocation`, `budget-scenarios`, `budget_lines` | Aanpassen | Groeiplan › Budget | E | Drie begrippen; refund-maandregel | Geen echte uitgaven; zeven budgetbegrippen tegelijk |
| 16 | Kanaaladvies | Gedeeltelijk | Strategiespecialist, `L/marketing-framework.ts` | Samenvoegen → 13 | Groeiplan | E | Verplichte motivering + onzekerheid | Motivering per kanaal niet als vast onderdeel bewezen; geen meting |
| 17 | Campagneplanning | Unit-getest | `R/app.campaigns.tsx`, `campaign-proposal`, `campaign-work` | Samenvoegen | Uitvoering › Campagnes | F | Stabiele campagne-ID's (campaign-work) | Volledige cyclus voorstel → campagne → uitvoering ongetest |
| 18 | Advertentiecreatie | **Gedeeltelijk** | Alleen advertentieteksten (`L/content-draft.ts`, kanaal `ad`) | Nieuw | Uitvoering | F | Plaatsing alleen met testaccount (B) | Geen beelden of formaten per platform; plaatsing alleen gesimuleerd |
| 19 | Socialmediacontent | Gedeeltelijk | Concepten en previews (`draft-panel`, `preview-gallery`) | Samenvoegen | Uitvoering › Content | F | Publicatie vereist koppeling (B) | Geen publicatie |
| 20 | Nieuwsbrieven/e-mailmarketing | **Gedeeltelijk** | Alleen concepttekst | Samenvoegen | Uitvoering › Content | F | Mailprovider-keuze (B) | Geen lijsten, geen verzending, de e-mailagent staat op "planned" |
| 21 | Content Studio | Unit-getest | `C/content/studio.tsx`, migratie 0037 | Behouden | Uitvoering › Content | F | Versiegoedkeuring | Ingelogde validatie |
| 22 | Contentkalender | Gedeeltelijk | `C/content/calendar.tsx` | Samenvoegen | Uitvoering › Content | F | Alle campagne-items tonen | Alleen planning; er wordt niets ingepland of gepubliceerd |
| 23 | Goedkeuringsworkflow | Unit-getest | `R/app.approvals.tsx`, migratie 0016 | Aanpassen | Uitvoering › Goedkeuringen | F | Terugsturen, voor/na, bedrag, terugdraaipad | Geen voor/na- of uitgavenoverzicht; goedkeuren leidt niet tot een echte externe actie |
| 24 | Taken/projecten | Unit-getest | `ExecutionWorkspace`, migratie 0017 | Behouden | Uitvoering › Taken | F | Composite FK's/workspace | Ingelogde validatie |
| 25 | CRM/leads | Unit-getest, kritieke bevinding open | `R/app.leads.tsx`, `app.pipeline.tsx`, `submitPublicLead` | Aanpassen | Uitvoering › CRM | F | Besluit 0099 (B) | Telefoonnummerlek (0099 niet uitgevoerd) |
| 26 | Sales/klantenbeheer | Gedeeltelijk | `C/crm/*`, `prepareCustomerWork` | Samenvoegen → 25 | Uitvoering › CRM | F | Geen verzending zonder koppeling | Alleen interne voorbereidingstaken, geen contact of verzending |
| 27 | Automatiseringen | Gedeeltelijk | `L/scheduler.ts`, `orchestration.ts`, `executeTaskRun` | Nieuw (op scheduler) | Uitvoering | F | Admin-start; goedkeuring verplicht | Alleen door een beheerder gestart; externe acties gesimuleerd |
| 28 | Nova | Unit-getest | `C/app/nova.tsx`, `askGrowthOfficer`, gespreksgeschiedenis | Behouden | Nova-paneel | B | Interactieve test (B) | Nooit interactief getest met een echte gebruiker |
| 29 | Nova-acties (agentisch) | Gedeeltelijk | `parseProposals`, `runCoordinatedAnalysis`, `executeExternalAction` | Samenvoegen → 23 | Uitvoering › Goedkeuringen | F | Alleen geregistreerde capabilities | Uitvoering alleen op gesimuleerde connecties (migratie 0067) |
| 30 | Integratiebeheer | Gedeeltelijk | `R/app.integrations.tsx`, `L/integrations/` | Aanpassen | Instellingen | G | OAuth per tenant (B) | Geen enkele in-app OAuth-koppeling bewezen |
| 31 | Analytics | Unit-getest | `R/app.performance.tsx`, `L/bi/` | Samenvoegen | Resultaten | G | Echte databron (B) | Geen echte data |
| 32 | Dashboards | Unit-getest | `R/app.overview.tsx` (968 regels), `command-center` | Aanpassen | Vandaag | B | Vier blokken; geen voorbeeldcijfers | Ingelogde validatie |
| 33 | Rapporten en exports | Unit-getest | `C/reports/business-reports.tsx`, `performance-csv` | Samenvoegen | Resultaten | G | Mobiele tabellen; download-test | Download ongetest; tabellen niet geschikt voor mobiel |
| 34 | Team en rollen | Unit-getest | `invite.$token.tsx`, `L/permissions.ts`, RLS-test | Behouden | Instellingen | A | Uitnodigingsmail (B) | Uitnodigingsmail komt niet aan |
| 35 | Meldingen | Gedeeltelijk | `R/app.notifications.tsx`, `buildNotifications` | Samenvoegen | Vandaag | B | Alleen in-app | Alleen in de app, geen e-mail of push |
| 36 | Abonnementen/Stripe | Gebouwd, sandbox getest op staging | `billing.functions.ts`, ondertekende webhook, `payment-e2e.ts` | Behouden | Instellingen | A | Live keys pas na toestemming | Checkout in de browser niet doorlopen; geen live keys |
| 37 | Privacy/GDPR | Gedeeltelijk | Pagina's NL/FR/EN, consent, `exportMyData`, voorstel 0102 | Nieuw (deels) | Instellingen › Privacy | H | Besluit 0102 | 0102 niet uitgevoerd; geen verwijderprocedure |
| 38 | Help en support | **Gedeeltelijk** | `how-it-works.tsx`, `app.test-guide.tsx`, mailto-link | Nieuw | Instellingen › Help | H | Supportmailbox (B) | Geen helpcentrum of tickets; de mailbox is niet bevestigd |

## 5. Afhankelijkheden, risico's en blockers
- **Blockers:** mailaflevering voor `upnova.be` (registratie, herstelmails, uitnodigingen), bruikbare QA-accounts, een extern bereikbare staging-omgeving, testaccounts voor GA4, HubSpot, WordPress, Meta en Ads, en een besluit over 0099–0103.
- **Technische risico's:**
  - Het herschikken van de navigatie mag geen bestaande URL's breken.
  - Het samenvoegen van budgetbegrippen raakt de rapportering, ook de regel dat terugbetalingen in de maand van verkoop tellen.
  - De campagne-ID's in `campaign-work` mogen niet veranderen.
  - Workspace-scope en RLS moeten in elk samengevoegd scherm behouden blijven.
- **Gotchas uit het projectgeheugen** (campagne-ID's, retentie, omzetlezer, consent-wrapper): die worden per fase benoemd.

## 6. Implementatievolgorde met acceptatiecriteria
Per fase: **V** = kan veilig doorgaan zonder QA-toegang, mail of externe testaccounts (code, unit-tests, publieke browsercontrole). **B** = echte blocker.

- **A. Fundament.** De blockers zijn mailaflevering voor `upnova.be`, bruikbare QA-accounts en een extern bereikbare staging-omgeving. V: de testscripts voor de klantreizen blijven klaarstaan. Daarnaast zijn er drie afzonderlijke databasebesluiten, die elk een eigen expliciete toestemming vereisen: **0099** (CRM-telefoonnummers), **0100** (leesrechten op limieten) en **0103** (geverifieerde concurrentiefeiten). Er wordt niets uitgevoerd zonder die toestemming. *Acceptatie:* een echte registratie lukt in de browser; per migratie de verificatie en terugdraaiprocedure uit `DATABASE_DECISIONS.md`.
- **B. Navigatie naar vijf bestemmingen plus het Nova-paneel.** V: volledig. B: de ingelogde controle in de browser. *Acceptatie:* alle oude URL's werken en de navigatietest slaagt.
- **C. Onboardingwizard met behoud van het concept.** V: de wizard, het bewaren van het concept en de tests. B: de echte doorloop met website en upload. *Acceptatie:* na herladen gaat niets verloren en er is één opslag voor feiten.
- **D. Analyse: doelgroep, regio en markt met bronlabels** (vóór strategie, kanaalkeuze en budget). V: de schermen en de logica op basis van bevestigde feiten en `CLAIM_RULE`. B: live marktdata zonder geautoriseerde bron; concurrentiefeiten tonen pas "geverifieerd" na besluit 0103. *Acceptatie:* elke uitspraak is gelabeld als feit, bron of AI-afleiding, en er staan geen verzonnen cijfers.
- **E. Groeiplan met 90/180 dagen, budget in drie begrippen en een motivering per kanaal**, gebouwd op de analyse uit D. V: volledig. B: de interactieve AI-run voor iemand die ingelogd is. *Acceptatie:* elk kanaal heeft een motivering, een verwacht resultaat en een onzekerheid.
- **F. Uitvoering:** een campagne als bovenliggend werk, plus goedkeuring met terugsturen, een voor/na-overzicht, het bedrag en een terugdraaipad. V: de logica en de schermen. B: de cyclus op staging met een QA-account; echte externe uitvoering vereist testaccounts. *Acceptatie:* geen externe actie zonder goedkeuring; zonder koppeling staat er "Niet geconfigureerd".
- **G. Resultaten samengevoegd en Nova-lessen.** V: samenvoegen en lege toestanden. B: echte data uit GA4, HubSpot of Search Console via een in-app koppeling. *Acceptatie:* lessen alleen uit gemeten data.
- **H. Mobiel, NL/FR/EN en WCAG 2.2 AA per bestemming.** V: publieke pagina's en audit in de code. B: ingelogde schermen en echte schermlezers. *Acceptatie:* geen horizontale overflow, toetsenbordtest geslaagd.

Elke fase: gerichte tests, de volledige testreeks, lint en build, browsercontroles op desktop en mobiel, een commit en CI. Geen merge en geen publicatie zonder toestemming.

## Bronnen
Inventaris van 38 onderdelen (commit 0c37619), `docs/product-completion/current-masterplan/DATABASE_DECISIONS.md`, de navigatiedefinitie, `src/lib/registry/`, `src/lib/next-step.ts`, `src/lib/onboarding/questions.ts`.
