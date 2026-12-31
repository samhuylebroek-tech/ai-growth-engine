# Fase 4 — Nova als volledige groeipartner

**Status: volledig afgerond op 8 december 2026, inclusief de integrale cyclustest (sectie 13).** De bestaande bedrijfslogica, tenantisolatie, AI-accounting, goedkeuringen en koppelingen blijven behouden. Er zijn geen databaseschema-, betalings-, publicatie- of productiewijzigingen uitgevoerd. AI-tests gebruikten uitsluitend bestaande staging-testaccounts.

## 1. Gewenst resultaat

Nova is niet langer alleen een gesprekspagina. De assistent verbindt bedrijfskennis, analyse, kansen, strategie, 90/180-dagenplannen, budgetscenario's, campagnes, content, taken, goedkeuringen, metingen en verbeteringen in één herkenbare groeicyclus. De ondernemer blijft beslissen; Nova voert niets extern uit zonder de bestaande toestemmingen en echte koppelingen.

## 2. Bedrijf begrijpen en proactief begeleiden

- Websiteontdekking, documentextractie en de bevestigde onboardingfeiten blijven de enige bedrijfskennisbron.
- Vandaag stelt Nova nu **één gerichte vervolgvraag** uit die echte gegevens: eerst tegenstrijdige of verouderde informatie, daarna ontbrekende, geschatte of nog niet bevestigde kennis.
- De vraag opent de bestaande onboarding of bedrijfskennis; er wordt niets automatisch aangepast en er zijn geen credits nodig.
- Een kijker zonder bewerkingsrecht krijgt geen onuitvoerbare vraag. Een onbekende of mislukte lezing wordt nooit als ontbrekende informatie gepresenteerd.

## 3. Eén volledige groeicyclus

De bestaande groeireis is uitgebreid van twaalf naar **veertien stappen**. Meten en verbeteren maken nu expliciet deel uit van de cyclus:

- metingen openen de echte resultatenregistratie met bron en periode;
- verbeteringen openen de bestaande beoordeling en leerregistratie;
- zonder echte meting blijft een verbeterstap wachten;
- een mislukte lezing blijft “onbekend”, nooit “klaar” of “niets aanwezig”.

De volledige reis staat ook op Nova's startpagina. Zo ziet de ondernemer niet alleen een chatvenster, maar waar hij in de cyclus staat en welke bestaande pagina de volgende stap uitvoert.

## 4. Analyse, concurrentie en strategie

- Bestaande situatieanalyse, website- en documentanalyse, concurrentieobservaties, kansen en specialistanalyses blijven gekoppeld via dezelfde scoped bedrijfscontext.
- Strategie-instructies vereisen nu dat ieder feit een exacte recordverwijzing uit de aangeleverde context overneemt. Zonder zo'n verwijzing hoort de informatie bij aannames, niet bij feiten.
- Schattingen vermelden basis en onzekerheid; hypothesen blijven te testen; ontbrekende gegevens blijven zichtbaar.
- De 90- en 180-dagenopties en bestaande planversies, afhankelijkheden, specialisten en goedkeuringen zijn behouden.

## 5. Budget en ROI als bandbreedte

- De budgetverkenner accepteert nu een lage en optionele hoge aanname voor kost per aanvraag, verkooppercentage en omzet per verkoop.
- Aanvragen, verkopen, omzet, omzet/uitgaven en rendement op uitgaven worden als onder- en bovengrens getoond.
- De formule is zichtbaar: **rendement = (gemodelleerde omzet − geplande uitgaven) ÷ geplande uitgaven**.
- Alleen de expliciete aannames van de gebruiker worden gebruikt; er zijn geen marktbenchmarks, automatische schaalvoordelen of gegarandeerde opbrengsten toegevoegd.
- Ook nieuwe strategieën ondersteunen een budget- en impactbandbreedte met basis. Zonder voldoende bewijs blijft de numerieke impact onbekend.
- Omgekeerde of ongeldige bandbreedtes worden geweigerd.

## 6. Campagnes, content, taken en goedkeuringen

De bestaande campagnevoorstellen, Content Studio-concepten, taakuitvoering, versiegebonden besluiten en goedkeuringsinbox zijn niet vervangen. Nova's reis verwijst naar deze echte werkschermen. Publiceren, versturen, besteden en externe wijzigingen blijven achter expliciete menselijke goedkeuring; een voorstel of taak wordt nooit als uitgevoerde externe actie voorgesteld.

## 7. Meten, interpreteren en optimaliseren

- Resultaten, KPI-perioden, campagne-analyse, experimenten, herplanning en recommendation learning blijven de bestaande modules.
- De nieuwe reis maakt hun plaats in de cyclus zichtbaar en gebruikt echte tellingen van metingen en leerrecords.
- Nova's gespreksinstructies blijven feiten, berekeningen, schattingen, hypothesen, aanbevelingen en ontbrekende informatie per uitspraak labelen, met bronnen en aannames.
- Een gevonden weergavefout is hersteld: labels in Markdown-tabelcellen worden nu ook als echte, klikbare bewijslabels getoond in plaats van ruwe technische tekst. Dit geldt voor nieuwe én reeds bewaarde antwoorden.

## 8. Echte stagingverificatie

- Een bestaand staging-restaurantaccount stelde een echte Nederlandse vraag aan Nova. Het bewaarde antwoord bevatte bevestigde feiten, schattingen, hypothesen, aanbevelingen, ontbrekende informatie en exacte initiatiefverwijzingen.
- Een eerste poging op een ander testaccount werd correct geweigerd omdat de proefperiode verlopen was; er werd geen antwoord of fictief succes getoond.
- Een echte **90-dagenstrategie** is gegenereerd en bewaard. Teruglezen toonde vijf exacte feitverwijzingen, aanvullende KPI- en doelverwijzingen, schattingen, hypothesen en expliciete aannames. Omdat omzet- en margedata ontbraken, bleef de impact onbekend in plaats van verzonnen.
- Hetzelfde bewaarde gesprek is na de tabelcorrectie opnieuw geopend: drie tabellabels werden correct getoond en geen ruwe `[recommendation]`-tekst bleef over. Hiervoor was geen nieuwe AI-oproep nodig.

## 9. Automatische technische controles

- `oj typecheck -b --noEmit`: geslaagd.
- Gerichte tests: **39 tests** voor begeleiding, bandbreedtes, strategie, groeireis en i18n; daarna **18 tests** voor labels en antwoordopbouw, allemaal geslaagd.
- `scripts/ci/format-changed.sh`: geslaagd.
- `bunx vitest run --maxWorkers=2`: **162 testbestanden en 1.202 tests geslaagd**.

## 10. Browser, talen en schermbewijs

- Eigenaar op 1280 px en kijker op 390 px: Vandaag, Nova en Doelen zonder paginafouten of horizontale overloop.
- De proactieve vraag verschijnt voor een beheerder en niet voor een kijker zonder bewerkingsrecht.
- Nova's reis bevat zichtbaar veertien stappen; mobiele Franse controle bevestigt de vertaalde vraag en meet-/verbeterstappen.
- De daarbij gevonden Franse overlap in de mobiele ondernavigatie is hersteld: lange labels lopen nu op twee regels en blijven leesbaar zonder horizontale overloop.
- De berekende testcase toont onder meer **45–90 aanvragen**, **4,5–18 verkopen**, **€450–€3.600 omzet** en **−75% tot 100% gemodelleerd rendement**, volledig uit de ingevoerde testaannames.

Schermbewijs:

- [Vandaag — proactieve vraag](screenshots/vandaag-nova-vraag.png)
- [Nova — volledige groeireis](screenshots/nova-groeireis.png)
- [Budget — bandbreedtes](screenshots/budget-bandbreedtes.png)
- [Echt Nova-antwoord — labels en bronnen](screenshots/nova-antwoord-labels.png)
- [Bewaard antwoord — herstelde tabellabels](screenshots/nova-tabellabels-hersteld.png)
- [Echte 90-dagenstrategie](screenshots/strategie-90-dagen.png)
- [Franse mobiele Nova](screenshots/nova-frans-mobiel.png)

## 11. Commerciële toets

- **Begrijpen:** één assistent, één cyclus en één duidelijke volgende actie in plaats van losse AI-modules.
- **Vertrouwen:** exacte bronverwijzingen, expliciete aannames, onbekende impact waar bewijs ontbreekt en geen beloofde groei.
- **Graag gebruiken:** proactieve hulp zonder creditkosten, behoud van vertrouwde schermen en duidelijke mobiele begeleiding.
- **Betalen:** de waarde zit in een doorlopende, controleerbare groeipartner die van begrijpen tot leren verbonden is, niet in een losse chatbot.
- **Behoud en onderscheiding:** bestaande beveiliging, accounting, goedkeuringen en meetregisters blijven leidend; Nova maakt ze begrijpelijker en beter verbonden.

## 12. Grenzen en vervolg

Fase 4 activeert geen externe publicatie, advertentie-uitgaven, marketingmails of nieuwe providerkoppelingen. Het aanzetten en testen van echte externe integraties met accounts en tokens hoort bij fase 5. De vijf volledige commerciële branchetrajecten en Stripe-testlevenscyclus horen bij fase 6; formele WCAG-, privacy- en securityvrijgave hoort bij fase 7. Deze grenzen veranderen niets aan de afgeronde Nova-begeleiding en cyclus in de applicatie zelf.


## 13. Integrale cyclustest met drie bedrijfstypes (8 december 2026)

Getest op de aparte testomgeving met echte AI-oproepen, echte opslag en de gewone schermen (geen nagebootste antwoorden). Bedrijven: **FitLab Gent** (fitnessstudio, nieuw aangemaakt), **Planly Software** (B2B-SaaS, nieuw aangemaakt) en **Bistro Meise** (restaurant, bestaand).

| Stap in de cyclus | Fitness | SaaS | Restaurant | Oordeel |
|---|---|---|---|---|
| Bedrijf begrijpen (onboarding zonder website, 6 feiten + doelen + budget bevestigd) | ✔ | ✔ | eerder ✔ | Werkt |
| Betrouwbare analyse: feiten met exacte recordverwijzing, ontbrekende gegevens benoemd | ✔ | ✔ | ✔ | Werkt |
| Relevante groeikansen met onderbouwing en afweging | ✔ (3 kansen) | ✔ | eerder ✔ | Werkt |
| Strategie + planning | ✔ 90 dagen, 12 stappen | ✔ 180 dagen, 13 stappen | eerder ✔ 90 dagen | Werkt |
| Budget/scenario's onderbouwd | ✔ €800 als intentie, impact "onbekend" | ✔ €2.500 als intentie, verdubbeling "niet vast te stellen" | — | Werkt |
| Goedkeuring plan → initiatieven → taken/projecten | ✔ 12 | ✔ 13 | — | Werkt |
| Plan → campagne | ✔ na herstel (conceptcampagne) | n.v.t. (geen campagnestap) | — | Werkt op staging; live na goedkeuring 0096 |
| Content voorbereiden | ✔ post op basis van feiten, geen verzonnen korting | — | — | Werkt |
| Goedkeuringsvoorstel door Nova | ✔ "content publiceren" in afwachting, daarna goedgekeurd zonder uitvoering | — | — | Werkt |
| Informatie bewaren en hergebruiken | ✔ Nova hergebruikte plan, campagne, voorstel en meting met verwijzingen | ✔ | ✔ | Werkt |
| Resultaten interpreteren | ✔ 5 → 6 → 9 leden correct berekend, "niet geverifieerd", geen oorzaak geclaimd | — | — | Werkt |
| Optimalisatie | ✔ Nova-advies + regelgebaseerd voorstel "54% achter op plan" met bewijs | — | — | Werkt |

**Verzinnen getest met een strikvraag** (restaurant: omzet vorige maand, gekoppelde advertentiekanalen, gestarte campagne): Nova antwoordde dat omzet en nieuwe klanten onbekend zijn ("niet nul"), dat er geen kanalen gekoppeld zijn (klopt: 0 koppelingen in de database) en dat zij zelf geen campagne kan starten. In geen enkel antwoord, plan, content of voorstel werden cijfers, bronnen, koppelingen of uitgevoerde acties verzonnen. Klantwensen (40 leden, €800) werden steeds als intentie gelabeld, niet als prognose.

### Gevonden en opgelost

1. **Plan en campagnes waren niet verbonden.** Een planstap van het type campagne werd alleen een project en taak; Campagnes bleef leeg. Opgelost met databasevoorstel **0096**: zo'n stap wordt ook een conceptcampagne, gekoppeld aan doel, strategie en initiatief (inclusief eenmalige aanvulling voor al omgezette stappen). Getest (4 controles, teruggedraaid) en toegepast op staging; Nova verwees daarna zelf naar die campagne. Niets wordt daardoor gepubliceerd of betaald.
2. **Ruwe labels in goedkeuringsvoorstellen.** "Waarom" en "Verwachte impact" toonden `[recommendation]`/`[hypothesis]` als tekst; nu als echte labels (ook in Groei-inzicht als gewone tekst). Bevestigd op 1280 en 390 px zonder overloop.
3. **Laatste oude assistentnamen** ("je assistent", "your assistant", "votre assistant") in contentvoorstellen, snelle acties, koppelingen en taakhulp vervangen door Nova, in alle drie de talen.

### Eerlijke stand

- **Werkt echt:** de volledige cyclus van begrijpen tot verbeteren, over modules heen, voor drie bedrijfstypes; goedkeuringen leggen alleen een beslissing vast.
- **Gedeeltelijk:** contentgoedkeuring vraagt nog een bewaarde versie in de bibliotheek (Nova meldt dat correct); verbetervoorstellen gebruiken bewust alleen afgesloten maanden; voor het restaurant is in deze ronde alleen de strikvraag opnieuw getest (de rest in de eerdere fase-4-ronde).
- **Afhankelijk van fase 5:** automatische metingen, omzet en advertentiecijfers uit echte koppelingen; publiceren of versturen na goedkeuring ("Uitvoering nog niet beschikbaar").
- **Geblokkeerd tot jouw goedkeuring:** voorstel **0096** op de live database (staat alleen op staging). Tot dan werkt de koppeling plan → campagne niet in de live app.

Testgegevens: twee nieuwe testbedrijven op staging, twee lege contentconcepten (bijproduct van verkenning) en QA-meetwaarden met notitie "staging-test".

Schermbewijs: [plan fitness 90 dagen](screenshots/cyclus-plan-fitness-90d.png), [plan SaaS 180 dagen](screenshots/cyclus-plan-saas-180d.png), [taken uit plan](screenshots/cyclus-taken-uit-plan.png), [campagne uit plan](screenshots/cyclus-campagne-uit-plan.png), [content](screenshots/cyclus-content-fitness.png), [goedkeuring met labels](screenshots/cyclus-goedkeuring-labels.png), [meting](screenshots/cyclus-meting.png), [verbetering](screenshots/cyclus-verbetering.png).

## 14. Upnova en gerichte afronding (9 december 2026)

De goedgekeurde zichtbare merkoverstap naar Upnova is uitgevoerd. Daarnaast zijn drie resterende hiaten hersteld en intern getest: zichtbare melding van weggelaten oudere gesprekscontext, herstel van nieuwer betaald strategiewerk vóór een oudere opgeslagen strategie, en correct gebruik van handmatige meetresultaten zonder integratie. De volledige actuele status, testresultaten en blokkades staan in [het geconsolideerde Upnova/fase-4-rapport](UPNOVA_FINAL.md). Browserbewijs voor de merkoverstap staat in `evidence/upnova-brand/`; dit is geen nieuwe ingelogde sector- of AI-kwaliteitstest.
