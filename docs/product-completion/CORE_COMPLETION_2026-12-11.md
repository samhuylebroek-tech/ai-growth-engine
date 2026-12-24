# Upnova — centrale productafronding en bewijsrapport

11 december 2026. Implementatiecommit: `903912d6811ec76537ecedd445f17ef74026cd28`.

## Eindoordeel

De ontbrekende publieke onderzoeksverbinding is daadwerkelijk toegevoegd aan de bestaande Nova-uitvoering. De verbinding haalt echte bronnen op, bewaart hun herkomst bij de betaalde analyse en houdt de bestaande overgang naar doelstrategie en 90-/180-dagenplan intact. Gespreksherstel en gedeelde verversing verbinden de bestaande onderdelen beter.

**De volledige centrale productervaring is nog niet als functioneel klaar opgeleverd.** De ingelogde vijfsectorreis, echte AI-antwoordkwaliteit, planbewaring, documentextractie en campagnegoedkeuring zijn in deze ronde niet end-to-end bewezen. Daarvoor ontbreekt normale staging-QA-toegang. Ook zijn niet alle gevraagde marketingintegraties operationeel bewezen. De broncontroles en regressietests hieronder zijn geen vervanging voor die acceptatie.

## Wat concreet is uitgevoerd

### Bedrijfsbrein en dezelfde actuele kennis

- Tegenstrijdige bevestigde feiten in een onderzoeksonderwerp tonen nu **Nakijken**, met een uitleg en de bestaande link naar Bedrijfsbrein. Geen waarde wordt stilzwijgend gekozen.
- Nova's zichtbare kennisoverzicht leest feiten volledig in begrensde, organisatie-/werkruimtegebonden ID-pagina's. Een onvolledige of mislukte lezing verschijnt niet als “geen feiten”.
- Profiel- en documentwijzigingen verversen ook de gedeelde groeiketen en Nova-context. Planbeslissingen, initiatiefwerk, uitvoeringswijzigingen en resultaatwijzigingen verversen dezelfde lezingen.
- Bestaande bevestiging, documentenopslag, extractie, rechten en kennislezers zijn hergebruikt. Er is geen tweede bedrijfskennisopslag gemaakt.

### Echt publiek onderzoek verbonden met Nova

- Firecrawl is via de beveiligde verbindingsprocedure gekoppeld. De echte appcredentialcontrole op een alleen-lezen providerendpoint gaf HTTP 200.
- Nova heeft **Publiek webonderzoek toevoegen** en een afzonderlijke publieke zoekopdracht. Niets zoekt automatisch bij een paginaweergave, sectorkeuze of gesprekherstel.
- Alleen die expliciete zoekopdracht gaat naar Firecrawl: geen bedrijfsprofiel, documenten, gesprekshistoriek, uitvoeringsrecords of klantgegevens.
- Eerst worden gebruiker, organisatie, werkruimte, plan en bestaande aanvraagidentiteit gecontroleerd. Alleen een nieuw geclaimde aanvraag mag zoeken; daarna geldt de bestaande websitecontrolelimiet. Herstel herhaalt geen zoekopdracht of AI-aanroep.
- Maximaal vijf veilige HTTPS-bronnen, begrensde titels/fragmenten en een begrensd antwoord worden verwerkt. De app ontvangt **zoekfragmenten**, geen gelezen volledige pagina's of onafhankelijk geverifieerde marktfeiten.
- De modelinstructie vraagt bevinding, herkomst, betrouwbaarheid/beperkingen, commerciële betekenis, groeikans en vervolgstap; daarna prioriteiten, doelgroep-/kanaalkeuzes, budgetonderbouwing en KPI's. Deze instructie is nog geen bewijs van de kwaliteit van echte AI-antwoorden.
- Een serveropgesteld bronnenregister wordt vóór verdere bewaring toegevoegd aan het private betaalde ontvangstbewijs en vervolgens aan het gesprek. Zo blijft het beschikbaar bij herstel. De zoekdatum wordt niet voorgesteld als publicatiedatum.
- Een expliciet gekozen analyse blijft de bestaande private bron voor een doelstrategie. Wanneer een lang antwoord wordt ingekort, blijft het begrensde bronnenregister behouden. Een strategie voert daarbij geen nieuwe zoekopdracht uit en promoveert AI-advies niet tot bedrijfsfeit.
- Een providerfout stopt het onderzoek: geen stille terugval naar verzonnen bronnen, AI-only onderzoek of een tweede automatische aanvraag. Privacy-, bron- en kosteninformatie staat in Nederlands, Engels en Frans.
- Bestaande AI-modellen, outputlimieten en transport zijn niet vervangen; de bestaande krediet- en uitvoeringscontrole blijft gebruikt.

### Nova, groeiplan, uitvoering en resultaten als keten

- De geselecteerde Nova-conversatie staat in de URL. Een geldig gesprek kan bij herladen opnieuw worden gelezen; berichten worden pas gelezen nadat hun private oudergesprek bij dezelfde organisatie, werkruimte en gebruiker is aangetoond.
- Bij een bedrijfswissel wordt de selectie gewist. Een oud in-flight antwoord opent niet alsnog in het andere bedrijf. Gespreks- en berichtcachekeys bevatten de actieve scope en gebruiker.
- De bestaande bronkeuze → doel → strategie → 90-/180-dagenplan → initiatiefwerk is behouden, met aanvullende gedeelde verversing.
- De open groeiketen wacht op metingen en toont leesfouten als fouten, niet als ontbrekende resultaten. Een historisch geregistreerd resultaat wordt uitdrukkelijk niet gelijkgesteld aan een resultaat voor de huidige periode.
- Geen taak of goedkeuring wordt bewijs van externe uitvoering. Er zijn geen campagnes gepubliceerd, boodschappen verstuurd, budgetten uitgegeven of nieuwe externe uitvoerders toegevoegd.

## Werkelijk uitgevoerde controles

| Controle | Resultaat | Bewijsgrens |
|---|---|---|
| Volledige regressie | **217 testbestanden, 1.464 tests groen** | Unit-/component-/servertests; veel diensten zijn gemockt. Geen volledige gebruikersreis. |
| Publieke sectorbronophaling | **5/5 zoekopdrachten geslaagd, 25 bronnen** | Echte apphelper en echte Firecrawl-antwoorden; geen AI-uitvoering of ingelogde aanvraag. |
| Appcredentialcontrole | **HTTP 200** | Alleen credentialtransport naar de gekoppelde provider; geen balans of plan als gebruikerssaldo geïnterpreteerd. |
| Typecontrole | **Nieuwste platformcontrole: build OK** | Types, niet de gedragsacceptatie van ieder scherm. |
| Volledige applicatiecompilatie | **Geslaagd, exit 0** | `bun run build`; geen deployment. |
| Codekwaliteit | **0 fouten, 58 waarschuwingen** | De waarschuwingen zijn niet als weggewerkt voorgesteld. |
| Opmaak en wijzigingscontrole | **Geslaagd** | Formatter en `git diff --check`. |
| Desktop/mobiel | **20 bestemmings-/herlaadcontroles geslaagd**, 1280×1800 en 390×844 | Alles eindigt aan de aanmeldgrens. Geen ingelogde scherm-/schrijfacceptatie. |
| Staging-QA-inventaris | **8 bestaande gemarkeerde en bevestigde accounts**, alleen gelezen | Geen normale QA-wachtwoorden of staging-mailbeheertoegang beschikbaar. Geen auth-POST verstuurd. |

De gerichte tests controleren onder meer: toestemming voor publiek zoeken; aparte query zonder private context; onveilige of dubbele bron-URLs; geen bronnen verzinnen bij nul resultaten; providerfouten zonder automatische herhaling; toegangsweigering vóór zoeken; aanvraagherstel zonder zoeken/inference; bronnen in het private betaalde ontvangstbewijs; behoud van bronverwijzingen bij lange strategiebronnen; beide bestaande planhorizonten; geldig/ongeldig gesprek-ID; bedrijfswissel tijdens een antwoord; tegenstrijdige feiten; gedeelde verversing; mislukte/pending metingen.

De browserconsole meldde lokaal HTTP 404 voor `/cdn-cgi/trace`. Dit is de regiocontrole voor cookiekeuze; de gelezen afhandeling vereist bij een mislukte controle juist toestemming. Geen paginafouten of horizontale overloop gezien. Dit is geen bewijs voor het gedrag van die hostfunctie na publicatie.

## Status van de dertien gevraagde reisstappen

“Gedeeltelijk” betekent: bestaande functionaliteit en/of deze ronde technisch gecontroleerd, maar de volledige ingelogde handeling niet aangetoond. Geen van de dertien stappen is hier als volledig end-to-end geslaagd aangemerkt.

| Stap | Status | Concreet bewijs / ontbrekend bewijs |
|---|---|---|
| 1. Bedrijf toevoegen | Gedeeltelijk | Bestaande onboarding behouden; geen nieuw bedrijf ingelogd toegevoegd. |
| 2. Bedrijfskennis aanvullen | Gedeeltelijk | Complete kennislezing, conflictuitleg en gedeelde verversing getest; geen echte bewaar-/bevestigingsreis. |
| 3. Document toevoegen en analyseren | Gedeeltelijk | Bestaande opslag/extractie en verversing behouden; geen geauthenticeerde upload of betaalde extractie uitgevoerd. |
| 4. Doelgroep en regio bepalen | Gedeeltelijk | Vijf sectorperspectieven en bevestigde basis getest; geen echte aanvulling/herlaadtest met account. |
| 5. Markt en concurrentie onderzoeken | Gedeeltelijk | Publieke bronophaling 5/5 echt geslaagd; relevantie, regionale dekking en echte Nova-synthese niet geaccepteerd. |
| 6. Analyse bewaren | Gedeeltelijk | Serverbewaring van bronnen bij bestaande private betaalde/gespreksontvangstbewijzen met mocks getest; geen echte bewaarronde. |
| 7. Inzichten bespreken met Nova | Gedeeltelijk | Gesprek-ID, private scope, herstel en bedrijfswissel getest; geen echt interactief AI-gesprek. |
| 8. Strategie genereren | Gedeeltelijk | Geselecteerde analysebron en actuele context behouden; geen echte strategieaanroep. |
| 9. Groeiplan bewaren en opnieuw openen | Gedeeltelijk | Bestaande 90-/180-dagenaanvragen, herstel en verversing getest; geen ingelogde bewaarronde. |
| 10. Initiatieven/projecten aanmaken | Gedeeltelijk | Bestaande omzetting en gedeelde verversing behouden; geen echte aanmaak. Losse taken zijn niet zonder ondersteunde relatie als doelwerk geclaimd. |
| 11. Campagnes/content voorbereiden | Gedeeltelijk | Bestaande omgeving behouden; geen nieuwe campagnes of content met een account gemaakt. |
| 12. Goedkeuren zonder uitvoering | Gedeeltelijk | Bestaande beslisgrenzen behouden; geen echte goedkeuringsreis uitgevoerd. |
| 13. Resultaten/integratiestatus bekijken | Gedeeltelijk | Leesfout-/laadtoestanden en historische resultaatlabeling getest; geen echte geïmporteerde meetgegevens of ingelogde dashboardacceptatie. |

**Volledige vijfsectorgebruikersreis: geblokkeerd voor acceptatie.** De bestaande commerciële browserrunner leest schermen na normale login; die is geen reeds uitgevoerde volledige schrijfrunner. Fixtures en vijf zoekopdrachten zijn niet als vijf ondernemingen met volledige AI-reis geteld.

## Integraties en externe configuratie

| Dienst | Actuele bevestigde situatie | Wat nog nodig is |
|---|---|---|
| Firecrawl | Gekoppeld; echte publieke bronophaling geslaagd. Server-only ook in de staging-allowlist. | Normale staginglogin om de complete Nova-aanvraag en bewaring te testen. Bronkwaliteit en dekking moeten per analyse worden beoordeeld. |
| Google Search Console | Een toegankelijke workspaceverbinding bestaat, maar is niet met dit project gekoppeld. | Eigenaar moet een veilige testproperty aanwijzen; vraagkaart staat open. Geen echte klantproperty gelezen of opnieuw geautoriseerd. Een beschikbare verbinding is nog geen operationeel Resultaten-scherm. |
| Stripe | De verbindingsinventaris toont een gekoppelde sandboxverbinding. | In deze ronde geen betaling of webhooktest; geen claim van actuele betalingsacceptatie. Testmodus behouden. |
| Mailtrap Sandbox / stagingauth | Eerdere veilige SMTP-invoer is geen bewijs van configuratie of aflevering. Geen beheertoegang in deze ronde. | SMTP instellen in uitsluitend de afzonderlijke stagingauth-omgeving en echte sandboxaflevering bewijzen; daarna normaal herstel. |
| GA4, Google Ads, Meta, LinkedIn, CRM en e-mailmarketing | Bestaande registraties/lezers/testmogelijkheden zijn niet als operationele live integraties bewezen. | Alleen toegestane testaccounts en bronnen koppelen, de bestaande lezer/import toetsen, en expliciete toestemming vóór enige externe uitvoering. |

Firecrawl gebruikt Lovable-credits (4 per 1.000 Firecrawl-credits, 2 op Business), naast de bestaande Nova-AI-credits. In deze ronde is geen fictief gebruikerssaldo, exact kredietverbruik of nieuw tarief berekend.

## Resterende blokkades en exacte veilige vervolgstappen

1. **Normale staging-QA-login.** Bestaande gemarkeerde accounts moeten via normaal herstel of normale aanmelding toegankelijk worden. Credentials uitsluitend in veilige omgevingsvariabelen, nooit in chat, broncode of bewijs. De bestaande runner verwacht `STAGING_BASE_URL` en `QA_HORECA_EMAIL/PASSWORD`, `QA_FITNESS_EMAIL/PASSWORD`, `QA_B2B_SOFTWARE_EMAIL/PASSWORD`, `QA_LOCAL_SERVICES_EMAIL/PASSWORD`, `QA_WEBSHOP_EMAIL/PASSWORD` (de bestaande extra beautyreis heeft eigen QA-invoer). Geen accounts creëren, rollen wijzigen of hashes aanpassen.
2. **Staging-mail.** De eigenaar kan de afzonderlijke stagingauth-instellingen beheren; dat is nog geen agenttoegang. Daar uitsluitend Mailtrap **Email Testing Sandbox** SMTP-host, poort, gebruikersnaam, wachtwoord en afzender instellen, forwarding uitlaten en de staging-`/reset-password`-terugkeer-URL toelaten. Alternatief: afzonderlijk goedgekeurde, tot staging beperkte beheertoegang leveren. De eerder geweigerde koppeling is niet opnieuw aangevraagd of omzeild. Daarna echte provideraflevering en sandboxbericht aantonen, zonder herstellinks of tokens in het rapport.
3. **Echte AI- en bewaarkwaliteit.** Na veilige login: vijf fictieve ondernemingen door de dertien stappen, op desktop/mobiel, met expliciet gestarte AI-aanvragen, herladen en vergelijking van dezelfde kennis in Nova/strategie/campagnes. Publieke zoekfragmenten op relevantie, actualiteit en regionale dekking beoordelen; geen statistiek als feit zonder passende bron.
4. **Bron- en versiehistoriek.** Bij de bestaande directe feitbewerker wordt de waarde aangepast en onbevestigd gezet, maar blijft de oorspronkelijke bronverwijzing staan. Een volledige correctiehistoriek is daar niet geleverd. Die oorspronkelijke bron kan de nieuwe waarde niet meer onderbouwen. Dit is niet opgelost met een verzonnen audittrail of een verliesgevende bronoverschrijving; eventuele benodigde opslagwijziging vereist afzonderlijke migratietoestemming.
5. **Uitvoering en resultatenacceptatie.** De complete Content Studio/social/ads/newsletter/SEO/CRM/automatiseringscyclus is niet in deze ronde tot een bewezen extern systeem gemaakt. Veilige testintegraties, versiegebonden goedkeuring en echte resultaten tegen plandoelen moeten nog worden getoetst. Voorbereid, goedgekeurd, ingepland, gepubliceerd en uitgevoerd mogen niet worden samengevoegd.
6. **GitHub en lancering.** Eerst platformsynchronisatie en alle CI-controles op de exacte nieuwe commits; daarna de ingelogde acceptatie en bovengenoemde bron-/integratiecontroles. Pas met aparte toestemming een beperkte pilot publiceren. Geen merge of deployment in deze ronde.

## GitHub en veiligheid

- Branch: `product/operating-system-experience-blueprint`; PR #1 is open naar `main`.
- Startcommit `a350e6594c905693035d3d0860bab81d053dcf11` stond exact op GitHub. Dependency audit, Unit tests, Production build, Secret scan en ESLint waren alle vijf groen.
- Implementatie `903912d6811ec76537ecedd445f17ef74026cd28` was bij de controle nog **niet gesynchroniseerd**; voor deze exacte commit bestond nog **geen CI-run**. Eerdere groene CI is niet als bewijs voor deze commit gebruikt. De documentatiecommit wordt in de slotmelding apart genoemd.
- Geen migraties, accounts-/rechten-/wachtwoordmutaties, productiegegevenswrites, echte mail, betalingen, advertenties, publicatie, merge of deployment uitgevoerd. De gekoppelde publieke zoekprovider is wel gebruikt voor de expliciet beschreven alleen-lezen broncontroles.
- Productieauth en productie-mailinstellingen zijn niet aangeroepen of gewijzigd. Er is geen onafhankelijke voor/na-inventaris van die instellingen gedaan en dus geen dergelijke vergelijking geclaimd.

## Bewijsbestanden

- Regressie: `/tmp/upnova-core-validation/regression-release.log`.
- Lint/build/opmaak: `/tmp/upnova-core-validation/lint-final.log`, `build.log`, `format-commit.log`.
- Broncontrole: `/tmp/upnova-core-validation/public-research.json`; appcredentialcheck onder `/tmp/firecrawl-app-credential-check.json` (niet als saldo gedeeld).
- Stagingaggregaten: `/tmp/upnova-core-validation/qa-readiness.json`.
- GitHub: `github-start.json` en `github-implementation.txt` in dezelfde bewijsmap.
- Browser: `/tmp/browser/upnova-core-completion/check.py`, `out-final.txt` en desktop-/mobiele schermafbeeldingen.

Tijdelijke bewijsbestanden zijn geen blijvende productopslag. Dit rapport en de geteste code blijven in het project; onderstaande publieke bronlijst maakt de echte bronophaling ook zonder tijdelijke bestanden controleerbaar.

## Publieke bronnen die werkelijk werden opgehaald

Zoekresultaten, geen onafhankelijk gecontroleerde marktfeiten. Geen volledige pagina's gelezen. Titels, jaren en claims komen van de provider; een titel met een toekomstig jaar is geen bewijs voor een huidige marktontwikkeling.

### Horeca

Publieke query: Belgium hospitality restaurant market trends 2026  
Zoekmoment: 2026-12-11T06:42:42.263Z

- R1: [Hospitality Trends 2026: The year of intentional dining](<https://www.lightspeedhq.com/uk/blog/hospitality-trends-2026/>)
- R2: [Belgium Food Service & Hospitality](<https://www.marketresearch.com/seek/Food-Service-Hospitality-Belgium/169/1280/1.html>)
- R3: [Belgium HRI Market - Size, Share, Forecast & Analysis](<https://www.mordorintelligence.com/industry-reports/belgium-hri-market>)
- R4: [Belgian Bistronomy Food Trends 2026](<https://www.aureposdeschasseurs.be/en/blog/the-blog-notes-au-repos-des-chasseurs-1/tendances-cuisine-bistronomique-belge-15>)
- R5: [Belgium & Luxembourg hotel investment market 2026](<https://www.jll.com/en-belux/insights/belgium-and-luxembourg-hotel-investment-market-2026>)

### Fitness/wellness

Publieke query: Belgium fitness wellness market trends 2026  
Zoekmoment: 2026-12-11T06:42:44.333Z

- R1: [Future of Wellness 2027: Inside the $2.7 trillion takeover](<https://www.mckinsey.com/industries/consumer-packaged-goods/our-insights/future-of-wellness-trends>)
- R2: [Health & Wellness coaching - Belgium | Market Forecast](<https://www.statista.com/outlook/hmo/digital-health/digital-fitness-well-being/health-wellness-coaching/belgium/?srsltid=AY6E9602_xKZihG8BYZrhKBnxRb3ntUBYNI8dqVsMZbIrBq_G-y-vkZA>)
- R3: [2026 Global Fitness Report: Strength and Wellness to drive next wave of ...](<https://www.lesmills.com/us/articles/2026-global-fitness-report-strength-and-wellness-to-drive-next-wave-of-member-growth>)
- R4: [The Future of Wellness 2026 Trends](<https://www.globalwellnesssummit.com/2026trends/>)
- R5: [Gym Participation & Wellness Trends 2026 | Fitness Industry Report with ...](<https://www.youtube.com/watch?v=OgJ3K8RlX44>)

### B2B-software

Publieke query: Europe B2B SaaS buying trends 2026  
Zoekmoment: 2026-12-11T06:42:46.264Z

- R1: [Lead the Market with These Key B2B SaaS Trends in Europe for 2026](<https://www.braindonors.agency/blog/lead-the-market-with-these-key-b2b-saas-trends-in-europe-for-2026>)
- R2: [Top European SaaS Trends 2026: Market Leaders](<https://www.scalemetrics.ai/top-european-saas-trends-2026/>)
- R3: [B2B SaaS Market Size, Share Analysis, Growth Report 2026 – 2031](<https://www.mordorintelligence.com/industry-reports/b2b-saas-market>)
- R4: [How Nordic B2B SaaS Leaders Are Scaling Smarter in 2026](<https://nrich.io/blog/how-b2b-saas-leaders-are-scaling-smarter-in-2026>)
- R5: [B2B SaaS Trends | September, 2026 (STARTUP EDITION)](<https://blog.mean.ceo/b2b-saas-trends-september-2026/>)

### E-commerce

Publieke query: Belgium ecommerce consumer market trends 2026  
Zoekmoment: 2026-12-11T06:42:48.174Z

- R1: [eCommerce - Belgium | Statista Market Forecast](<https://www.statista.com/outlook/emo/ecommerce/belgium/?srsltid=AY6E963LTt6iuj3hZFgbzpzkFuQQGxUsGdSkQM4_qTwipTHn6LMIUP2n>)
- R2: [Belgium E-commerce Market Size, Forecast & Report Analysis 2031](<https://www.mordorintelligence.com/industry-reports/belgium-ecommerce-market>)
- R3: [Belgium's physical retail thriving in the digital age](<https://www.jll.com/en-belux/guides/retail-experience-360-how-belgiums-physical-stores>)
- R4: [Belgium - eCommerce](<https://www.trade.gov/country-commercial-guides/belgium-ecommerce>)
- R5: [Belgium Furniture Market Report 2026: Trends & Analysis](<https://www.sourceready.com/report/detail/belgium-furniture-market-report-2026>)

### Lokale dienstverlening

Publieke query: Belgium local services customer digital search trends 2026  
Zoekmoment: 2026-12-11T06:42:49.159Z

- R1: [Top digital marketing trends and predictions for 2026](<https://business.google.com/us/think/consumer-insights/digital-marketing-trends-2026/>)
- R2: [Google Trends](<https://trends.google.com/trends/>)
- R3: [Digital Marketing Trends 2026: Top 10 Strategies](<https://astoundz.com/top-10-digital-marketing-trends-2026/>)
- R4: [Discover our Marketing Trends of 2026](<https://www.deloittedigital.com/nl/en/insights/perspective/marketing-trends-2026.html>)
- R5: [Four Search Trends Every Local Business Must Master in 2026](<https://onefoursix.co.uk/four-search-trends-every-local-business-must-master-in-2026/>)
