# Upnova — finale end-to-end productacceptatie

11 december 2026. Implementatiecommit: `927699855ccf942ad9455d606d7e2258622e4caa`.

## Eindoordeel

Deze ronde levert concrete productverbeteringen en controleerbaar bewijs, maar **geen volledige productacceptatie**. De vijf echte ingelogde sectorreizen en nieuwe interactieve Nova-analyses zijn niet uitgevoerd: alle normale QA-wachtwoordparen ontbreken en gehoste Mailtrap-aflevering is niet aangetoond. Er is geen omweg via nieuwe accounts, directe wachtwoord- of rechtenwijzigingen, productiegegevens of gesimuleerde live integraties gebruikt.

Wel bewezen: vijf echte publieke Belgische zoekopdrachten leverden 25 bronnen; 1.473 regressietests, 21 terugrollende staging-suites, typecontrole, lint, volledige build en 24 desktop-/mobiele aanmeldgrens- en herlaadcontroles zijn groen. Dit zijn verschillende bewijslagen en geen vervanging voor de echte klantreis.

## Geïmplementeerde verbeteringen

### Onderzoek en Nova

- Nova heeft een expliciete, optionele publieke zoekregio (BE, NL, FR, DE, GB, US). Alleen de publieke query en dat optionele landfilter gaan naar Firecrawl; geen bedrijfsprofiel, documenten of gespreksinhoud.
- Het landfilter en de zoekdatum worden in het bestaande private bronnenregister bewaard. Een filter is geen bewijs dat elke bron geografisch relevant is.
- De bestaande AI-instructie vereist nu expliciet: relevantie en regionale dekking beoordelen, onafhankelijke bronnen vergelijken, ondersteuning of tegenspraak benoemen en bij zwakke/generieke bronnen geen gepersonaliseerd marktonderzoek veinzen. Meerdere pagina's van één organisatie tellen niet als onafhankelijke bevestiging.
- Bestaande metered AI-uitvoering, kredietreservatie, rate limiting, bronregistratie en herstel zonder nieuwe zoekopdracht zijn behouden. **In deze ronde is geen echte nieuwe AI-inference gestart**; AI-paden zijn met mocks getest.

### Feitencorrecties en bronhistoriek

- Een directe correctie in Bedrijfsbrein overschrijft het oorspronkelijke feit niet meer. Ze wordt een nieuwe, niet-bevestigde gebruikerscorrectie met `Customer correction of fact <id>`. De bestaande conflictoplossing bewaart de latere keep/reject-beslissing.
- De basisbewerker behoudt bij een ongewijzigde waarde het oorspronkelijke brontype en de bronverwijzing, ook voor documenten en niet-URL-bronnen. Bij een gewijzigde waarde ontstaat eveneens een gebruikerscorrectie in plaats van een herschreven oorspronkelijke bron.
- Nova ontvangt nu de begrensde oorspronkelijke `source_ref` naast het brontype. Witruimte wordt genormaliseerd en de bestaande contextbegrenzing blijft gelden.
- Dit is veilige correctiebewaring met bestaande opslag, **geen volledige algemene versiegeschiedenis** voor ieder profielveld of fysieke verwijdering. Een dergelijke universele audittrail vereist een apart ontwerp en mogelijk een afzonderlijk goedgekeurde migratie; die is niet uitgevoerd.

### Integraties en product-UX

- Kanaalstatussen verschijnen pas nadat zowel verbindingen als aanvragen succesvol zijn gelezen. Bij een fout zijn bestaande koppelingen/aanvragen expliciet onbekend, met retry; ze lijken niet langer “niet gekoppeld”.
- Integratieaanvragen gebruiken volledige scoped ID-paginering en een dubbelklikbeveiliging. Onvolledige lezingen worden niet als volledig gepresenteerd.
- De technische hub en externe acties hebben retries; actie- en webhookhistoriek onderscheidt leeg van onleesbaar. Webhookmutaties vangen transportfouten gecontroleerd af en een eenmalig geheim verdwijnt alleen na bevestigde intrekking.
- Lege zoekresultaten zijn expliciet. GA4-, Search Console-, HubSpot- en CRM-teksten beschrijven alleen de werkelijk aanwezige functionaliteit.

## Werkelijke broncontrole per sector

Alle vijf zoekopdrachten gebruikten de echte apphelper en Firecrawl met landfilter `BE`. Er zijn uitsluitend zoekfragmenten opgehaald, geen volledige pagina's voor deze vijf sets. Titels en jaartallen zijn geen onafhankelijk bewijs van actualiteit.

| Sector | Resultaat | Kwaliteitsbeoordeling |
|---|---|---|
| Horeca | **5/5 bronnen opgehaald** | Belgische horeca-/foodservicebronnen aangevuld met een Europese brancheorganisatie en algemene trendinformatie. Redelijk relevant; geen Nova-conclusie getest. |
| Fitness/wellness | **5/5 bronnen opgehaald** | Duidelijk betere Belgische dekking, maar één algemene wereldwijde bron en één expliciet irrelevante bron over India. Bewijs dat de filter geen kwaliteitsgarantie is. |
| B2B-software | **5/5 bronnen opgehaald** | Belgische software-/techbronnen plus algemeen kooponderzoek. Funding en accounting zijn niet automatisch algemene B2B-koopeisen; selectie blijft nodig. |
| E-commerce | **5/5 bronnen opgehaald** | Sterkste set: Belgische/Europese e-commerce, consumentenonderzoek en retail. Publicatiedatums en cijfers nog niet onafhankelijk geverifieerd. |
| Lokale dienstverlening | **5/5 bronnen opgehaald** | Belgische lokale zoek- en digitale bronnen, maar mobiele betalingen is zijdelings en mobiele tarieven irrelevant voor de gevraagde klantzoektocht. |

Een afzonderlijke volledige-paginaprobe van één publieke McKinsey-bron toonde een publicatiedatum van 3 november 2026 en Amerikaanse gegevens. Dit bevestigt dat volledige pagina's extra context kunnen geven én dat een Belgisch zoekfilter geen Belgische bewijsvoering garandeert. Die ene probe wordt niet als volledige bronacceptatie van alle sets gepresenteerd.

## Status van de dertien reisstappen

“Gedeeltelijk” betekent: bestaande implementatie en/of gerichte tests zijn bewezen, maar de echte ingelogde handeling niet. “Geblokkeerd” betekent dat de benodigde normale QA-sessie ontbreekt.

| Stap | Status | Bewijs en grens |
|---|---|---|
| 1. Bedrijf toevoegen | Gedeeltelijk | Bestaande onboarding en synthetische persistentie getest; geen bedrijf via normale browserlogin toegevoegd. |
| 2. Bedrijfsinformatie invullen | Gedeeltelijk | Correctie-/brontests en SQL-antwoordopslag groen; geen echte browserbewaring. |
| 3. Documenten toevoegen/analyseren | Gedeeltelijk | Bestaande document- en opslagtests groen; geen ingelogde upload/betaalde extractie. |
| 4. Doelgroep en regio vastleggen | Gedeeltelijk | Sector- en kennisregressies groen; geen echte aanpassing/herlaadronde. |
| 5. Markt/concurrenten onderzoeken | Gedeeltelijk | 25 echte publieke bronnen en kwaliteitsbeoordeling; geen volledige Nova-synthese. |
| 6. Analyse bewaren | Gedeeltelijk | Bronregister in bestaande private betaalde ontvangstbewijzen met mocks getest; geen echte nieuwe AI-bewaarronde. |
| 7. Analyse met Nova bespreken | Geblokkeerd | Geen normale QA-login en geen echte nieuwe AI-inference. |
| 8. Strategie genereren | Geblokkeerd | Bestaande bronkoppeling behouden, maar geen echte strategieaanroep. |
| 9. 90-/180-dagenplan bewaren/openen | Gedeeltelijk | Bestaande planherstel- en SQL-tests groen; geen ingelogde bewaar-/herlaadronde. |
| 10. Initiatieven/projecten aanmaken | Gedeeltelijk | 95 synthetische vijfsector-persistentiecontroles; geen echte browseraanmaak. |
| 11. Campagnes/content voorbereiden | Gedeeltelijk | Bestaande campagne-/content-SQL-tests groen; geen nieuwe browsercampagne of content. |
| 12. Goedkeuring uitvoeren | Gedeeltelijk | Bestaande approvalpolicy-tests groen; geen echte goedkeuringsreis of externe uitvoering. |
| 13. Resultaten/integratiestatus bekijken | Gedeeltelijk | Lees-/foutstates en mapping getest; geen nieuwe echte klantimport of ingelogd dashboard. |

**Volledige reis voor horeca, fitness, B2B-software, e-commerce en lokale dienstverlening: geblokkeerd.** Bewarens, aanpassen, herladen en opnieuw openen in die echte reizen is dus niet als geslaagd gerapporteerd.

## Integraties: echte status zonder schijnverbindingen

| Dienst | Werkelijke situatie in code/test | Niet bewezen / niet aanwezig |
|---|---|---|
| Firecrawl | Gekoppeld; vijf nieuwe echte publieke zoekopdrachten geslaagd. | Geen volledige ingelogde Nova-aanvraag of AI-kwaliteitsacceptatie. |
| GA4 | Bestaande echte read-only `runReport`-implementatie voor maand sessies/key events. | Geen geautoriseerd testaccount/import in deze ronde; geen audience-import. |
| Search Console | Bestaande echte read-only property/search-analyticsimplementatie. | Gebruiker heeft geen geschikte testproperty; geen klantdata of indexatiewijziging getest. |
| HubSpot | Bestaande read-only import van closed-won dealaantallen/-bedragen per maand. | Geen contact-/pijplijnsync of externe CRM-write; geen testaccount/import in deze ronde. |
| Intern CRM | Bestaande echte scoped contacten/deals en conflicttests. | Geen bewijs dat een extern CRM gekoppeld is; geen externe verzending. |
| Google Ads, Meta Ads, LinkedIn Ads | Alleen expliciet gelabelde sandboxsimulatie. | Geen echte advertentie-import, publicatie, budgetwijziging of uitgaven. |
| Mailchimp, WordPress | Alleen expliciet gelabelde sandboxsimulatie. | Geen echte audiences, verzending, website-read of publicatie. |
| LinkedIn organisch, Brevo, Klaviyo | Kanaalregistratie/aanvraagpad. | Geen echte connectorimplementatie of operationele status geclaimd. |
| Make, Zapier, n8n | Bestaand generiek ondertekend inbound-webhookpad voor maandresultaten. | Geen uitgaande workflowconnector of externe actie uitgevoerd. |

## Uitgevoerde verificatie

| Controle | Resultaat | Betekenis |
|---|---|---|
| Volledige regressie | **218 bestanden / 1.473 tests groen** | Unit-, component- en servertests; geen volledige browser-E2E. |
| Staging SQL | **21/21 suites groen**, 147 tabellen ongewijzigd, `authMutations=0` | Volledige rollback; waaronder RLS, opslag, plannen, goedkeuringen, content, AI-accounting en 95 synthetische sectorcontroles. |
| Typecontrole | **Groen** | `oj typecheck -b --noEmit`. |
| Lint | **0 fouten / 58 waarschuwingen** | Waarschuwingen niet als opgelost gepresenteerd. |
| Build | **Groen** | Volledige `bun run build`; geen deployment. |
| Opmaak/diff | **Groen** | Vaste formatter en `git diff --check`. |
| Browser | **24/24 groen**, 1280×1800 en 390×844 | Twaalf routes, cookiekeuze en herladen aan de aanmeldgrens; geen paginafouten, overloop of auth-POST. Geen ingelogde schermacceptatie. |
| Commerciële runner | **Correct geblokkeerd** | Zes ontbrekende QA-email/wachtwoordparen; geen login of netwerkomweg. |
| Publieke bronnen | **5/5 queries, 25 bronnen** | Echte providercalls; geen AI-inference of bewijs van bronwaarheid. |

## GitHub en commits

- Implementatie: `927699855ccf942ad9455d606d7e2258622e4caa`.
- Bij de directe controle was deze exacte commit **nog niet gesynchroniseerd** en had hij **geen eigen CI-run**. GitHub wees toen naar een andere head (`71c2967`); die is niet als bewijs voor de lokale implementatie gebruikt.
- Branch: `product/operating-system-experience-blueprint`; PR #1 blijft open naar `main`. Geen merge, push, publicatie of deployment door de agent.
- De documentatiecommit en laatste synchronisatie-/CI-status worden in de slotmelding afzonderlijk vermeld.

## Exacte resterende stappen naar een gecontroleerde lancering

1. **Staging-e-mail door eigenaar voltooien:** in uitsluitend de afzonderlijke staging-authomgeving Mailtrap Email Testing Sandbox SMTP-host, poort, gebruikersnaam, wachtwoord en afzender instellen; forwarding/relay uit; alleen de staging-`/reset-password`-terugkeer-URL toelaten. Geen Mailtrap live sending en geen productiewijziging.
2. **Echte gehoste aflevering bewijzen:** één herstelmail voor een bestaand expliciet gemarkeerd QA-account moet in de Mailtrap Sandbox verschijnen. Geen herstellink, token of credential in bewijs. Daarna normale login, logout en sessievernieuwing testen.
3. **Normale QA-credentials veilig beschikbaar stellen:** bestaande omgevingsvariabelen voor HORECA, FITNESS, B2B_SOFTWARE, LOCAL_SERVICES en WEBSHOP; de bestaande uitgebreide runner vereist ook BEAUTY. Geen nieuwe accounts of directe databasecredentialwrites.
4. **Vijf echte reizen opnieuw uitvoeren:** dertien stappen per sector, desktop en mobiel, met bewaren, aanpassen, herladen en opnieuw openen. Resultaat per stap opnieuw als geslaagd/gedeeltelijk/geblokkeerd registreren.
5. **Echte AI-kwaliteit accepteren:** per sector echte Nova-analyse en strategie starten; bronrelevantie, regio, publicatiedatum, ondersteuning/tegenspraak, conclusies, budgetten, KPI's en bedrijfskennis beoordelen. Algemeen advies zonder voldoende bewijs moet zichtbaar als onvoldoende onderbouwd worden gemarkeerd.
6. **Alleen toegestane testintegraties verifiëren:** aparte testaccounts en een geverifieerde testproperty gebruiken. Simulatie nooit als live uitvoering rekenen; geen externe writes zonder aparte toestemming.
7. **Exacte CI afdwingen:** nadat platformsynchronisatie de uiteindelijke commits op GitHub zet, moeten dependency audit, unittests, ESLint, production build en secret scan op die exacte commits groen zijn.
8. **Pas daarna een beperkte pilot overwegen:** alleen na geslaagde echte klantreizen en met afzonderlijke expliciete toestemming voor publicatie/merge/deployment.

## Veiligheidsgrenzen

Geen migraties, productieacties of productiegegevens, externe verzendingen, advertentie-uitgaven, betalingen, nieuwe accounts, wachtwoordhashes, rolwijzigingen, DNS, merge, publicatie of deployment uitgevoerd. Publieke providerzoekopdrachten en de bestaande terugrollende stagingtests zijn de enige externe/testacties in dit bewijs.

## Bewijsbestanden

Tijdelijke bewijsmap: `/tmp/upnova-final-acceptance/` met regressie, lint, build, typecontrole, bronresultaten, QA-readiness, commerciële dry run en stagingregressie. Browserbewijs: `/tmp/browser/upnova-final-acceptance/` met resultaten, runner en schermafbeeldingen. Tijdelijke bestanden zijn geen blijvende productopslag; dit rapport bevat de conclusies en grenzen.
