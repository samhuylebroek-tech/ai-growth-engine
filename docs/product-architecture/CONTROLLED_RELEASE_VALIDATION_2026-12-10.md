# Gecontroleerde releasevalidatie — 10 december 2026

## Conclusie

De technische basis is opnieuw groen getest, maar Upnova is **nog niet klaar voor een gecontroleerde gebruikersrelease**. De eigenaar heeft bevestigd dat nog geen werkende normale staging-QA-login bestaat. Daardoor kon geen enkele gevraagde ingelogde schrijfreis als echte end-to-end-gebruikersreis worden afgerond. Er zijn geen productiegegevens of productieaccounts gebruikt.

## GitHub en CI

- Branch: `product/operating-system-experience-blueprint`; PR #1 blijft open naar `main`, zonder merge.
- `ecd2da9` bevat de productimplementatie. Voor deze losse historische commit bestaat geen afzonderlijke GitHub Actions-run.
- `341de73` bevat exact die implementatie plus alleen `PRODUCT_COHESION_2026-12-10.md` en een roadmapregel. Deze commit was vóór deze validatie gesynchroniseerd met GitHub en had vijf groene CI-jobs: dependency audit, ESLint, secret scan, unit tests en production build.
- De nieuwe testcorrectie en dit rapport krijgen een eigen commit; de CI-status van die commit wordt afzonderlijk gecontroleerd.

## Uitgevoerde controles

| Controle | Resultaat | Bewijskracht |
|---|---:|---|
| Volledige JS/TS-regressie | 206 bestanden, 1.399 tests geslaagd | Unit- en componenttests; geen ingelogde E2E |
| Alle beschikbare staging-SQL-suites | 68/68 geslaagd | Echte stagingtransacties, volledig teruggedraaid |
| Gerichte fase-6-regressie | 21/21 geslaagd | Onderdeel van dezelfde stagingvalidatie, niet optellen bij 68 |
| Databasewijzigingen na SQL-tests | Geen | `rowsBefore` = `rowsAfter`; 147 tabellen gecontroleerd |
| Accountmutaties | 0 | Bestaande gemarkeerde QA-identiteiten alleen als fixture |
| Stagingbrowser desktop en mobiel | 12/12 toegangscontroles geslaagd | Zes routes op twee formaten, correcte logingrens, geen overflow of page errors |
| Staging-URL-beveiliging | 4/4 tests geslaagd | Alleen veilige HTTPS of exact `http://127.0.0.1:8091`; live/preview geweigerd |
| Commerciële browserjourneys | Geblokkeerd | Zes QA-credentialsets ontbreken; geen login of accountomweg gebruikt |

De eerste desktopscreenshot werd tijdens het laden genomen en was leeg. De herhaalde controle na zeven seconden toonde de juiste loginpagina, zonder script- of netwerkfouten. Daarna zijn alle twaalf controles met voldoende laadtijd opnieuw uitgevoerd en geslaagd.

## Status per gevraagde gebruikersreis

**Gedeeltelijk** betekent hier: opslag, rechten en/of componentlogica zijn met echte teruggedraaide stagingtransacties of geautomatiseerde tests geslaagd, maar de volledige ingelogde browserreis is niet uitgevoerd.

| Stap | Status | Wat is aantoonbaar getest | Wat ontbreekt nog |
|---|---|---|---|
| Onboarding en bedrijfsgegevens bewaren | Gedeeltelijk | `save_business_answers`, workspace-/RLS-isolatie, profiel- en planlogica; 20 business-answerasserties | Echte invoer, opslaan en herladen via de browser |
| Kennis aanpassen en bevestigen in Bedrijfsbrein | Gedeeltelijk | Feitbevestiging, conflicten, herkomst, toegang en herstelcomponenten | Wijzigen als gebruiker en gedeelde kennis na reload zien |
| Documenten toevoegen en analyseren | Gedeeltelijk | Opslagisolatie (11 asserties), documentlogica en parser-/componenttests | Echte upload, extractie en inhoudelijke beoordeling in de browser; geen echte AI-extractie gestart |
| Doelgroep en regio aanvullen | Gedeeltelijk | Bevestigde bedrijfsantwoorden en bijbehorende editorlogica | Invoer, bewaren, herladen en zichtbaarheid in Nova en andere onderdelen |
| Strategie genereren, bewaren en opnieuw openen | Gedeeltelijk | Groeiplannen (43 asserties), betaalde AI-recovery en strategiehersteltests | Echte AI-generatie, creditafschrijving en opnieuw openen in de browser |
| Groeiplan controleren en projecten aanmaken | Gedeeltelijk | Groeiplan-, execution- en initiatief-/campagneketentests | Projectaanmaak via de gebruikersinterface en controle na reload |
| Campagne voorbereiden en goedkeuren | Gedeeltelijk | Campagnewerk (8 asserties), voorstelbeslissingen (13), approvals en externe-actiegrenzen | Volledige browsergoedkeuring; externe uitvoering is bewust niet gestart |
| Volledige reis op desktop en mobiel | Geblokkeerd | Twaalf signed-out toegangs-/layoutcontroles zijn groen | Ingelogde schrijfreis ontbreekt door ontbrekende QA-login |
| Behoud na reload en beschikbaarheid in Nova | Gedeeltelijk | Scoped readers, contextisolatie en gedeelde kennislogica zijn groen | Geen echte reload- of interactieve Nova-validatie |

Er is dus geen enkele volledige gevraagde schrijfstap die eerlijk als **“echt werkt end-to-end”** kan worden bestempeld. De onderliggende technische onderdelen zijn wel uitgebreid en geslaagd getest.

## Hersteld probleem

De voorbereide commerciële E2E-test aanvaardde alleen HTTPS en kon daardoor de bestaande sandbox-stagingapp op `127.0.0.1:8091` niet gebruiken. De test aanvaardt nu uitsluitend die exacte lokale staging-URL naast veilige externe HTTPS-staginghosts. Productie, preview, andere lokale poorten, paden en URL’s met ingebedde credentials blijven geweigerd. Vier regressietests dekken deze grens. Er is geen applicatiecode, database, rechtenregel of externe configuratie gewijzigd.

## Resterende technische en functionele blokkades

1. **Geen werkende normale staging-QA-login.** Dit blokkeert alle echte ingelogde schrijf-, reload-, Nova-, desktop- en mobiele reizen.
2. **Geen afgeschermde testmailaflevering.** Accountbevestiging en wachtwoordherstel kunnen niet veilig end-to-end worden getest.
3. **Geen echte AI-gebruikersvalidatie in deze ronde.** Strategie, extractie en Nova zijn technisch getest, maar niet interactief met echte stagingresultaten beoordeeld.
4. **Document- en campagneflows zijn geen volledige E2E.** Upload/extractie en campagnegoedkeuring moeten nog via de echte interface gebeuren. De eerder vastgestelde ontbrekende campagne-ID-koppeling op `growth_initiatives` blijft een functioneel aandachtspunt; daarvoor is geen migratie uitgevoerd.
5. **Securitystatus is niet volledig actueel.** De opgehaalde scanresultaten tonen geen open bevindingen in de teruggegeven scans, maar deep security, database- en dependency-scans zijn verouderd. Dit is geen bewijs dat het hele product security-clean is.
6. **Geen release- of go-live-goedkeuring.** PR #1 is niet gemerged en er is niet gedeployed of gepubliceerd.

## Externe configuratie die nog nodig is

- Een normale, veilige login voor bestaande gemarkeerde staging-QA-accounts; credentials uitsluitend via afgeschermde omgevingsvariabelen, nooit in chat of code.
- Een afgekapse testmailbox zoals Mailtrap/Mailpit voor bevestiging en herstel, zonder echte klantmail.
- `upnova.be`: domeinkoppeling, DNS en TLS; daarna geverifieerde transactionele e-mail en de gewenste adressen `info@upnova.be`, `noreply@upnova.be` en `support@upnova.be`. Deze mailboxen zijn niet bewezen te bestaan.
- Alleen voor de gekozen lanceringsscope: aparte testaccounts en OAuth-/API-configuratie voor GA4, Search Console, HubSpot, Google Ads, Meta, LinkedIn, e-mailmarketing en WordPress. Niet-gekoppelde diensten blijven “Niet geconfigureerd”.
- Definitieve juridische bedrijfsgegevens: rechtsvorm, adres en ondernemingsnummer. De zichtbare aanbiedersnaam is Upnova.
- Actuele security- en dependency-scans en productieobservability vóór een bredere release.

## Exacte laatste stappen naar een gecontroleerde lancering

1. Regel één normale staging-QA-login en afgeschermde testmail; wijzig geen accountrechten rechtstreeks in de database.
2. Voer de bestaande commerciële E2E-runner uit met `STAGING_BASE_URL=http://127.0.0.1:8091` en uitsluitend gemarkeerde QA-credentials in de omgeving.
3. Doorloop alle zeven schrijfstappen op desktop en mobiel; controleer expliciet bewaren, herladen, fouten, rechten, Nova en gedeelde kennis. Registreer alleen echte gebruikersresultaten als E2E-bewijs.
4. Test echte staging-AI voor strategie, documentextractie en Nova met beperkte testcredits; verifieer resultaat, herstel en creditverwerking zonder externe publicatie.
5. Koppel alleen goedgekeurde integraties in sandbox/alleen-lezenmodus en bewijs per integratie de volledige app-koppeling, niet alleen accounttoegang.
6. Werk verouderde securityscans bij, los release-blokkerende bevindingen op en herhaal regressie, toegankelijkheids- en browsercontroles.
7. Vul juridische gegevens aan en stel domein, transactionele e-mail en monitoring gereed.
8. Vraag daarna aparte goedkeuring voor de definitieve release-scope, eventuele productiemigraties, merge en deployment. Eerst daarna kan een beperkte groep eerste gebruikers gecontroleerd worden toegelaten.

## Scopegrens

Geen productiegegevens, productieschrijfacties, migraties, rechtenwijzigingen, betalingen, externe verzendingen, live campagnes, merges, deployments of publicaties zijn uitgevoerd. De enige gestarte service is de bestaande sandbox-only stagingapp op `127.0.0.1:8091`.
