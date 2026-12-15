# Upnova — productinventaris, staging, security en merk (analyse)

Analyse op lokale commit `f6cf221`. Deze werkbranch staat nog niet op GitHub. De productbranch en PR #1 stonden bij de laatste controle op `bf99bd7` met vijf groene controles. Na goedkeuring wordt niets uitgevoerd behalve wat hieronder per stap staat.

## 1. Samenvatting
De techniek is breed gebouwd en intern sterk getest (197 testbestanden, 1.352 tests, 68 staging-SQL-reeksen). Een echte gebruikerservaring is bijna nergens bewezen. Er is geen bruikbare testlogin, geen mailaflevering en geen extern bereikbare staging. Een percentage voor productvolledigheid geef ik niet, want daar is geen meetmethode voor. De meetmethode na goedkeuring: het aandeel van de klantreisstappen per sector dat in een echte browser slaagt.

Legenda: W = werkt technisch en is getest · G = gedeeltelijk · V = alleen visueel · S = gesimuleerd · N = niet gebouwd · NV = gebouwd, niet gevalideerd door een gebruiker.

## 2. Feature-inventaris
| Onderdeel | Status | Werkt / bewijs | Ontbreekt | Prio | Afhankelijk van | Testen via |
|---|---|---|---|---|---|---|
| Publieke site, merk | W | 18 routes in browser getest, merktest | DNS upnova.be, Mona-verwijzingen | Hoog | Juridische naam | Browser |
| Registratie/login/herstel | NV | Unit- en browsertests van de foutpaden | Mailaflevering, echte bevestiging | Kritiek | Mailopvang | E2E + mailbox |
| Onboarding/bedrijfsprofiel | NV | Vragenmanifest + SQL-allowlist getest | Ingelogde doorloop | Hoog | QA-login | E2E-script |
| BI/bedrijfsanalyse | NV | Pure `src/lib/bi`-tests | Echte data via koppelingen | Hoog | GA4/Stripe | E2E |
| Website-/markt-/concurrentieanalyse | G | Domeincontrole, tests | Concurrentiefeiten niet geverifieerd (0103) | Hoog | 0103 | SQL + E2E |
| Strategie/groeiplannen | NV | Herstel, conflictcontrole getest | Echte AI-run in staging | Hoog | Credits + login | E2E |
| Nova | NV | Context, labels, geen recursieve acties | Interactieve test per sector | Kritiek | QA-login | Handmatig + script |
| Taken/projecten | NV | Watermark-collecties, receipts | Browservalidatie | Mid | Login | E2E |
| Content Studio/kalender | NV | Filters, duplicatie, kalender (tests) | Drag-and-drop, echte publicatie | Mid | Login, CMS | E2E |
| Campagnes | G | Plan → conceptcampagne | Geen echte advertentieplaatsing | Mid | Ads-accounts | E2E |
| CRM/leads | G | Conflicten, historiek; telefoonlek open | 0099, publieke intake | Kritiek | 0099 | SQL + E2E |
| Automatiseringen | G | Due-cycli, alleen beheerder-gestart | Geen onbemande uitvoering (bewust) | Laag | — | Unit |
| Integraties | S/G | Search Console alleen lezen echt bewezen; Stripe sandbox | GA4, HubSpot, Ads, Meta, LinkedIn, WordPress, e-mailmarketing | Hoog | Testaccounts | Per provider |
| Analytics/rapportering | NV | Rapporten, valuta, refunds per verkoopmaand | Echte data | Mid | Koppelingen | E2E |
| Team/rollen | W/NV | RLS-isolatietest, rollentabellen | Uitnodigingsmail | Hoog | Mail | E2E |
| Stripe/facturatie | G | Testmodus, ondertekende webhook, staging-E2E | Live keys (apart besluit) | Mid | Toestemming | Stripe-test |
| Notificaties/e-mail | N/G | In-app meldingen | Transactionele mail | Kritiek | Domein + mail | Mailbox |
| Privacy/GDPR | G | Pagina's NL/FR/EN, consent; verzoeken in 0102 | 0102, uitvoerprocedure | Hoog | 0102 | SQL + E2E |
| UX/toegankelijkheid/mobiel | G | Gerichte fixes, mobiele controles op publieke pagina's | WCAG-audit van ingelogde schermen, schermlezer | Hoog | Login | Axe + handmatig |
| Security/infrastructuur | G | Zie §4 | 2 kritieke bevindingen | Kritiek | 0099/0100 | Scan |
| Meertaligheid | W | Volledigheidstest van de sleutels NL/FR/EN | Moedertaalcontrole FR | Laag | Vertaler | Review |

## 3. Online testomgeving
- Er is al een staging-database (apart project, eigen database, niet de live/preview-Cloud), maar de staging-app draait alleen in de sandbox en is niet bereikbaar voor de eigenaar.
- **Aanbevolen:** een aparte Lovable-kopie van het project met een eigen Lovable Cloud, privé gepubliceerd op `staging.upnova.be`. Het domein koppel je via Project Settings → Domains van die kopie; Lovable toont daar de exacte DNS-records, die niet uit het hoofd worden ingevuld.
- Veilige login: in de kopie nieuwe QA-accounts via normale registratie, met bevestigingsmail naar een vangmailbox (Mailtrap of Mailpit). Geen directe accountwijzigingen.
- Isolatie:
  - eigen secrets met alleen Stripe-testkeys;
  - geen marketing- of publicatie-integraties;
  - `APP_ENVIRONMENT=staging` (de bestaande controle weigert gemengde configuratie);
  - privé publicatie, zodat alleen genodigden binnen kunnen.
- Wat jij doet:
  1. akkoord geven op de kopie;
  2. DNS-records bij one.com invullen;
  3. een vangmailbox aanmaken en de SMTP-gegevens via Secrets aanleveren.
- Wat Lovable voorbereidt: de configuratie, het e-mailontwerp, de staging-variabelen en het E2E-script (`scripts/staging/e2e/commercial_journeys.py`).

## 4. Security-audit
| Ernst | Bevinding | Locatie | Vastgesteld | Oplossing | DB nodig |
|---|---|---|---|---|---|
| Kritiek | Publiek leadformulier kan telefoonnummer van een ander CRM-contact wijzigen | `submit_public_lead` | Scanner + stagingtest | 0099 | Ja |
| Kritiek | Elke aangemelde gebruiker leest `rate_limit_policies` | RLS `qual true` | Scanner + read-only query | 0100 | Ja |
| Hoog | Wachtwoordherstel/bevestiging niet end-to-end bewezen | Auth + mail | Geen aflevering | Mailopvang + E2E | Nee |
| Middel | Concurrentiefeit als "geverifieerd" in te voeren | `competitor_observations` | Scanner | 0103 + code | Ja |
| Middel | Beheerder kan uitvoeringsbestanden niet verwijderen | storage-policy | Code-review | 0101 | Ja |
| Middel | Kiesbare AI-reviewer (restrisico) | Nova-review | Gedocumenteerd | Vaste reviewer of tweede controle | Nee |
| Middel | Geen geteste back-up-/hersteloefening | Infra | Ontbreekt | Herstelproef op staging | Nee |
| Laag | Brede grants naast RLS | Diverse tabellen | Scan fase 6 | Least-privilege-ronde | Ja |

Positief vastgesteld (technisch):
- isolatie per organisatie en werkruimte via RLS, met isolatietest;
- geen service-role in app-code, behalve de ondertekende Stripe-webhook;
- rate limits in de database;
- `quoteUntrusted` tegen prompt injection; AI maakt alleen goedkeuringsverzoeken aan;
- SSRF-allowlist voor websiteanalyse;
- begrensde ZIP-/XML-parsing;
- 0 kwetsbare dependencies.

Niet bewezen: pentest, brute-force-gedrag in de praktijk, OAuth-tokenopslag per klant (nog geen echte klantkoppeling), herstel na incident. Er is geen garantie op volledige veiligheid.

De migraties worden elk apart beoordeeld in `MIGRATION_REVIEW.md` (volledige SQL, rollback en stagingtests 13/7/6/16/6 groen). Geen enkele is uitgevoerd.

## 5. Merkconsistentie
- "Growthly" en "AI Growth Engine/OS/System": niet meer zichtbaar in `src` en `public`. Wel in historische documenten onder `docs/` (8 bestanden). Advies: historische rapporten laten staan als auditgeschiedenis, actuele documenten bijwerken.
- "Mona" is nog zichtbaar als juridische aanbieder:
  - `src/lib/legal.ts` (`LEGAL_PROVIDER`);
  - `src/lib/i18n/areas/legal.ts` (privacy, voorwaarden en privacypaneel, NL/FR/EN, ongeveer 15 zinnen per taal);
  - `src/lib/i18n/areas/head.ts` (6 metabeschrijvingen).
- Gekozen: **Upnova** vervangt Mona als aanbieder (zonder rechtsvorm, adres of KBO-nummer; die worden niet verzonnen).
- Technische identifiers (`ai-growth:checkout:`, het exportformaat, de repo-naam) blijven ongewijzigd. Ze zijn onzichtbaar, en wijzigen breekt bestaande gegevens.

## 6. Vijf (zes) klantreizen
De scenario's zijn horeca, fitness, B2B-software, webshop en lokale dienstverlening, met schoonheid als zesde. Het E2E-script dekt nu horeca, fitness, schoonheid, B2B en webshop. Na goedkeuring wordt "b2b" hernoemd naar B2B-software en komt lokale dienstverlening erbij, telkens op desktop en mobiel. Het script doorloopt onboarding, bedrijf, strategie, taken, Nova, Content, CRM en rapporten. Geen enkele stap is nu uitvoerbaar, omdat de testlogin en een bereikbare staging ontbreken.

## 7. Geprioriteerde werkzaamheden na goedkeuring
1. Staging-kopie, mailopvang en QA-accounts.
2. 0099 en 0100 uitvoeren en de security opnieuw scannen.
3. Mona → Upnova in `legal.ts`, `i18n/areas/legal.ts` en `head.ts` (NL/FR/EN), merktest uitbreiden zodat 'Mona' nergens zichtbaar terugkomt.
4. E2E-script uitbreiden naar zes sectoren en draaien.
5. 0101, 0102 en 0103.
6. WCAG-audit van de ingelogde schermen.
7. GA4, HubSpot en WordPress koppelen.
8. Herstelproef van back-ups.
9. Productie-domein en managed mail.

## Technische details
Bronnen:
- `docs/product-completion/current-masterplan/` (PHASE_0, DATABASE_DECISIONS, MAIL_AND_DOMAIN, MIGRATION_REVIEW, VALIDATION_READINESS);
- de scanresultaten van 10 december;
- `rg` op de oude namen in `src`, `public` en `docs`.

Een geslaagde technische test (unit, SQL of browser op een publieke pagina) is iets anders dan een geslaagde gebruikerservaring; die laatste ontbreekt voor alle ingelogde onderdelen.

## Beslissingen van de opdrachtgever
1. Juridische naam: beslist (Upnova). Optioneel later: rechtsvorm, adres en ondernemingsnummer aanleveren.
2. Akkoord op een aparte staging-kopie op `staging.upnova.be`.
3. De keuze van de vangmailbox en het aanleveren van de SMTP-gegevens.
4. Per migratie 0099–0103 een afzonderlijk besluit.
5. De volgorde van de integraties en de bijbehorende testaccounts.
