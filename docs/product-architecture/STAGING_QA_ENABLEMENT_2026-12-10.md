# Staging-QA en lokale mailopvang — 10 december 2026

## Uitkomst

De lokale stagingapp en een afgeschermde, niet-doorsturende Mailpit-opvang zijn gestart en getest. **De gevraagde normale QA-login en echte auth-mailflow zijn niet opgeleverd:** bestaande QA-wachtwoorden en toegang tot de afzonderlijke staging-mailinstellingen ontbreken. Er is geen sessie vervaardigd, account herschreven of herstelmail naar een onbekende bestemming verstuurd.

## Daadwerkelijk uitgevoerd

- `qa-readiness.ts`: read-only transactie via de bestaande stagingtarget- en identiteitscontrole. Acht expliciet gemarkeerde QA-accounts, alle acht al bevestigd. Geen namen, adressen, wachtwoorden of tokens in het rapport.
- Organisatierollen: 5 owner-, 1 admin-, 1 member- en 1 viewer-lidmaatschappen. Werkruimterollen: 7 admin-, 1 member- en 1 viewer-lidmaatschappen. Dit zijn **lidmaatschappen, geen bewezen gebruikerssessies**. Geen editor-rol in deze inventaris. Rechten zijn niet gewijzigd of interactief bewezen.
- Publieke staging-authinstellingen: e-mailaanmelding actief, automatische bevestiging uit. Dit bewijst geen SMTP-configuratie of aflevering.
- Lokale Mailpit v1.34.1: officiële download gecontroleerd tegen de SHA-256-digest van de release; de launcher controleert ook de uitgepakte binary. Opvang op `127.0.0.1:8025`, SMTP op `127.0.0.1:1025`; opslag uitsluitend onder `/tmp/upnova-mailpit`.
- Schoon Mailpit-procesmilieu: geen overgeërfde SMTP-relay, forwarding, webhook, productiesleutels of mailcredentials. Ontvangers worden als exacte allowlist uitsluitend uit expliciet gemarkeerde stagingaccounts gelezen. Een willekeurig adres op hetzelfde domein is niet voldoende.
- Echte lokale SMTP-proef: één fictieve zelftestmail opgevangen; een niet-QA-ontvanger daadwerkelijk geweigerd. **Dit is geen bevestigings- of herstelmail van de authenticatieprovider.** Geen externe SMTP-verbinding of verzending.
- De gewone app blijft ongewijzigd gericht op haar eigen omgeving; staging draait uitsluitend via `scripts/staging/app.ts` op `127.0.0.1:8091`.
- Staging toont bovenaan een permanente QA-waarschuwing in NL/FR/EN, alleen in de stagingversie. Zeven browsercontroles: drie signed-out schermgrenzen op desktop en mobiel en één controle dat de gewone preview géén stagingwaarschuwing heeft; geen horizontale overloop of staging-pageerrors.
- De bestaande commerciële E2E-runner controleert vóór aanmelden de echte QA-markeringen via een afzonderlijke guarded read-only stagingcontrole. Een e-maildomein wordt niet langer als accountmarkering voorgesteld.

## Teststatus per gevraagde gebruikersstap

| Stap                                         | Echte desktop/mobiele E2E        | Blokkade of bewijs                                                                                             |
| -------------------------------------------- | -------------------------------- | -------------------------------------------------------------------------------------------------------------- |
| Inloggen                                     | Geblokkeerd                      | Geen normale QA-wachtwoorden; alleen het formulier en de aanmeldgrens getest                                   |
| Uitloggen                                    | Geblokkeerd                      | Geen normale QA-sessie                                                                                         |
| Sessievernieuwing                            | Geblokkeerd                      | Geen normale QA-sessie; geen tokens vervaardigd                                                                |
| Accountbevestiging                           | Niet getest                      | Alle acht bestaande QA-accounts zijn al bevestigd; niet teruggezet en geen nieuw account aangemaakt            |
| Wachtwoordherstel                            | Geblokkeerd                      | Auth-provider nog niet verbonden met bewezen geïsoleerde opvang; geen herstel-POST verzonden                   |
| Onboarding bewaren/herladen                  | Geblokkeerd                      | Geen normale QA-sessie                                                                                         |
| Bedrijfsbrein aanpassen/bevestigen           | Geblokkeerd                      | Geen normale QA-sessie                                                                                         |
| Documenten toevoegen/analyseren              | Geblokkeerd                      | Geen normale QA-sessie                                                                                         |
| Doelgroep/regio bewaren                      | Geblokkeerd                      | Geen normale QA-sessie                                                                                         |
| Nova met opgeslagen kennis                   | Geblokkeerd                      | Geen normale QA-sessie; geen AI-aanroep of creditgebruik                                                       |
| Rollen/rechten eigenaar, beheerder, bewerker | Gedeeltelijk                     | Lidmaatschappen alleen gelezen; geen ingelogde toegangstest en geen expliciete editor-fixture in de inventaris |
| Mailopvang en ontvangerbegrenzing            | Lokale technische proef geslaagd | Niet gelijkstellen aan hosted auth-mail-E2E                                                                    |

## Wat ontbreekt om de opdracht werkelijk af te maken

1. **Normale toegang tot bestaande QA-accounts**, uitsluitend via veilige omgevingsvariabelen of de gewone herstelroute na punt 2. Geen gedeeld wachtwoord, directe hashwijziging of gemaakte sessie.
2. **Beheerstoegang tot de afzonderlijke staging-authinstellingen**, plus een door die gehoste provider bereikbare afgeschermde opvang. De lokale loopback-Mailpit is niet bereikbaar vanuit de gehoste authenticatieprovider. Geen publieke tunnel of onbeschermde inbox aangemaakt.
3. Een bereikbare Mailpit op een beheerde afgeschermde host met TLS/toegangscontrole, óf een Mailtrap **Sandbox** met SMTP-credentials. Geen productie- of verzendproduct. De koppeling mag uitsluitend staging wijzigen; productie-DNS en mailconfiguratie blijven ongemoeid.
4. Daarna: eerst echte herstelmail opvangen en via de bestaande resetpagina een normaal wachtwoord kiezen; login/logout/refresh controleren; vervolgens de gevraagde schrijfreizen op desktop/mobiel. Eerst expliciet vaststellen hoe accountbevestiging binnen de beperking “alleen bestaande accounts” getest mag worden, omdat alle accounts reeds bevestigd zijn.

De eigenaarsvraag “welke beheerstoegang bedoel je?” is beantwoord: beheer van de afzonderlijke test-authenticatieomgeving, niet een Upnova-appaccount en niet de gewone Lovable Cloud-omgeving. Geen sleutels in chat gevraagd.

## Kwaliteit en GitHub

- Zeven gerichte JS/TS-veiligheidstests groen; vier bestaande Python-URL-tests groen.
- Volledige regressie: **208 bestanden / 1.406 tests groen** (exit 0), uitgevoerd na de laatste codewijziging.
- Lint: 0 fouten, 59 bestaande waarschuwingen. Nieuwste platformtypecontrole: build OK. Volledige `bun run build`: exit 0.
- Startcommit `28d8a16` op branch `product/operating-system-experience-blueprint` was exact gesynchroniseerd; PR #1 open naar main, niet gemerged. Alle vijf jobs op **die startcommit** success: Secret scan, Production build, Dependency audit, ESLint, Unit tests.
- CI op de nieuwe implementatiecommit wordt apart alleen-lezen gecontroleerd; de vijf startchecks worden niet als bewijs voor de nieuwe commit gebruikt. Geen handmatige push, merge of deployment.

## Bestanden en herstart

Nieuwe scripts: `mailpit-config.ts`, `mailpit.ts`, `qa-readiness.ts`, `qa-credentials.ts`, `verify-qa-credentials.ts`, `e2e/mailpit_probe.py` onder `scripts/staging/`. Nieuwe tests: `staging-mailpit.test.ts`, `staging-qa-credentials.test.ts`. Bestaande E2E-runner, root-stagingmelding, scriptsregels en roadmap bijgewerkt.

De lokale services zijn sandboxprocessen, geen permanent gehoste testomgeving en geen gepubliceerde gebruikers-URL. De binary en opvangdata onder `/tmp` verdwijnen bij sandboxherstart. Voor herstart: officiële v1.34.1 Linux-amd64-release downloaden en checksum verifiëren; uitsluitend `mailpit.ts` gebruiken, niet Mailpit met overgeërfde configuratie starten. De app start uitsluitend met `app.ts` en de bestaande allowlisted stagingomgeving.

## Grenzen en cleanup

Geen databasewrites, migrations, credentials-/rechtenwijzigingen, productiedata, externe verzendingen, live betalingen, campagnes, DNS-/mailproviderwijzigingen, merge of deployment. Slechts één fictieve lokale capturemail toegevoegd; geen bestaande gegevens verwijderd. Geen algemene cleanup uitgevoerd: er zijn geen nieuwe apprecords of QA-accounts gemaakt.
