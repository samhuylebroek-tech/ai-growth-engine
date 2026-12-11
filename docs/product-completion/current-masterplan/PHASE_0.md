# Upnova — technische nulmeting, 10 december 2026

## Opdracht en bewijsgrenzen

Het nieuwe geüploade masterplan is de opdracht; de fasen 0–18 daarin vervangen de oudere nummering voor vervolgwerk. Bestaande code en eerdere rapporten blijven behouden. Dit is een nulmeting met eerste uitvoerbare fase-1-werkzaamheden, geen volledige productoplevering.

Startcode: `435b114bd1474b84ea488d1ec2079fa0b61eae6d`. Lokale werkbranch bij start: `edit/ast-SC4NR74Z`; bij de laatste controle door het platform op de bestaande productbranch; productbranch op GitHub: `product/operating-system-experience-blueprint`. PR #1: open naar main, niet gemerged, head exact `435b114`. Vijf CI-jobs op die exacte startcommit: Secret scan, ESLint, Unit tests, Dependency audit en Production build allemaal success. De lokale werkbranch heeft geen eigen GitHub-branch/PR; dat is niet hetzelfde als ontbrekende synchronisatie van de productbranch. Bewijs: `evidence/github-start-pr.json` en `evidence/github-start-ci.json`.

## Technische basis

- React/TanStack Start; browser, serverfuncties en externe routes in dezelfde bestaande applicatie.
- Productiebuild in deze ronde geslaagd; aanvankelijke opdracht `build:client` bestaat niet en is vervangen door het bestaande `bun run build`.
- Lint bij start: 0 fouten, 59 waarschuwingen. Waarschuwingen zijn niet weggefilterd: vooral componentexports/fast refresh en twee hook-dependencywaarschuwingen. Niet gelijkstellen aan runtimefouten, maar ook niet als opgelost melden.
- Eerste volledige testrun verloor na 180 seconden de eindrapportage: geen finale exitcode/statistiek, dus niet als geslaagd beschouwd. De aansluitende basisrun: 196 bestanden / 1.348 tests groen. Definitieve ongewijzigde eindcode daarna: 197 bestanden / 1.352 tests groen, exit 0, inclusief vier nieuwe hersteltests; bewijs `evidence/tests-final.txt`.
- Een groene test/build bewijst geen ingelogde UX, externe verbinding of commercieel gebruik.

## Database en omgevingen — actuele alleen-lezen inventaris

| Kenmerk | Beschermde Lovable Cloud | Geïsoleerde staging |
|---|---:|---:|
| Publieke tabellen | 114 | 120 |
| Tabellen met RLS ingeschakeld | 114 | 120 |
| RLS-policies | 211 | 216 |
| Indexen | 306 | 321 |
| Niet-interne triggers | 117 | 120 |
| Migratieboekregels | 97 | 57 |
| Publieke functies | 270 | Niet opnieuw geteld |
| Foreign keys | 306 | Niet opnieuw geteld |
| Gemarkeerde QA-accounts | Niet uitgelezen | 8 |
| Bevestigde gemarkeerde QA-accounts | Niet uitgelezen | 8 |
| Opslagcontainers / publiek | Niet opnieuw geteld | 2 / 0 |

Cloud schema/policyqueries gebeurden via de alleen-lezen tooling; staging via `scripts/staging/read-inventory.ts`, de bestaande doel-/markercontrole en een read-only transactie. Alleen aantallen: geen namen, e-mails, wachtwoorden of tokens. `information_schema.triggers` gaf aanvankelijk 0 onder beperkte leesrechten; de cataloguscontrole geeft 117, daarom is alleen die laatste telling gebruikt. Alle tabellen hebben RLS, maar dat bewijst niet dat iedere policy correct is. `crm_contacts` leest/schrijft via werkruimterollen; `profiles` via eigen profiel/gedeelde organisatie. De limietentabel heeft nog een letterlijk-true leespolicy voor aangemelden.

Geen schema-, rij-, bucket-, account- of configuratiewijziging uitgevoerd. De aanwezigheid van acht bevestigde accounts bewijst geen bruikbaar wachtwoord of normale aanmelding. Geen herstelmail verstuurd. Staging is bereikbaar voor gecontroleerde databaselezing; ingelogde browsertoegang en extern bereikbare staging zijn hiermee niet bewezen.

## Productinventaris

Volledige routebestandlijst: `evidence/route-files.txt`. Dat is code-inventaris, geen bewijs dat alle routes renderen of alle handelingen werken.

| Onderdeel | Feitelijke status | Bronbewijs | Volgende acceptatie |
|---|---|---|---|
| Publieke website, prijzen, sectoren en juridische pagina's | Code aanwezig; desktop/mobiel browsergetest in deze ronde | Routes index/pricing/sectors/privacy/cookies/terms; 12 browserchecks | NL/FR/EN, inhoud, toetsenbord, screenreader en commercieel gebruik volledig toetsen |
| Registratie, login, e-mailbevestiging | Geïmplementeerd in code; echte mail/aanmelding niet bewezen | `src/routes/auth.tsx` | Normale registratie en bevestiging met veilige testopvang |
| Wachtwoordherstel | Code aanwezig; ongeldige-linkroute echt browsergetest; providerfouten intern nagebootst | `reset-password.tsx`, nieuwe regressietests | Werkelijke link, verlopen/eenmalig gebruik en sessie testen met QA |
| Sessie en rechten | Guards en scoped serverchecks aanwezig; drie aangemeld-grenzen per viewport getest | `_authenticated/route.tsx`, auth middleware | Geldige/verlopen sessies, wisselen gebruiker/organisatie, ingetrokken rechten |
| MFA en accountprofiel | Code en eerdere interne tests aanwezig | `components/security/account-security.tsx`, profiles-policies | Echte factor, sessies, profielwijziging; geen tijdelijke beheerder |
| Privacy/export/accountverwijdering | Export/verzoeken aanwezig; daadwerkelijke accountsluiting/verwijdering niet bewezen | PrivacyPanel, privacy.functions, voorstel 0102; privacy_deletion_requests/privacy_request_events ontbreken momenteel op beschermd Cloud (query bevestigd) | Besluit over bewaar-/verwijderprocedure en afzonderlijke veilige uitvoering |
| Onboarding en bedrijfskennis | Geïmplementeerde modules aanwezig; geen nieuwe ingelogde E2E | app.onboarding, guided, business profile/facts | Hervatten, bevestigen en volledige sectorflow |
| Website/markt/concurrenten | Modules en veiligheidsregels aanwezig; echte keten niet opnieuw getest | fetch-public, outbound, website-scope, competitor modules | Domein-/netwerkfouten en bronkwaliteit in volledige klantflow |
| Nova en specialisten | Centrale pagina, context, metering, herstel en registries aanwezig | growth-officer, ai.functions, security context | Nieuwe interactieve antwoorden met echte toegestane QA; geen mock als AI-kwaliteit |
| Strategie en 90/180-dagenplan | Strategie-/planmodules aanwezig | growth components, growth plan functions | Van bevestigde feiten naar exact goedgekeurd plan en werk |
| Projecten/taken/campagnes | Uitvoering, budget, herplanning, receipts aanwezig | ExecutionWorkspace, execution components | Gelijktijdigheid, blokkades, menselijk resultaat en cyclusherstel |
| Content Studio/kalender | Bibliotheek, filters, kopieën, versiebeoordeling en kalender aanwezig; eerdere interne tests | content components/lib | Ingeloogde editor, conflicten, uploads, exacte versie; planning is geen publicatie |
| CRM/leads/sales | Pipeline, historiek, opvolgtaken en leadform aanwezig; eerdere interne tests | CRM/leads components | Publieke intake → contact → toestemming → verkoop/opvolging, inclusief gelijktijdigheid |
| Automatiseringen | Begrensde cyclus-/actiearchitectuur en gesimuleerde workflows aanwezig | execution, external-actions, integration catalog | Geen bewijs van onbeheerde verwerking of echte externe uitvoering |
| Resultaten/rapportering | Brongeclassificeerde berekeningen en rapportpagina's aanwezig | bi, econ, org, reports | Werkelijke data, ontbrekende bronnen, valuta, refunds, export en browseracceptatie |
| Team/meldingen/facturatie | Pagina's, rechten, uitnodigingen en testbilling aanwezig | org-context, invitations, notifications, billing | Echte uitnodiging, rolwissel en Stripe-testklantreis; geen live billing |
| UX/toegankelijkheid/performance | Gedeeld Upnova-design aanwezig; beperkte actuele publieke browsercheck | public components/styles; build | Volledige ingelogde matrix, WCAG 2.2 AA, echte apparaten, zoom, screenreader, performance/load |

## Integraties — code is geen verbinding

| Dienst | Huidige codepositie | Externe acceptatie |
|---|---|---|
| Google Search Console | Echte read-only provider | Eerder eigenaar-geautoriseerde foodloapp.com accountlezing; geen nieuwe provideroproep of volledige in-app E2E deze ronde |
| Google Analytics 4 | Echte read-only provider | Nieuwe in-app verbinding/import niet bewezen |
| HubSpot | Echte read-only provider | Geautoriseerd testportaal + volledige import/isolatie nodig |
| Stripe als klantdatabron | Echte read-only provider | Niet hetzelfde als eigen SaaS-abonnement; klantdata-import niet bewezen |
| Google Ads, Meta, LinkedIn | Gesimuleerde catalogusacties | Echte adapters/rechten, testaccounts, goedkeuringen, fout-/hersteltests nog nodig; geen advertentie-uitgaven |
| Salesforce, Mailchimp, marketingautomation, WordPress | Gesimuleerde catalogusacties | Echte providers en sandboxacceptatie nog nodig |
| Overige e-mailmarketing, Zapier, Make, n8n | Masterplanvereisten; geen volledige koppeling bewezen | Per dienst adaptercontract, ondertekening, permissions, idempotentie en testendpoint |

## Actieve beveiligingsbevindingen

Bestaande scanresultaten opnieuw gelezen, geen nieuwe diepe scan in deze ronde:

1. Kritiek: openbare leadform kan CRM-telefoon van bestaand contact veranderen; 0099 is afzonderlijk voorstel, beschermd Cloud nog niet gewijzigd.
2. Kritiek: aangemelden kunnen alle rate_limit_policies lezen; 0100 is afzonderlijk least-privilegevoorstel. Huidige policy bevestigd via query; geen tenantlek hiermee aangetoond.
3. Waarschuwing: teamaangeleverde concurrentieclaims kunnen als bevestigd worden opgeslagen; code-mitigatie bestaat, databasebesluit 0103 blijft nodig.

Geen bevinding gesloten of genegeerd. Supply-chainlijst uit bestaande scan bevat geen bevindingen; aanvullende actuele dependency-scan: geen bekende kwetsbaarheden in 63 productieafhankelijkheden volgens bun.lock; dev-afhankelijkheden vallen buiten die check. Overige risico's: DNS-resolutie/fetch-race bij websites, kiesbare AI-reviewer, nog niet end-to-end bewezen fototoegang/intrekking, gelijktijdige versies/CRM, herstel/backups, monitoring en daadwerkelijke verwijdering. Zie eerdere dossiers; geen certificering of veilige-productclaim.

## Voorstellen 0099–0103 en externe infrastructuur

Het afzonderlijke beslissingsdossier is `DATABASE_DECISIONS.md`. Alle vijf SQL-voorstellen en afzonderlijke rollbacks staan nog in `docs/proposals/` en `docs/proposals/rollback/`. Oudere rapporten melden afzonderlijke toepassing op staging onder een eerder mandaat. De NIEUWE opdracht verbiedt uitvoering zonder aparte toestemming: deze ronde niets toegepast, ook niet opnieuw op staging. Alleen aanwezigheid van het stagingvoorstellogboek vastgesteld; de inhoud of vijf actuele implementaties niet opnieuw functioneel getest.

Mail-/domeinvoorbereiding staat in `MAIL_AND_DOMAIN.md`. Standaard authenticatiemails zijn hiermee niet als uitgeschakeld bewezen en zijn niet getest. Upnova-mail: actuele toolstatus `not_started`; upnova.be niet als maildomein ingesteld in de workspace. info/noreply/support@upnova.be zijn gewenste adressen, geen bewezen mailboxen. Geen setupdialoog, DNS-recordwaarden, SMTP, provider, callbacks of secrets gewijzigd. Exacte A/TXT/NS-waarden mogen pas uit de domeinconfiguratie komen; geen waarden verzonnen. Resend/Postmark kunnen pas na een afzonderlijke providerkeuze/toestemming worden aangesloten; normale Cloud-auth en appnotificaties zijn aparte mailstromen, veilige stagingopvang is apart vereist.

## Eerste uitvoerbare fase-1-verbetering

De knop 'Nieuwe link aanvragen' op een ongeldig hersteladres opende alleen aanmelden. Hij opent nu `/auth?mode=forgot` rechtstreeks. Vastlopende/afgewezen password-update krijgt zichtbaar hersteladvies, behoudt invoer en ontsluit een nieuwe-linkactie; busy wordt ook na een exception teruggezet. Geen automatische replay. Vier nieuwe interne tests met nagebootste sessie/provider plus twee bestaande timeouttests geslaagd; geen echte sessie gemaakt. Twee echte browserchecks bewijzen alleen deze ongeldige-linknavigatie. Zes browserchecks bewijzen uitsluitend de aanmeldgrens.

## Open en benodigd voor fase-1-acceptatie

Veilige mailopvang en normaal beheerde QA-toegang; echte bevestiging/herstel/sessie/MFA; werkelijke accountsluiting; geautoriseerde testaccounts; extern bereikbare geïsoleerde staging. Externe wijzigingen, 0099–0103, beschermd Cloud, echte mails/betalingen/campagnes, merge en publicatie blijven verboden. Vijf sector-E2E's, interactieve Nova, alle nieuwe echte integraties en commercieel gebruik blijven niet bewezen. Fase 2 niet gestart.

## Definitieve verificatie van deze ronde

- 197 testbestanden / 1.352 tests geslaagd op de ongewijzigde functionele eindcode; exit 0.
- Gerichte nieuwe hersteltests + bestaande timeouttests: 6/6 geslaagd.
- Lint definitieve code: 0 fouten / 59 bestaande waarschuwingen; opmaakcontrole geslaagd.
- Laatste platformbouwmelding 10 december 07:04:55 UTC: build OK. Geen bronwijziging daarna.
- 20 echte browserchecks: 12 publieke paginacontroles, 2 ongeldige herstel-linknavigaties, 6 uitsluitend aanmeldgrenzen. Geen auth-POST uitgevoerd; nul ingelogde E2E's, nul providercalls en nul mails.
- Staginginventaris: alleen-lezen, acht gemarkeerde/bevestigde accounts, geen identiteiten/tokens gelogd.
- Actuele productiedependency-scan: 63 afhankelijkheden zonder bekende kwetsbaarheden; geen algehele securityvrijgave.
- Vijf CI-jobs op startcommit 435b114 groen. CI voor de nieuwe commit moet afzonderlijk bevestigd worden; niet overnemen van de startcommit.

Geen functionele broncode verandert na deze testreeks. Fase 1 blijft gedeeltelijk/geblokkeerd, fase 2 niet gestart. De bestaande veiligheidsbevindingen en alle migratie-/externe grenzen blijven actief.
