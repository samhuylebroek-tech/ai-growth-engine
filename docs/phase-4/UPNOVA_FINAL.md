# Upnova en fase 4 — geconsolideerd opleverrapport (9 december 2026)

## 1. Werkbasis en status

- Branch: `product/operating-system-experience-blueprint`.
- Gecontroleerde startcommit: `06445a071ca8d8def247f48a4242826764e6ac72` (`06445a0`). Lokaal en GitHub waren gesynchroniseerd; PR #1 was open naar `main` en alle vijf CI-controles op die startcommit waren groen.
- Definitieve commit van deze ronde: `cfec4574e255dd8d871335943b2f26fa49a718bf` (`cfec457`).
- Er is geen merge, publicatie, productiewijziging of externe configuratiewijziging uitgevoerd.

Statusvolgorde in dit rapport: **gebouwd**, **intern getest**, **end-to-end bewezen**, **geblokkeerd**. Een interne of synthetische test wordt nooit als echte AI-kwaliteit of volledige klantreis gepresenteerd.

## 2. Upnova-merkoverstap

**Gebouwd en getest.** De zichtbare productnaam is overal in de actieve applicatie **Upnova**. Nova blijft de AI-assistent en Mona blijft de juridische aanbieder.

Gewijzigd:

- publieke website, homepage, prijzen, footer, contact- en productteksten;
- applicatielogo, navigatie, zoekdialoog, onboarding, lege begeleiding en meldingen via de bestaande vertaalgebieden;
- aanmelden, registratie, wachtwoordherstel en toegangslay-out;
- paginatitels, titelachtervoegsels, meta descriptions en Open Graph-titels;
- PWA-manifest, offlinepagina, favicon en app-iconen;
- zichtbare Nova-/specialistinstructies, zonder hun bewijs-, goedkeurings- of veiligheidsregels te wijzigen;
- privacy-, cookie- en gebruiksvoorwaarden in NL/FR/EN, met versiedatum 9 december 2026;
- gewenst zichtbaar contactadres `info@upnova.be`; voorbereide adressen `noreply@upnova.be` en `support@upnova.be` staan centraal in `src/lib/brand.ts`.

Nieuw beeldmerk: een rustige **U met opwaartse pijl**, gedeeld door applicatielogo, favicon en PWA-iconen.

### Uitdrukkelijk behouden

- interne projectnaam en GitHub-repository `samhuylebroek-tech/ai-growth-engine`;
- Stripe-idempotentieprefix `ai-growth:checkout:`;
- exportformaat `ai-growth-engine-personal-export-v1`;
- databasewaarden, bestaande klantgegevens, abonnementen, authenticatie en autorisatie;
- historische verslaggeving, die de toen gebruikelijke productnaam mag bewaren.

De regressietest `src/test/brand-upnova.test.ts` controleert zowel de afwezigheid van oude zichtbare namen als het behoud van die technische identifiers.

## 3. Functionele Nova-verbeteringen

Drie aantoonbare resterende hiaten zijn hersteld zonder migratie, externe toegang of nieuwe AI-oproep.

### 3.1 Langere gesprekken verliezen niet langer stil hun voorgeschiedenis

**Probleem:** de server las maximaal twaalf berichten. Wanneer die binnen de tekenlimiet pasten, wist de promptopbouw niet dat oudere berichten bestonden en ontbrak een weglatingsmelding.

**Herstel:** `readConversation` leest één extra bericht als detectiegrens en geeft `olderMessagesExist` door. Zowel het gewone Nova-gesprek als de gecoördineerde analyse gebruiken dezelfde chronologische, begrensde gespreksopbouw met `[Older conversation history omitted]` waar nodig. De nieuwste correctie blijft behouden.

**Bewijs:** dertien korte berichten leveren een expliciete melding; scope- en eigenaarscontroles blijven ongewijzigd. Bestanden: `src/lib/security/context.ts`, `src/lib/ai/conversation-history.ts`, `src/lib/ai.functions.ts`, `src/test/conversation-history.test.ts`, `src/test/context.test.ts`.

### 3.2 Nieuwer betaald strategieherstel krijgt voorrang op een oude opgeslagen strategie

**Probleem:** een bestaande opgeslagen strategie A blokkeerde het herstel van nieuwer betaald antwoord B dat nog niet was opgeslagen. Bovendien kon de snelste van twee asynchrone lezingen de uitkomst bepalen.

**Herstel:** het paneel wacht op beide lezingen. Een actuele expliciete gebruikerskeuze blijft winnen; anders wordt herstelbaar betaald werk geopend vóór een oudere opgeslagen strategie. De originele requestsleutel wordt hergebruikt, zodat geen nieuwe AI-aanroep of dubbele opslag nodig is.

**Bewijs:** de regressietest dekt A+B, een actuele keuze en alleen opgeslagen werk. Bestanden: `src/components/growth/strategy-panel.tsx`, `src/lib/strategy-recovery.ts`, `src/test/strategy-recovery.test.ts`.

### 3.3 Handmatige resultaten blijven bruikbaar zonder integratie

**Probleem:** zonder koppeling kreeg Nova het algemene verbod om verkeer, conversie, ROAS of omzet te citeren, ook wanneer handmatige of geverifieerde meetresultaten wél in de context stonden.

**Herstel:** zonder koppeling maar met team-/geverifieerde metingen vermeldt de context nu dat die waarden beschikbaar blijven en alleen met hun bronclassificatie mogen worden gebruikt. Zonder enige meting blijft de bestaande “Not configured”-waarschuwing gelden.

**Bewijs:** een handmatig omzetresultaat van 12.500 zonder integratie verschijnt als “entered by the team, not verified” en het tegenstrijdige algemene verbod is afwezig. Bestanden: `src/lib/security/business-context.ts`, `src/test/context.test.ts`.

## 4. Testresultaten

- Gerichte merk-, paginatitel-, privacy-, onboarding- en Stripe-identiteitstests: **28/28 geslaagd**.
- Gerichte gesprekscontext, bedrijfscontext, strategieherstel, meetprovenance en merktests: **60/60 geslaagd** (overlap met andere gerichte reeksen niet als uniek totaal gepresenteerd).
- Juridische inhoud en merk na de versiedatumwijziging: **7/7 geslaagd**.
- Typecontrole `oj typecheck -b --noEmit`: **geslaagd**.
- Formatteringscontrole `scripts/ci/format-changed.sh`: **geslaagd**.
- Platformbouw: **build OK** op de laatste codewijziging.
- Volledige testreeks op de ongewijzigde eindcode: **180 testbestanden en 1.299 tests geslaagd** (duur 276,63 seconden). De run is na de laatste juridische datumswijziging volledig opnieuw uitgevoerd.

## 5. Echte browsercontroles

Uitgevoerd met Chromium tegen de draaiende applicatie; geen accounts, mails, betalingen of externe acties.

- **18/18 routes geslaagd**: home, prijzen, aanmelden, privacy, cookies en voorwaarden in NL desktop, FR desktop en EN mobiel (390×844).
- Alle paginatitels eindigen op Upnova; `html lang` klopt per taal.
- Geen oude zichtbare merknamen, geen paginafouten, geen consolefouten en geen horizontale overloop.
- `info@upnova.be` is op elke privacypagina een echte `mailto:`-link. Er is geen e-mail verstuurd en mailboxontvangst is niet bewezen.
- PWA `name` en `short_name` zijn Upnova; offlinepagina en nieuwe iconen zijn gecontroleerd.

Bewijs: `docs/phase-4/evidence/upnova-brand/` met script, `results.json` en negen screenshots. Deze browsertest dekt de **publieke en toegangsschermen**, niet de ingelogde klantreis.

## 6. Database, beveiliging en privacy-impact

- Geen SQL-migratie, datamutatie, RLS-wijziging, grant of authenticatiewijziging.
- Geen gedeelde previewdatabase of productiedatabase gewijzigd.
- Geen wijziging aan rollen, tenant-/workspace-isolatie, creditaccounting, goedkeuringen of externe actierechten.
- Gesprekslezing blijft beperkt tot dezelfde gebruiker, organisatie en werkruimte.
- Juridische aanbieder en bewaartermijn blijven respectievelijk Mona en 90 dagen.
- De gewenste e-mailadressen impliceren geen bestaande mailbox, DNS-verificatie of werkende aflevering.

De read-only securityscan van 9 december is opnieuw uitgelezen. Er blijven drie actieve bevindingen: het CRM-telefoonlek (`lov_finding_b41e8dfe253c4fc2`, kritiek; voorstel 0099 niet op de gedeelde database uitgevoerd), te brede leesrechten op limietenregels (`lov_db_rls_tautology_permissive_v1_11632a94c1dfa17e`, kritiek; voorstel 0100 niet uitgevoerd) en door leden als bevestigd te markeren concurrentieclaims (`lov_finding_39086fe0d56a2307`, waarschuwing). Deze ronde markeert of verbergt geen enkele bevinding en voert geen daarvoor vereiste databasewijziging uit.

## 7. Desktop, mobiel en NL/FR/EN

De publieke merkervaring is op NL/FR desktop en EN mobiel doorlopen. Bestaande eerdere fase-4-bewijsstukken voor ingelogde schermen zijn niet opnieuw als nieuw bewijs gebruikt. Er zijn in deze ronde geen nieuwe ingelogde desktop-/mobielreizen of schermlezer-/apparaattests uitgevoerd.

## 8. Integratiestatus

Geen integratie is toegevoegd, gewijzigd of opnieuw geactiveerd. Eerdere bewezen Search Console-accountlezing en Stripe-sandboxtests blijven historisch bewijs, geen nieuwe test van deze commit. Ontbrekende geautoriseerde testaccounts blijven een blokkade; er zijn geen gesimuleerde verbindingen als echt gemarkeerd.

## 9. Geblokkeerde praktijktests

- werkende stagingmail en e-mailbevestiging;
- wachtwoordherstel met afgeschermde opvang;
- veilige QA-aanmelding en twee ontbrekende sectoridentiteiten;
- vijf volledige sectorreizen op extern bereikbare geïsoleerde staging;
- nieuwe interactieve Nova-kwaliteitstests per sector;
- externe integratietests met geautoriseerde testaccounts;
- volledige commerciële end-to-end- en gebruikersvalidatie.

Deze onderdelen blijven **geblokkeerd**, niet “afgerond”.

## 10. Commerciële beoordeling

- **Begrijpen:** één herkenbare Upnova-identiteit en één duidelijke assistent, Nova.
- **Vertrouwen:** technische betaal- en exportcontracten blijven stabiel; contextweglating en meetprovenance zijn zichtbaar; betaald werk kan zonder nieuwe kosten worden hersteld.
- **Gebruik:** publieke schermen en mobiele toegang zijn gecontroleerd; ingelogde praktijkvalidatie blijft open.
- **Betalen/commercieel gevalideerd:** niet opnieuw bewezen. Er zijn geen echte betalingsbereidheid, marktresultaten of volledige nieuwe klantreizen gemeten.

## 11. Status per masterplanonderdeel

| Onderdeel | Status in deze ronde |
| --- | --- |
| Upnova-merkoverstap | Getest op actieve code en publieke/toegangsroutes |
| Fase 4 — betrouwbare context | Intern getest; echte nieuwe AI-kwaliteit niet getest |
| Fase 4 — strategieherstel zonder dubbele kosten | Intern getest; ingelogde browserherstelreis niet opnieuw getest |
| Fase 4 — resultaten en optimalisatie | Contextregel intern getest; geen nieuwe externe meetintegratie |
| Fase 5 — integraties | Code-side vervolg is door de latere opdracht van 9 december 21:42 UTC goedgekeurd; echte provideracceptatie blijft afhankelijk van externe testtoegang |
| Fase 6 — vijf sectorreizen | Geblokkeerd door veilige stagingmail/QA-toegang |
| Fase 7 — kwaliteit/vrijgave | Bestaande technische afronding behouden; geen nieuwe volledige vrijgave geclaimd |

## 12. Volgende noodzakelijke stap

Voor de geblokkeerde praktijkreizen moet de eigenaar veilige stagingmail/QA-toegang en de gewenste externe testautorisaties beschikbaar maken. De latere opdracht van 9 december 21:42 UTC geeft ondertussen expliciete toestemming om alle resterende masterplanfasen, integraties en UX code-side verder af te werken. Productie, externe accountwijzigingen en echte acties blijven daarbij uitgesloten.

## 13. GitHub en CI van de definitieve commit

De definitieve commit `cfec4574e255dd8d871335943b2f26fa49a718bf` is lokaal en op GitHub gesynchroniseerd op branch `product/operating-system-experience-blueprint`. PR #1 is open naar `main` en niet gemerged. De CI-run **Validate pull request** op exact deze commit is geslaagd, met vijf groene controles: Dependency audit, ESLint, Unit tests, Production build en Secret scan. Deze controle is na de commit uitgelezen en niet van de startcommit overgenomen.
