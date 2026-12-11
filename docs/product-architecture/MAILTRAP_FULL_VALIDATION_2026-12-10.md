# Upnova — volledig stagingvalidatierapport

Datum: 10 december 2026. Uitgangscommit: `37dbf18`. Branch: `product/operating-system-experience-blueprint`.

## Eindoordeel

Alle nu veilig en zelfstandig uitvoerbare controles zijn uitgevoerd. De interne regressie is groen. **De echte gehoste auth-mailflow en ingelogde schrijfreis zijn niet geslaagd aangetoond en blijven geblokkeerd.** Opgeslagen Mailtrap-gegevens zijn geen configuratie van de authprovider en geen afleveringsbewijs. Geen fictieve resultaten of gemaakte sessies gebruikt.

## Wat daadwerkelijk is uitgevoerd

| Controle | Resultaat | Bewijs en beperking |
| --- | --- | --- |
| Stagingidentiteit en QA-inventaris | Geslaagd, alleen-lezen | Bestaande targetguard en in-database stagingmarker; acht expliciet gemarkeerde QA-accounts, alle acht bevestigd |
| Authinstellingen | Gedeeltelijk | Publieke instellingen: e-mailaanmelding aan, automatische bevestiging uit; geen inzage in SMTP-configuratie |
| Secrets | Opgeslagen | Zes staging SMTP-/afzendervariabelen aanwezig; waarden niet gepubliceerd, gelogd of in bron opgeslagen |
| Rechtstreekse Mailtrap-preflight | Niet geslaagd | Beveiligde verbinding/authenticatie niet bevestigd; geen bericht verzonden. Details weggelaten om secretgegevens niet te onthullen. Geen conclusie dat credentials fout zijn |
| Provider-SMTP-configuratie | Geblokkeerd | Geen stagingbeheerverbinding; eerder voorgestelde connector niet goedgekeurd, niet opnieuw aangevraagd of omzeild |
| Gehoste authmail in sandbox | Geblokkeerd | Geen bewezen providerconfiguratie, forwardingstatus of afgeschermde inboxinzage; geen echte auth-POST uitgevoerd |
| Wachtwoordherstel | Gesimuleerd geslaagd, echt geblokkeerd | Desktop 1280×1800 en mobiel 390×844: 503, wachtende aanvraag zonder dubbele Enter-submit, netwerkfout met behoud invoer, 401 en ongeldige herstellink. Tien checks; acht onderschepte POSTs, nul echte POSTs |
| Afgeschermde schermen + herladen | Geslaagd voor uitgelogde grens | Acht schermen op beide formaten: onboarding, profiel, documenten, doelen, analyse, projecten, campagnes, goedkeuringen. Zestien checks; loginpagina blijft na herladen, stagingmelding zichtbaar, geen pageerrors/overflow. Geen ingelogde reis |
| Bestaande fase-6 SQL-regressie | 21/21 groen | Rollback op afzonderlijke staging; 147 public/auth-tabellen vóór/na gelijk; authMutations=0. Inclusief RLS, kenniscontext, plannen, goedkeuringen, documentenopslag, AI-credit-/herstelregels en synthetische sectoropslag |
| Volledige unitregressie | 1.406/1.406 groen | 208 testbestanden, maximaal twee workers, exit 0 |
| Python-URL-veiligheid | 4/4 groen | Correcte zelfstandige testaanroep; eerste module-aanroep had importfout en telt niet als geslaagde test |
| Lint | Geslaagd met waarschuwingen | 0 fouten, 59 bestaande waarschuwingen |
| Platformtypecontrole | Build OK | Nieuwste controle na wijziging herstelrunner; geen afzonderlijke volledige build lokaal in deze ronde |

De eerste browserrun werd door het cookiedialoog geblokkeerd. De behouden runner maakt nu eerst de echte keuze “Alles weigeren”; de gewijzigde runner is opnieuw uitgevoerd op desktop en mobiel en slaagt. Geen appgedrag gewijzigd en geen cookiebescherming omzeild.

## Echte gebruikersreis: status per stap

| Gebruikersstap | Status | Wat nog niet bewezen is |
| --- | --- | --- |
| Normaal wachtwoord herstellen bestaand QA-account | Geblokkeerd | Echte provideraflevering en eenmalige link gebruiken in de normale app |
| Login, logout, sessievernieuwing | Geblokkeerd | Normale QA-credentials/sessie ontbreken; geen tokens vervaardigd |
| Onboarding en bedrijfsgegevens bewaren | Gedeeltelijk | Interne/rollbacktests groen; echte ingelogde invoer en behoud na herladen niet uitgevoerd |
| Bedrijfsbrein aanpassen en bevestigen | Gedeeltelijk | Interne/rollbacktests groen; echte bevestiging en heropening niet uitgevoerd |
| Document uploaden en analyseren | Gedeeltelijk | Interne opslag-/contexttests groen; echte upload, analyse en kennisoverdracht niet uitgevoerd |
| Doelgroep en regio aanvullen | Gedeeltelijk | Code en interne tests beschikbaar; echte bewaring/herladen niet uitgevoerd |
| Nova met opgeslagen bedrijfskennis | Gedeeltelijk | Context-/accountingtests groen; geen echte modelaanroep of inhoudelijke beoordeling |
| Strategie genereren, bewaren, heropenen | Gedeeltelijk | Interne hersteltests groen; geen echte betaalde generatie of ingelogde heropening |
| Groeiplan controleren, project maken | Gedeeltelijk | Rollback-/synthetische tests groen; geen browser-schrijfjourney |
| Campagne voorbereiden en goedkeuren | Gedeeltelijk | Rollbacktests groen; geen echte ingelogde beslissing of externe uitvoering |

Een groene interne test is niet gelijk aan een geslaagde gebruikersreis. Uitgelogd herladen bewijst geen behoud van geschreven gegevens of beschikbaarheid in Nova.

## GitHub, commits en CI

- `37dbf18` exact gesynchroniseerd op GitHub; PR #1 open naar main, niet gemerged.
- Alle vijf checks op exact `37dbf18` success: Dependency audit, Secret scan, Production build, ESLint en Unit tests.
- Platformcommits `a34df08` (“Mailtrap sandbox ingesteld”) en `50d59ef` (“Mailtrap-staging geconfigureerd”) wijzigen uitsluitend roadmaptekst. Hun namen bewijzen geen provider-SMTP-configuratie.
- Deze ronde bewaart de cookiekeuze-correctie in de bestaande herstelrunner plus dit rapport en de actuele roadmap. CI op de nieuwe afrondingscommit moet afzonderlijk na synchronisatie worden gelezen; vijf eerdere groene checks gelden niet voor die nieuwe commit.

## Security en productiegrenzen

Opgehaalde scans bevatten geen bevindingen. Alleen app_mcp is actueel; deep security, app_mcp_deep, database- en supply-chain-scans zijn verouderd. Daarom geen algemene verklaring “security volledig groen”. Er is geen nieuwe brede scan gestart die buiten de geïsoleerde stagingopdracht zou vallen.

Productie-authenticatie, productie-mailconfiguratie en productiegegevens zijn in deze ronde niet aangeroepen of gewijzigd. Geen onafhankelijke voor/na-snapshot van productie genomen: ongewijzigd handelen is wel bewezen door de uitgevoerde acties, identiteit van instellingen niet afzonderlijk vergeleken. Geen accounts aangemaakt, hashes of rechten direct gewijzigd, migraties toegepast, externe campagnes uitgevoerd, betalingen gedaan, DNS aangepast, merge of deployment gedaan.

De projectcontext vermeldt nu `https://upnova.be` en `https://www.upnova.be` als live domeinen. De eerdere blokkade “DNS nog niet live” wordt niet herhaald. Deze domeinen zijn geen stagingadres en zijn niet gebruikt voor tests; domeinstatus is in deze ronde niet onafhankelijk via DNS/HTTP onderzocht.

## Exacte resterende toegang en instellingen

1. Staging-authconfiguratie door eigenaar instellen of een afgeschermde staging-only beheerverbinding beschikbaar maken. Vereist: lezen en wijzigen van authconfiguratie uitsluitend voor de testomgeving; geen algemeen token met productietoegang. De eerdere geweigerde connector wordt niet opnieuw gemaakt.
2. In staging: sandbox SMTP-host, poort, gebruiker, wachtwoord, afzenderadres en afzendernaam; uitsluitend Email Testing, nooit Email Sending. Niets aan productie wijzigen.
3. Sandboxforwarding naar echte ontvangers uitschakelen en beperkte inboxinzage regelen; SMTP-login alleen kan dit niet bewijzen. Voor geautomatiseerd bewijs is afzonderlijke leesinzage in sandboxberichten nodig, SMTP-credentials geven dat niet.
4. Toegestane herstelterugkeer naar de stagingapp controleren. De huidige app gebruikt `/reset-password`; lokale staging is `http://127.0.0.1:8091`. Die link werkt uitsluitend in de sandboxbrowser, niet als algemene gebruikers-URL. Geen productie-URL als alternatief gebruiken.
5. Eén echte herstelmail voor een opnieuw gecontroleerd gemarkeerd QA-account aanvragen. Bewijs: providerstatus plus ontvangen sandboxbericht (tijd, type en veilig afgeschermde identiteit), nooit herstellink, code, token of credentials in rapport/screenshot.
6. Een nieuw normaal QA-wachtwoord via de herstelpagina kiezen en alleen veilig voor stagingtests beschikbaar maken. Daarna login/logout/sessievernieuwing controleren zonder tokens in bewijs.
7. Echte fictieve QA-schrijfjourneys op beide formaten uitvoeren; opnieuw openen en herladen, opgeslagen facts/documents terugzien in Nova, geen externe acties. Pas dan stappen op “echt geslaagd” zetten.
8. Exacte CI op de afrondingscommit groen bevestigen; resterende securityacceptatie afzonderlijk afronden. Geen merge of lancering binnen deze opdracht.

## Bewijsopslag

Tijdelijke bewijzen onder `/tmp/upnova-final-validation/`: readiness.json, smtp/results.json, sql-regression.txt, unit-tests.txt, lint.txt, python-tests.txt, browser-recovery.txt, browser-kept-runner.txt, browser-gates.txt en github-verified.txt. Browser-JSON en screenshots onder `/tmp/browser/upnova-final-auth/`, `/tmp/browser/p6-auth-faults/` en `/tmp/browser/upnova-final-gates/`. Geen credentials of echte herstellinks in die resultaten. /tmp is tijdelijk; dit rapport bewaart de gecontroleerde resultaten permanent.

## Conclusie richting gecontroleerde lancering

De interne basis en veilige schermgrenzen zijn aantoonbaar sterk. Upnova is **nog niet aantoonbaar klaar voor eerste gecontroleerde gebruikers**, omdat echte provideraflevering en de normale ingelogde schrijfreis ontbreken. Geen verdere architectuur of grote feature nodig om de huidige blokkade te verklaren: eerst de afzonderlijke stagingmail- en QA-toegang afronden, daarna de echte acceptatie.
