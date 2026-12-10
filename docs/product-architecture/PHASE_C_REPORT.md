# Fase C — onboardingwizard (10 december 2026)

Referentie: `UPNOVA_ARCHITECTURE.md`. Alleen fase C; geen nieuwe architectuuranalyse, migratie, configuratie- of integratiewijziging.

## Daadwerkelijk gebouwd

- Eén onboardingpad op de bestaande `/app/onboarding`: website en expliciete bedrijfsbevestiging → documenten → zes bestaande vraaggroepen → samenvatting → bestaande bedrijfskennis/-analyse op `/app/profile`.
- Aanbod en doelgroep blijven in de bestaande bedrijfsbevestiging; klantvragen en doelstellingen blijven hun bestaande bevestigingspad gebruiken. De regiovraag is direct zichtbaar binnen Grenzen, niet alleen achter extra vragen.
- Documenten gebruiken precies hetzelfde `DocumentsWorkspace` als `/app/documents`: geen tweede upload-, extractie-, download- of opslagimplementatie. Bestaande rechten, uploadlimieten en expliciete extractie blijven behouden.
- Versiegebonden concepten per organisatie, werkruimte en stap in de bestaande `workspace_extensions`-opslag. Geen browseropslag voor klantinput. Automatisch bewaren na 400 ms; status, foutmelding, handmatige herpoging en waarschuwing bij verlaten met niet-bewaarde invoer.
- Vergelijk-en-schrijf op de bestaande `updated_at`: een achterhaald tabblad overschrijft geen nieuw concept. Initiële leesfouten blokkeren conceptschrijven. Nieuwe bevestigde informatie krijgt voorrang op oudere concepten.
- Websiteanalyse en bevestiging wachten op conceptbewaring waar die beschikbaar is. De eerste doelstelling houdt haar bestaande idempotente identiteit; waar conceptbewaring is toegestaan, wordt de identiteit vóór invoegen bewaard. Na bedrijfsbevestiging volgt het concept de nieuwe profielrevisie.
- Bestaande `/app/onboarding?section=plan&goal=…` blijft geldig. Er start geen automatische AI-analyse of strategie door de nieuwe stapovergangen.
- Alle nieuwe toelichtingen zijn Nederlands, Engels en Frans.

## Belangrijke bestaande rechtenbeperking

Alleen-lezen controle van de actuele policies bevestigt dat `workspace_extensions` voor schrijven een permissieve organisatie-adminpolicy heeft. De aanvullende werkruimtepolicies zijn restrictief en verlenen op zichzelf geen schrijfrecht. De bestaande rechten staan conceptbewaring toe voor organisatie-eigenaars/beheerders met passende werkruimtetoegang (nog niet via een echte ingelogde opslagtest bewezen); een bewerker kan dat momenteel niet.

Daarom toont de wizard bewerkers expliciet dat onbevestigde concepten niet blijven bewaard na herladen. Hun bestaande expliciete bedrijfs-/antwoordbevestiging blijft beschikbaar; er zijn geen rechten verruimd en geen beveiligingsregels omzeild. Volledige conceptbewaring voor bewerkers is **geblokkeerd door een afzonderlijk te beoordelen en expliciet goed te keuren rechtenwijziging**. Dit is geen ontbrekende QA-test maar een bevestigde functionele beperking.

Concepten zijn nooit bevestigde `business_facts`. `confirm_business_profile` en `save_business_answers` blijven de bestaande autoritatieve bevestigingspaden; de wizard schrijft geen alternatief feitenbestand.

## Gewijzigde bestanden

- `src/routes/_authenticated/app.onboarding.tsx`: samenhangende wizard, documentstap, conceptintegratie en analyseovergang.
- `src/routes/_authenticated/app.documents.tsx` en `src/components/documents/workspace.tsx`: bestaande documentworkflow gedeeld, oorspronkelijke route behouden.
- `src/components/onboarding/guided.tsx`: conceptbewaring voor antwoorden, regiovraag zichtbaar, documentstap in overzicht.
- `src/components/onboarding/use-workspace-draft.ts` en `draft-status.tsx`: opslagstatus, rechtenbeperking, herpogingen en verlaten-waarschuwing.
- `src/lib/onboarding/draft.ts` en `AGENTS.md`: versionering, omvanggrens, serialisatie en vergelijk-en-schrijf; beslissingen vastgelegd.
- `src/lib/i18n/areas/ux.ts`: nieuwe NL/EN/FR-teksten.
- Drie nieuwe tests: `onboarding-draft.test.ts`, `onboarding-draft-screen.test.tsx`, `onboarding-flow.test.tsx`.
- Root `AGENTS.md`, `roadmap.md`, dit rapport en browserbewijs.

## Hergebruik en behouden routes

Hergebruikt: website discovery, expliciete profiel-/feitbevestiging, vraagmanifest en antwoordcodering, samenvatting, bestaande documentworkflow, doel-idempotentie, groeipad en planning. Geen nieuwe databron of externe integratie.

Alle bestaande routes blijven bestaan. Specifiek behouden: `/app/onboarding`, `section=basics`, alle zes vraagsecties, `section=summary`, `section=plan`, `goal`, `/app/documents` en `/app/profile`. `section=documents` is alleen een nieuwe stap op de bestaande onboardingroute.

## Verificatie en bewijsgrenzen

- Nieuwe opslagregels: 9 interne adaptertests (herladen, verschillende werkruimtes, nieuw bevestigde informatie, concurrerende tabbladen, snelle wijzigingen, leesfout, omvanggrens, concept ≠ feit).
- Nieuwe formulierregels: 7 interne tests met nagebootste Lovable Cloud-opslag (autosave/remount, scopes, fout en herpoging, initiële leesfout, bewerkerbeperking, read-only gebruiker).
- Wizardcompositie: 5 interne tests met nagebootste deelstromen (documentstap, klantenovergang, analyseovergang, bestaande planning en zes secties, leesfout).
- Gerichte reeks inclusief bestaande navigatie-, antwoord-, suggestie- en doeltests: **57/57 geslaagd**; navigatie **8/8 geslaagd**.
- Deze 21 nieuwe tests zijn **geen echte ingelogde Cloud- of gebruikersreis**.
- Echte browser: zes onboardingadressen op 1280×1800 en 390×844, 12 aanmeldgrenscontroles geslaagd; geen horizontale overloop op de getoonde aanmeldpagina. Geen account aangemaakt, geen auth-POST of upload.
- Twee browserruns meldden incidentele React-herstelmeldingen en een 404; oorzaak van de React-meldingen niet bevestigd. Twee andere runs, inclusief de laatste met foutketendiagnostiek, hadden geen pageerrors; de nog zichtbare console-404 is concreet `/cdn-cgi/trace` op localhost, uit de bestaande consentregiocontrole. Niet als foutloze console of als getest wizardontwerp gepresenteerd.
- Browserbewijs en reproduceerbaar script: `evidence/phase-c/browser-boundaries.txt` en `.py`. Geen ingelogde test.
- Volledige definitieve regressiereeks: **200 testbestanden / 1.375 tests geslaagd**, exit 0. Een eerdere volledige run op tussencode (199/1.367) is geen eindbewijs; de afgebroken tussentijdse run is niet als geslaagd geteld.
- Production build: **geslaagd, exit 0**. Implementatiecommit: **15f95ea55cfea93278d6bf6f5c6a1beb20a43fd9**. Exacte GitHub/CI-controle uitgevoerd; zie hieronder.
- Volledige logs staan onder `evidence/phase-c/`: `tests.txt`, `lint.txt`, `build.txt`.
- Lint: 0 fouten, 59 waarschuwingen (bestaande waarschuwingen; geen nieuwe fout).
- Laatste platformtypecontrole: build OK; opnieuw gelezen vóór oplevering.

## Geblokkeerde praktijkacceptatie

- Echte ingelogde desktop- en mobiele wizard, toetsenbord-/schermlezeracceptatie.
- Bewaren en herladen tegen echte Lovable Cloud-opslag als eigenaar/beheerder; daadwerkelijke RLS-weigering met een bewerker en kruiswerkruimtetoegang.
- Echte websiteanalyse, documentupload/extractie en betrouwbare overgang naar analyse als aangemelde gebruiker.
- Herstart/herladen tijdens een echte onderbroken profiel-/doelbevestiging.

Deze controles wachten op veilige QA-toegang en, waar nodig, geautoriseerde testbestanden/website. Er zijn geen QA-accounts rechtstreeks gewijzigd of herstelmails verstuurd.

## Status van fase C

De samenhangende wizard is geïmplementeerd en intern getest. Volledige fase-C-acceptatie is nog niet bewezen: echte QA-doorloop ontbreekt en conceptbewaring voor bewerkers is daadwerkelijk beperkt door bestaande rechten. Geen simulatie wordt als werkende integratie of ingelogde test gepresenteerd.

## Commit en GitHub-controle

- Implementatie en alle test-/buildbewijzen: `15f95ea55cfea93278d6bf6f5c6a1beb20a43fd9`.
- Read-only controle direct na commit: GitHub stond nog op `61da5b626779e16a23d1eae4f027c7cb92a43e44`; nieuwe commit nog niet gesynchroniseerd, geen CI-run op 15f95ea.
- PR #1 is open naar main en niet gemerged. De vijf controles op de eerdere fase-B-commit 61da5b6 zijn groen: Secret scan, Production build, ESLint, Dependency audit, Unit tests. Dat bewijst geen CI op fase C.
- De platform­synchronisatie volgt na afsluiten van deze ronde; niet handmatig gepusht. Alle vijf nieuwe CI-resultaten blijven **niet bevestigd** totdat GitHub de nieuwe commit heeft verwerkt.
- Een aansluitende documentatiecommit legt deze controle vast; de definitieve lokale commit wordt in de chat vermeld.

## Grenzen

Geen databasegegevens of schema gewijzigd tijdens uitvoering; alleen-lezen schema/policy/triggeronderzoek. Geen migratie, rechtenwijziging, providerconfiguratie, DNS/mailboxwijziging, externe actie, echte betaling/mail, merge of publicatie. Fase D niet gestart.
