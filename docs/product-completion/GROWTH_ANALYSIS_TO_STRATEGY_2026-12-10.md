# Eerste groeianalyse naar doelstrategie — concrete productstap

## Wat is gebouwd

De bestaande stroom is verbonden zonder nieuwe AI-pagina, parallelle opslag, migratie of engine:

1. **Bedrijfsbrein → sectoronderzoek → Nova.** De vijf bestaande sectorperspectieven blijven de bewerkbare vraag voorbereiden. De bestaande echte Nova-aanvraag krijgt nu een gedeelde onderzoeksregel: per belangrijk inzicht vaststelling, bron/herkomst, betrouwbaarheid/beperkingen, commerciële betekenis, groeikans en vervolgstap. Vervolgens maximaal drie prioriteiten met doelgroepen, kanalen, budgetonderbouwing, KPI's en ontbrekende baselines. De instructie is geen bewijs dat ieder werkelijk modelantwoord aan deze kwaliteit voldoet.
2. **Nova → doelstrategie.** Ieder bewaard Nova-antwoord heeft een expliciete actie “Gebruik deze analyse voor een groeistrategie”. Die opent de bestaande doelomgeving met uitsluitend de exacte bericht-ID, nooit met gekopieerde private inhoud in de URL.
3. **Doel kiezen → expliciet genereren.** De bestaande strategiebediening opent bij de geselecteerde bron. De gebruiker kiest een doel en een horizon, en start zelf de aanvraag. Tonen, kiezen of navigeren veroorzaakt geen AI-uitvoering. Een duidelijke melding legt uit dat de analyse AI-advies is en bestaande bewaarde strategieën ongewijzigd blijven. De bron kan worden losgelaten.
4. **Broncontrole vóór credits/AI.** Het exacte assistant-bericht wordt als metadata gezocht onder organisatie-RLS; vervolgens moet zijn gesprek bij de actieve organisatie, werkruimte én gebruiker horen. Pas daarna wordt inhoud gelezen. Geen vervanging door “het nieuwste” antwoord. Leesfouten, andere gebruikers/werkruimtes, ontbrekende bronnen en user-berichten worden geweigerd. Een excerpt van maximaal 6.000 tekens meldt weggelaten tekst.
5. **Bewaarde aanvraag → bestaande strategie → groeiplan.** De bericht-ID zit in de bestaande onveranderlijke strategieaanvraag. De server leest opnieuw de actuele gedeelde bedrijfskennis, doel en budget; de analyse wordt afzonderlijk via `quoteUntrusted` aangeboden als AI-advies. De strategie-instructie vraagt de vertaalslag te onderbouwen en conflicten/achterhaalde aannames te signaleren. Onbevestigde analyseclaims mogen niet naar `evidence.facts`. Bestaande betaalde herstel- en duplicaatbeveiliging blijven behouden.
6. **90/180 dagen.** De bestaande strategievelden, planbewerking, bewaring en conceptplan blijven gebruikt: acties, soort initiatief/project/taak, week, afhankelijkheden, budget, specialist, KPI's, risico's en hypotheses. Geen automatische goedkeuring of externe uitvoering. Beide horizonwaarden en bron-ID zijn in componenttests gecontroleerd.

Nederlands, Engels en Frans; bestaande visuele identiteit en navigatie behouden. De analysepagina benoemt vooraf dat live webonderzoek niet met dit gesprek verbonden is.

## Wat werkelijk met AI en externe bronnen werkt

| Onderdeel | Status van deze stap | Bewijsgrens |
|---|---|---|
| Nova AI-uitvoering | Bestaand metered pad hergebruikt, instructies uitgebreid | Geen echte aanvraag uitgevoerd in deze stap |
| Zes inzichtvelden en strategische onderbouwing | In de echte Nova-instructie aangesloten | Geen echte modeloutput beoordeeld; dit is nog geen AI-kwaliteitsacceptatie |
| Nova-analyse als doelstrategiebron | Geïmplementeerd en in gerichte tests gecontroleerd | Private bronlezing en expliciete generatie met mocks, geen echte betaalde keten |
| 90- en 180-dagenkeuze | Beide expliciete aanvraagwaarden getest | Geen nieuw echt plan aangemaakt of heropend via een ingelogde browser |
| Vijf sectorperspectieven | Vijf bestaande fixtures groen | Fixtures, geen echte sectoronderzoeksresultaten |
| Website-/document-/concurrentiegegevens | Bestaande contextlezers behouden | Aangeleverde/gekoppelde bronrecords, geen actuele onafhankelijke marktverificatie in deze stap |
| Live externe web-/marktresearch | Niet aangesloten op Nova | Geen beschikbare app-zoekprovider aangetoond; geen tool gebruikt om een app-integratie te simuleren |
| Volledige ingelogde klantreis | Geblokkeerd voor acceptatie | Normale gemarkeerde staging-QA-credentials ontbreken; geen account- of sessieomweg toegepast |

## Controles

- Gerichte tests: private parent-toegang vóór inhoud, exacte bron-ID, cross-org/workspace/userweigering, leesfouten, lege/ontbrekende en verkeerde berichtrollen, 6.000-tekengrens, expliciete 90/180-dagenaanvragen, bestaande betaalde-resultaatherstel, business-contextisolatie en vijf sectorfixtures.
- Definitieve volledige regressie: 213 testbestanden / 1.433 tests groen. Vijf sectorfixtures en beide 90/180-dagenaanvragen zijn fixtures/mocks, geen echte AI-resultaten.
- Typecontrole: meest recente platformmelding na de bronwijzigingen `build OK`.
- Lint: 0 fouten, 59 bestaande waarschuwingen; formatter groen.
- Volledige applicatie-build: geslaagd, zonder deployment.
- Browser: desktop 1280×1800 en mobiel 390×844, analyse → doelbron-URL → Nova → herladen blijven aan de correcte aanmeldgrens, zonder pageerrors of horizontale overflow. De ingelogde analyse/bronknop is niet getest. De lokale `/cdn-cgi/trace` geeft 404; bestaande toestemmingscode behandelt dat veilig als onzeker. Geen foutloze-consoleclaim.
- Het previewlog bevat daarnaast een eerdere melding over dubbele React-keys op 21:50:23; niet aan deze nieuwe bronkoppeling toegeschreven of als opgelost voorgesteld.

## GitHub en grenzen

Start-HEAD `4f2e1727d756b4403c302cf1ed532621e0e9a8e6` is gesynchroniseerd op branch `product/operating-system-experience-blueprint`. PR #1 naar main is open. Alle vijf CI-jobs voor die commit zijn geslaagd: Production build, ESLint, Unit tests, Dependency audit, Secret scan. De nieuwe commit wordt afzonderlijk gecontroleerd; vorige groene CI bewijst die niet.

Geen modellen, providertransport, outputlimieten of creditregels gewijzigd. Alle AI blijft via `meteredGenerate`. Geen nieuwe accounts, wachtwoord-/rechtenwijzigingen, migraties, beschermde-omgevingswrites, productieacties, externe verzendingen/publicaties, betalingen, merge of deployment.

## Nog nodig voor het gevraagde eindresultaat

Een normale bestaande gemarkeerde staging-QA-aanmelding, toegestane echte AI-uitvoering en bruikbare bevestigde sectorgegevens zijn nodig om de vijf sectoren werkelijk te analyseren, bronkwaliteit te beoordelen en de strategie/planbewaring na herladen aan te tonen. Voor actueel extern markt-/concurrentieonderzoek is bovendien een echte toegestane onderzoeksverbinding nodig; die is niet door prompttekst vervangen. De eerste werkende end-to-end groeianalyse is dus **nog niet aangetoond**. Wel is de ontbrekende productkoppeling nu geïmplementeerd en onder lokale tests gecontroleerd.
