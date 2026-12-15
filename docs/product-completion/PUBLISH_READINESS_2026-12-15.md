# Upnova — autonome bouw- en publicatiegereedheid

15 december 2026. Implementatiecommit: `ee1fe5fba65023f16606358edc10378b4fa3e452`.

## Eindoordeel

Deze ronde herstelt negen concrete product- en testdefecten en laat de volledige lokale/technische controles groen eindigen. **Upnova is daarmee beter voorbereid op een gecontroleerde pilot, maar de echte gebruikersacceptatie is nog niet voltooid.** Normale QA-aanmelding, gehoste Mailtrap-aflevering en vijf ingelogde sectorreizen ontbreken nog. Publicatie, merge, productiewijzigingen en externe uitvoering zijn niet uitgevoerd.

## In deze ronde hersteld

1. **Goedgekeurd plan blijft bedienbaar:** een oudere goedgekeurde versie verdwijnt niet meer wanneer tien nieuwere concepten of afgewezen versies bestaan. Recente historiek en het actieve goedgekeurde plan worden gecombineerd.
2. **Doelfout is niet “geen doelen”:** een mislukte lezing toont een fout en retry. Een gebruiker kan niet opslaan alsof de ongelezen doelenlijst leeg is.
3. **Budgetfout is niet €0:** totalen, een lege budgetmelding, allocaties en voorstellen verschijnen alleen na een geslaagde lezing. Budgetregels bewaren is geblokkeerd zolang de benodigde gegevens onbekend zijn.
4. **Gedeelde verversing:** doel- en budgetwijzigingen verversen nu ook de groeiketen, Vandaag, het command center en Nova-context.
5. **Ouder werk blijft vindbaar:** projecten en campagnes voor doelkoppeling worden volledig via scoped ID-keysets gelezen. Een fout op een latere pagina faalt de hele lezing in plaats van een onvolledige keuzelijst te tonen.
6. **Wachtwoordherstel na hashverwerking:** de herstelintentie wordt vóór providerverwerking vastgelegd zonder tokens te kopiëren. Een verwerkte herstelsessie kan opslaan nadat de provider de hash heeft gewist; een gewone sessie zonder herstelintentie blijft onvoldoende.
7. **QA-credentials alleen op goedgekeurde staging:** een willekeurige HTTPS-host is niet meer toegestaan. Alleen `127.0.0.1:8091` of een exact apart ingestelde HTTPS-stagingorigin wordt geaccepteerd. Afwijkende omleidingen stoppen vóór credentialinvoer.
8. **Geen valse route-PASS:** de commerciële runner vereist de verwachte stagingorigin en het exacte routepad. Onboarding of een andere website kan niet als een geslaagde campagnepagina tellen.
9. **Kosten en mobiele leesbaarheid:** echte geschatte platformkosten en simulatiekosten worden niet meer opgeteld; de mobiele cookieverklaring heeft geen horizontale overloop of onnodige letterbreuk meer.

## Wat aantoonbaar werkt

| Laag | Resultaat | Betekenis |
|---|---|---|
| Volledige regressie | **221 bestanden / 1.484 tests groen** | Unit-, component- en servertests op de uiteindelijke code en pakketten; geen volledige browser-E2E. |
| Gerichte nieuwe tests | **15/15 groen** | Planherstel, 201 projecten/campagnes, latere leesfout, schermfouten, gedeelde verversing, herstelhash en kostenscheiding. |
| Python-QA | **5/5 groen** | Hostallowlist, loopbackpoorten, externe origins, omleidingen en routepaden. |
| Stagingdatabase | **21/21 suites groen** | Volledige rollback; 147 tabellen ongewijzigd en `authMutations=0`. Dit omvat 95 synthetische sectorpersistentiechecks, geen echte browser- of AI-reis. |
| Publieke browser | **16/16 groen** | Acht routes op desktop en mobiel, met herladen, titels, geen pageerrors en geen overloop. |
| Herstel-/foutbrowser | **10/10 groen** | Vijf scenario's op twee formaten met auth-POSTs onderschept; geen echte mail of accountmutatie. |
| Typecontrole/build | **Groen** | `oj typecheck -b --noEmit` en volledige `bun run build`; geen deployment. |
| Lint/opmaak | **0 fouten / 58 bestaande waarschuwingen** | Geen nieuwe lintfouten; waarschuwingen zijn niet als opgelost gepresenteerd. |
| Basissecurity | **Geen bevindingen** | Nieuwe basiscontrole; geen volledige deep-code-securitygoedkeuring. |
| Afhankelijkheden | **Geen bekende kwetsbaarheden in 63 productieafhankelijkheden** | Opnieuw gecontroleerd na de verplichte AI-gatewayupdate naar 0.2.1. |
| Commerciële runner | **Correct geblokkeerd** | Stopt vóór login zonder staginghost en normale QA-wachtwoordparen. |

## Functionele status: technisch versus echt gebruikt

| Onderdeel | Status | Eerlijke begrenzing |
|---|---|---|
| Publieke website, prijzen, sectoren en juridische pagina's | **Werkt in echte browserchecks** | Desktop, mobiel en herladen gecontroleerd; geen prestatie- of volledige WCAG-certificering. |
| Aanmelden, herstel en sessie | **Gedeeltelijk** | Fout- en herstel-logica is met mocks en onderschepte browserchecks getest. Geen gehoste herstelmail of normale QA-login in deze ronde. |
| Onboarding en Bedrijfsbrein | **Technisch geïmplementeerd/getest** | Geen nieuwe echte ingelogde schrijf-, herlaad- en correctiereis. Bewerkersconcepten met gewijzigde rechten blijven een apart goed te keuren databasepunt. |
| Documenten | **Technisch geïmplementeerd/getest** | Geen nieuwe ingelogde upload en betaalde extractie uitgevoerd. |
| Publiek onderzoek en Nova | **Gedeeltelijk** | Eerdere echte Firecrawl-broncontroles blijven gedocumenteerd; in deze ronde geen nieuwe externe zoekopdracht of AI-inference gestart. Geen interactieve kwaliteitsacceptatie. |
| Doelen, budget, strategie en groeiplan | **Verbeterd en technisch getest** | De gevonden lees-/verversingsdefecten zijn hersteld; geen echte gebruikersbewaring of betaalde strategie gegenereerd. |
| Projecten, campagnes, content en goedkeuringen | **Technisch geïmplementeerd/getest** | Geen nieuwe ingelogde reis en geen externe publicatie of uitvoering. |
| Resultaten en integratiestatussen | **Technisch getest** | Simulaties blijven simulaties. Geen nieuwe providerimport of klantgegevens gelezen. |
| Betalingen | **Niet live gevalideerd** | Alleen bestaande testmodus en tests; geen betaling of live wijziging. |
| Vijf volledige sectorreizen | **Geblokkeerd** | Normale QA-credentials en bewezen gehoste testmail ontbreken. |

## Resterende blokkades en externe configuratie

1. **Mailtrap/staging:** de eigenaar weet niet of de eerdere SMTP-fout is opgelost. Er is in deze ronde geen herstelmail herhaald. Gehoste aflevering is dus nog steeds niet bewezen.
2. **Normale QA-toegang:** de benodigde bestaande QA-e-mail/wachtwoordparen ontbreken. Geen nieuwe accounts, wachtwoordhashes of rechten zijn als omweg gewijzigd.
3. **Echte AI-acceptatie:** sectorconclusies, bronrelevantie, strategie, budgetten en KPI's moeten nog via de normale ingelogde productreis worden beoordeeld.
4. **Externe integraties:** alleen expliciet toegestane testaccounts/properties kunnen echte validatie krijgen. Er is geen geschikte Search Console-testproperty. Advertentie-, e-mail-, CMS- en social-uitvoering blijft niet-live of gesimuleerd waar de bestaande acceptatierapporten dat aangeven.
5. **Database-/rechtsbesluiten:** open voorstellen en bewerkersrechten uit de bestaande roadmap zijn niet stilzwijjend toegepast. Aparte goedkeuring en verificatie blijven nodig voordat zulke functionaliteit als live wordt geclaimd.
6. **Securitydiepte:** de eerdere deep scans zijn verouderd. De nieuwe basisscan is groen, maar dit is geen volledige securitycertificering.
7. **GitHub CI:** bij de directe controle was `ee1fe5f` nog niet gesynchroniseerd. GitHub stond op `1decaf5`; PR #1 blijft open. Er is dus nog geen CI-run voor de nieuwe implementatiecommit.

## Exacte stappen naar een gecontroleerde lancering

1. Synchroniseer de uiteindelijke commits naar de bestaande productbranch en vereis vijf groene CI-jobs op die exacte commits: geheimenscan, dependency audit, ESLint, productiebuild en unittests.
2. Bevestig uitsluitend in staging dat Mailtrap Email Testing Sandbox SMTP werkt en dat forwarding/relay uit staat. Vraag één herstelmail voor een bestaand gemarkeerd QA-account en bewijs de sandboxaflevering zonder tokens of links te delen.
3. Test via de normale applicatie login, logout, sessievernieuwing en wachtwoordherstel.
4. Voer de vijf sectorreizen uit op desktop en mobiel: onboarding, Bedrijfsbrein, documenten, doelgroep/regio, echte Nova-analyse, strategie, 90/180-dagenplan, projecten, campagne-/contentvoorbereiding, goedkeuring en resultaten. Controleer bewaren, aanpassen, herladen en opnieuw openen per stap.
5. Accepteer echte AI-output expliciet op bronnen, regio, bedrijfskennis, conclusies, budgetten en KPI's. Algemene of onvoldoende onderbouwde output mag niet als gepersonaliseerd marktbewijs doorgaan.
6. Configureer alleen gekozen testintegraties en beslis afzonderlijk over vereiste schema-/rechtswijzigingen, productiedomein/e-mail/OAuth en betalingen. Geen simulatie als live integratie rekenen.
7. Gebruik daarna een beperkte pilot met expliciet geselecteerde gebruikers. Publicatie, merge en live externe acties vereisen de eigenaarsbeslissing; deze ronde heeft ze niet uitgevoerd.

## Bewijsgrenzen

Geen productiegegevens, productieconfiguratie, migraties, nieuwe accounts, directe credentialwrites, rolwijzigingen, betalingen, externe verzendingen, advertenties, live campagnes, merge, publicatie of deployment. De stagingapp werd alleen lokaal gestart voor onderschepte herstelchecks. De nieuwe unit/componenttests en synthetische stagingtests zijn geen bewijs van een voltooide echte klantreis.
