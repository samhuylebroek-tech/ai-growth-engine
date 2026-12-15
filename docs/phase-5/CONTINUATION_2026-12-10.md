# Autonome voortzetting — 10 december 2026

Dit logboek wordt tijdens de uitvoering bijgewerkt. Het bewijst alleen wat hieronder expliciet als uitgevoerd en getest staat.

## Startpunt en veiligheid

- Branch: `product/operating-system-experience-blueprint`.
- Begincommit: `aabf7aeae7107a623d61ab48f57d8074d40ad6d8`.
- GitHub: gesynchroniseerd; PR #1 open naar `main`, niet gemerged.
- CI op de exacte begincommit: dependency audit, unittests, ESLint, production build en secret scan alle vijf geslaagd.
- Geen migraties 0099–0103 uitgevoerd en geen gedeelde, preview- of productiedatabase gewijzigd.
- Geen productiepublicatie, merge, echte betaling, marketingmail, advertentie-uitgave, externe publicatie, DNS-, mailbox-, SMTP-, OAuth- of accountrechtenwijziging.

## Uitvoering

### Content Studio en contentkalender

Gebouwd en gericht intern getest:
- Bibliotheek en kalender delen gecombineerde zoek-, kanaal-, lifecycle- en campagnefilters. Zoek-, kanaal- en statuskeuzes staan in de URL; bestaande campagne-/assetlinks blijven geldig.
- Kalender behoudt dag/week/maand en Vandaag; smalle schermen tonen dagen onder elkaar. Ongeplande stukken verdwijnen niet meer na item 30.
- Dupliceren maakt uitsluitend een nieuw concept met geselecteerde velden, een vast herstel-ID, zonder geplande datum, versies of goedkeuringen. Onbevestigde opslag behoudt het verzoek voor retry.
- Redactionele lifecycle is apart instelbaar; de beoordeling van de huidige tekst is afgeleid van de exact passende versie. Datum/status publiceert niets.
- Previewvoorstellen controleren de oorspronkelijke revisie én een teruggelezen rij; fout/conflict bewaart het voorstel en succes vernieuwt detail, bibliotheek en preview.
- Editor laat bij fouten de laatst bewaarde tekst vergelijken zonder lokale tekst te verliezen; laden/verwerpen van lokale wijzigingen is een afzonderlijke expliciete keuze.
- Titel en body respecteren de bestaande veldgrenzen; snapshot/kopie-acties blokkeren gelijktijdig bewerken.

De bestaande versiegebonden admin-goedkeuring en -afwijzing blijven behouden. De versie-/herstel-RPC accepteert nog geen verwachte revisie: volledige atomaire bescherming van dat afzonderlijke pad vereist een later SQL-besluit. Deze ronde claimt die race niet opgelost.

### CRM

Gebouwd en gericht intern getest:
- Verkoopfasewijzigingen vergelijken de oorspronkelijke `updated_at` binnen organisatie en werkruimte. Een nulrij-conflict wordt geen succes; verliesreden blijft lokaal en de lijst herlaadt.
- Archiveren vereist de oorspronkelijke actieve status.
- Gearchiveerde contacten blijven beschikbaar voor historische naamresolutie en zoekcontext van bestaande verkopen, maar niet voor nieuwe verkoopselectie.
- Verkoopzoeken gebruikt ook bedrijf, e-mail en bron van het gekoppelde contact.
- De bestaande databaseweigering `lead_contact_duplicate` krijgt een specifieke melding; geen automatische samenvoeging.

Tweede aansluitende CRM-ronde gebouwd en gericht intern getest (28/28 inclusief vertaalsleutels):
- Contactstatusfilter (actief/gearchiveerd/alle) en bronfilter combineren met zoeken; gearchiveerde contacten krijgen geen nieuwe verkoop-/archiveeractie.
- Een read-only contacthistoriek controleert eerst het exacte scoped contact en leest gekoppelde verkopen, aanvragen, menselijke kwalificatiebeslissingen en aangemaakte interne taken met volledige keysets. Huidige verkoop-/taakstatus is geen gereconstrueerde fasehistoriek of bewijs van klantcontact. Aanvraagbronnen blijven staging-only; buiten staging staat hun beperking expliciet vermeld.
- Leadopvolging leest de exacte gekoppelde taak als de kijker; onleesbare/verwijderde taken zijn onbekend, niet voltooid. Een latere niet-passend-beslissing annuleert een eerdere taak niet stilzwijgend.

Nog niet geleverd: database-afgedwongen unieke klantwerktaken bij verschillende gelijktijdige request-ID’s en volledige historische verkoopfaseovergangen. Telefoonbescherming van het anonieme intakepad blijft afhankelijk van voorstel 0099; deze ronde voert dat niet uit. Een codecheck kan volledige gelijktijdige zakelijke uniciteit van klantwerktaken niet vervangen.

### Overige applicatie-UX en masterplanhiaten

De zeven concrete bevindingen van het read-only onderzoek zijn in code aangepakt:
1. Cyclusitems moeten leesbaar zijn; afronding vereist een passende receipt met status `completed`. Fout/open status geeft nooit een succesmelding of fictieve nulcredits.
2. Strategieherstel na een duplicate-key controleert de opgeslagen body. Afwijkende lokale tekst blijft onopgeslagen.
3. Herplanningsvoorstellen én beslissingen worden onafhankelijk met scoped ID-keysets en dezelfde creation watermark verzameld. Rapporten wachten op deze lezing; 201 voorstellen/1.001 beslissingen zijn intern getest.
4. MFA verwijderen bij AAL1 biedt een challenge van de bestaande factor; weigering verwijdert niets.
5. Betaalde strategieaanvragen worden op het doel gefilterd vóór de begrenzing; herstel maakt geen nieuwe AI-call.
6. Webhookconfiguratie toont laden/fout/retry; onleesbare deliveryhistorie blijft zichtbaar als fout terwijl bestaande hooks zichtbaar blijven.
7. Nova verzendt niet tijdens IME-composition of Shift+Enter; gewone Enter behoudt de expliciete vraagflow.

Aansluitende UX-controle: de Content Studio-editor toont blijvende veldnamen, de vergelijking-sluitknop heeft een toegankelijke naam, en feedback annuleren/bewerken is geblokkeerd zolang de expliciete AI-aanvraag loopt. Een live status en regressietest controleren behoud en herstel na weigering. De gerichte aansluitende reeks telt 26/26 groene tests.

Dit is geen volledige WCAG-audit of volledige masterplanacceptatie. Overige schermen en echte ingelogde stromen blijven afzonderlijk te verifiëren.

## Tests en commits

- Nieuwe/bijgewerkte regressies: `content-workflow`, `content-library`, `preview-gallery-workflow`, `pipeline-workflow`, `execution-bar`, `replan-data`, `account-security`, `strategy-panel`, `inbound-webhooks-screen`, `growth-officer-screen`, `crm-history`, `contact-history-screen` en `followup-status`.
- Dit zijn interne tests met nagebootste callerdata/auth/providertransport. Ze bewijzen geen werkende QA-login, echte AI-kwaliteit, actieve SQL-deployment of externe klantkoppeling.
- Echte browser: 6 controles op 1280×1800 en 390×844, voor Content Studio (incl. filter-URL), Nova en integraties. Alle routes vragen normaal aanmelden; geen paginafouten. Dit test alleen de toegangsgrens, NIET de schermen achter aanmelden. Geen inloggegevens, mails of accounts gebruikt.
- Nieuwste platformcontrole na source/formattering: `build OK` (10 december 2026, 06:02:10 UTC).
- Eerste volledige regressiereeks: 193 bestanden / 1.339 tests geslaagd, 06:02 UTC. Tijdens deze reeks zijn aansluitende CRM-wijzigingen gedaan; zij hebben aanvullend 28/28 gerichte tests. Dit is daarom nog geen volledige run op de definitieve code. De volgende volledige run wordt op de vastgelegde eindcode gedaan.
- Functionele codecommit: `1ef9cde`; aansluitende UX-codecommit: `a96a0c6`.
- Volledige regressie op vastgelegde source `a96a0c6`: **196 bestanden / 1.348 tests geslaagd**, start 06:05:21 UTC, duur 320,54 seconden, exit 0. Geen sourcewijzigingen tijdens die reeks.
- Daarna vond de volledige lintcontrole twee `prefer-const`-fouten in contacthistoriek. Alleen `let` naar `const` voor twee niet-herwezen arrays aangepast; volledige lint herhaald: **0 fouten / 59 waarschuwingen**, exit 0. De vier betrokken historiektests opnieuw geslaagd. De volledige suite is na die declaratiecorrectie niet nogmaals herhaald; gedrag is niet veranderd.
- Nieuwste platformcontrole na de declaratiecorrectie: `build OK`, 06:11:49 UTC.
- Laatst gelezen GitHub-status: lokale `a96a0c6` nog niet gesynchroniseerd; GitHub op `4c8b789`, PR #1 open en niet gemerged. Op `4c8b789` zijn alle vijf CI-controles groen; voor de nieuwe commits bestaat nog geen bevestigde CI-run. De platformopslag synchroniseert agentcommits na de beurt; er is geen handmatige push/merge/publicatie gedaan.

### Mislukte controles en herstel
- Eerste previewtest faalde door een onvolledige testmock van het framework; gedeeltelijke mock hersteld, tests groen.
- Webhookschermtest zocht een exact los label dat in een samengestelde regel stond; de specifieke lijstregel gecontroleerd, tests groen.
- Nieuwe verplichte previewrevisie onthulde een ontbrekend selectveld bij campagnetijdlijn; `updated_at` toegevoegd, typecheck groen.
- Nieuwe filterparameters waren aanvankelijk verplicht/onjuist nullable; optional searchwaarden en weglaten van lege velden hersteld, bestaande links geldig, typecheck groen.
- Geen mislukte praktijktest is als groene interne test opgevoerd. Deze ronde heeft geen echte ingelogde klantstroom, provideraccount of AI-call uitgevoerd.

## Blijvende blokkades

- Veilige stagingmail en normale QA-aanmelding ontbreken; volledige ingelogde klantreizen en interactieve Nova-acceptatie zijn daardoor niet opnieuw uitvoerbaar.
- Externe provideracceptatie vereist geautoriseerde testaccounts en configuratie; alleen de eerder gemelde Search Console-accountlezing is echt uitgevoerd.
- Databasevoorstellen 0099–0103 blijven op de gedeelde/preview/productiedatabase onuitgevoerd.

## Resterende werkzaamheden — geen volledige productoplevering

- Echte ingelogde Content Studio/CRM/MFA-acceptatie, mobiel gebruik achter aanmelden en de vijf sectorreizen: geblokkeerd op veilige QA-toegang; geen accountomweg.
- Interactieve Nova/strategie-evaluatie met echte modellen en prioritaire volledige in-app providerkoppelingen: benodigde geautoriseerde testaccounts/configuratie ontbreken; interne mocks zijn geen alternatief bewijs.
- 0099–0103, harde unieke gelijktijdige klantwerktaken en atomaire verwachte revisie bij content-versieherstel: afzonderlijke SQL-/toestemmingsgrens; niet uitgevoerd.
- Volledige UX-/WCAG 2.2 AA-acceptatie van ieder ingelogd scherm en verdere masterplanvolledigheid zijn niet bewezen met deze ronde. De gerichte code-audit en de genoemde fixes zijn geen certificering.
- GitHub-synchronisatie en de vijf CI-controles op de nieuwe code wachten op platform-synchronisatie en de nieuwe Actions-run. De oude groene run dekt deze code niet.

Geen gegevens, database, productieconfiguratie, DNS/mailbox/SMTP, OAuth, externe rechten, live betalingen, advertenties, publicaties of mails gewijzigd. Geen bevinding verborgen of gesloten en geen databasevoorstel uitgevoerd.
