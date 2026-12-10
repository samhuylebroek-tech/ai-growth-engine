# Upnova — samenhangende product- en UX-architectuur

Uitgangspunt: branch `edit/ast-BC3X3QW2`, HEAD `0c37619`, werkmap schoon. Dat is dezelfde commit als de vorige inventaris; er zijn geen verschillen. Dit plan is een ontwerp. De uitvoering gebeurt per fase en alleen na goedkeuring.

## Op te leveren
Eén document, `docs/product-architecture/UPNOVA_ARCHITECTURE.md`, plus een kopie in Bestanden. Het bevat de zes gevraagde onderdelen. Er verandert niets aan de code, de database, de configuratie of de integraties.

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

## 4. Mapping van de 38 onderdelen
Het document bevat een volledige tabel met behouden, aanpassen, samenvoegen of nieuw per onderdeel, met de afhankelijkheden en risico's. Samengevat:
- **Behouden:** 1, 2, 4, 7, 12, 13, 21, 24, 28, 34, 36.
- **Aanpassen:** 3, 5, 6, 11 (eerst 0103), 14, 15, 23, 25 (eerst 0099), 30, 32, 33.
- **Samenvoegen:** 16 → 13, 17+19+20+22 → Uitvoering, 31+33 → Resultaten, 26 → 25, 29 → 23, 35 → Vandaag.
- **Nieuw of grotendeels nieuw:** 8 Doelgroep, 9 Regio, 10 Markt (alleen met bronnen), 18 advertentieformaten, 27 automatiseringen met goedkeuring, 37 verwijderprocedure (0102), 38 helpcentrum.

## 5. Afhankelijkheden, risico's en blockers
- **Blockers:** mailaflevering voor `upnova.be` (registratie, herstelmails, uitnodigingen), bruikbare QA-accounts, een extern bereikbare staging-omgeving, testaccounts voor GA4, HubSpot, WordPress, Meta en Ads, en een besluit over 0099–0103.
- **Technische risico's:**
  - Het herschikken van de navigatie mag geen bestaande URL's breken.
  - Het samenvoegen van budgetbegrippen raakt de rapportering, ook de regel dat terugbetalingen in de maand van verkoop tellen.
  - De campagne-ID's in `campaign-work` mogen niet veranderen.
  - Workspace-scope en RLS moeten in elk samengevoegd scherm behouden blijven.
- **Gotchas uit het projectgeheugen** (campagne-ID's, retentie, omzetlezer, consent-wrapper): die worden per fase benoemd.

## 6. Implementatievolgorde met acceptatiecriteria
- **A. Fundament** (geblokkeerd tot er toegang is): mail, QA-toegang en 0099/0100/0103. *Acceptatie:* een echte registratie lukt in de browser.
- **B. Navigatie naar vijf bestemmingen plus het Nova-paneel**, zonder functionele wijzigingen. *Acceptatie:* alle oude URL's werken en de navigatietest slaagt.
- **C. Onboardingwizard met behoud van het concept.** *Acceptatie:* na herladen gaat niets verloren en de feiten staan in één opslag.
- **D. Groeiplan met 90/180 dagen, budget in drie begrippen en een motivering per kanaal.** *Acceptatie:* elk kanaal heeft een motivering en een onzekerheid, en er staan geen verzonnen cijfers.
- **E. Uitvoering:** een campagne als bovenliggend werk, plus goedkeuring met terugsturen en een voor/na-overzicht. *Acceptatie:* de volledige cyclus werkt op staging met een QA-account.
- **F. Resultaten samengevoegd en Nova-lessen.** *Acceptatie:* zonder echte koppeling staat er "Niet geconfigureerd".
- **G. Doelgroep, regio en markt met bronlabels.**
- **H. Mobiel, NL/FR/EN en een WCAG 2.2 AA-audit per bestemming.**

Elke fase: gerichte tests, de volledige testreeks, lint en build, browsercontroles op desktop en mobiel, een commit en CI. Er volgt geen merge en geen publicatie zonder toestemming.

## Technische details
- Bronnen: de inventaris van 38 onderdelen (`/mnt/documents/Upnova-productinventaris-en-UX-gap-analyse.md`), de navigatiedefinitie, `src/lib/registry/`, `src/lib/next-step.ts`, `src/lib/onboarding/questions.ts`, `budget-*`, `campaign-work` en de goedkeuringsmigratie 0016.
- Bij het opstellen van het document worden de bestanden per onderdeel opnieuw read-only gecontroleerd, zodat elke mapping naar echte code verwijst.
