# Upnova — samenhangende productafronding (10 december 2026)

## Oplevering

Implementatiecommit: `ecd2da90117fd51a310bb240e73d3e7cccc973f1` (`ecd2da9`). Deze ronde bouwt voort op Order 1 (design system) en Order 2 (Bedrijfsbrein-overzicht), zonder nieuwe architectuuranalyse, tweede kennisopslag, migratie of externe actie.

## Wat daadwerkelijk is afgewerkt

### Bedrijfsbrein

- Elke rij in “Wat we weten over je bedrijf” opent nu de bijpassende bestaande bewerker. De horizon verwijst naar Ambities; de andere begeleide onderwerpen behouden hun eigen formulier.
- De markttegel opent de bedrijfsgegevens in plaats van ten onrechte alleen concurrenten. Elke tegel heeft een zichtbare aanvul- of correctieactie.
- Bij het opnieuw openen van de basisbewerker worden ook bevestigde feiten hersteld die geen eigen profielkolom hebben: bedrijfsidentiteit, positionering, tone of voice, unieke troeven en marketingkanalen. Alleen bevestigde feiten worden vooraf aanvaard; een onbevestigde website- of AI-claim wordt nooit stilzwijgend bevestigd.
- Een onvolledige feitlezing blokkeert de bewerker met een herstelbare fout in plaats van bestaande kennis als leeg te behandelen.
- Documentupload, -verwijdering en -extractie invalidieren nu ook het Bedrijfsbrein, de profielkennis en de gedeelde onboarding-/Nova-lezing. Er is geen nieuwe opslag of kopie van de kennis toegevoegd.
- Feiten toevoegen heeft een directe schrijfgrendel tegen dubbele submit, succesfeedback en behoud van ingevulde waarden bij een fout. Bewerken, bevestigen en verwijderen geven eveneens een uitkomst; profiel-leesfouten hebben een retry.

### Eén gebruikersreis

- Het tijdens de basisstap aangemaakte doel blijft behouden via documenten, klantvragen, overzicht, samenvatting en de strategievoorbereiding. Een werkruimte met meerdere doelen kan daardoor niet stilzwijgend op een ander doel uitkomen.
- “Bedrijfsanalyse openen” gaat naar de echte analysepagina `/app/intelligence`, niet terug naar kennisbeheer.
- De voortgang bevat ook de bestemming Groeiplan en markeert geen verkeerde basisstap op het algemene overzicht.
- Een aangemaakt groeiplan krijgt een directe link om het plan te controleren. Een aangemaakt werkproject krijgt een link naar dat bestaande project.
- Strategiegeneratie wacht eerst op het lezen van bewaarde strategieën en geslaagde betaalde verzoeken. Bij een leesfout wordt nieuwe betaalde generatie gepauzeerd met een retry, zodat bestaand betaald werk niet wordt genegeerd.

### Eerlijke statussen en mobiele UX

- Goedkeuringen tonen “niets wachtend” alleen na een geslaagde lezing met nul rijen, niet tijdens laden of bij een fout.
- Resultaten tonen “geen waarden” en wachtende aantallen pas na een geslaagde meting-lezing. Laden en fouten hebben hun eigen status en retry.
- Bij elke beslissingsactie staat dat goedkeuren alleen de beslissing vastlegt en niets publiceert, verstuurt of koopt. De succesfeedback zegt “beslissing vastgelegd”.
- De goedkeuringspagina verwijst expliciet naar de afzonderlijke bestaande beoordeling van groeiplannen, campagnevoorstellen en contentversies.
- De mobiele cookie-instellingenknop is een toegankelijke 44×44 px instellingenknop in plaats van een breed tekstblok over de inhoud.

## Wat end-to-end is gecontroleerd

Met een normale bestaande gebruikerssessie zijn uitsluitend lezende browserchecks uitgevoerd. Er zijn geen records gewijzigd, geen AI-aanroepen gestart en geen externe acties uitgevoerd.

- Vijf centrale schermen op 1280×1800 en vijf op 390×844: Bedrijfsbrein, onboarding-samenvatting, doelen/budget, goedkeuringen en resultaten.
- Alle tien controles waren echt aangemeld, zonder horizontale overloop, paginafouten of fout-alerts.
- De marktlink opent `/app/onboarding?section=basics`; de analyselink opent en bereikt `/app/intelligence`.
- Een bestaande strategie werd uit opgeslagen werk hersteld. De generatieknop werd pas na herstel beschikbaar; er was geen herstel-alert en geen nieuwe AI-aanroep.
- De drie aanvullende reviewlinks verwijzen naar `/app/goals`, `/app/campaigns` en `/app/content`.
- De mobiele cookieknop is gemeten op 44×44 px.

Dit is lezende ingelogde acceptatie, geen volledige schrijf-E2E en geen bewijs van externe publicatie of integratiekwaliteit.

## Regressie en technische controles

- Nieuwe gerichte tests: 14 (in totaal 1.399 tests).
- Volledige regressie: **206 testbestanden / 1.399 tests geslaagd**.
- Gedekt: herstel van bevestigde kennisvelden, geen automatische aanvaarding van onbevestigde claims, doelbehoud door de reis, herstel van betaald strategiewerk, pauze bij leesfouten, één schrijfactie bij dubbele submit, behoud van invoer bij fouten, goedkeurings-leestoestanden en meet-leestoestanden.
- Formatter: geslaagd.
- ESLint: **0 fouten / 59 bestaande waarschuwingen**.
- Laatste platformtypecontrole en build: **build OK** (10 december 2026, 20:37:30 UTC).
- GitHub-controle na commit: lokale HEAD `ecd2da9`; GitHub HEAD en PR #1 stonden nog op `e6d4bbb`. **Niet gesynchroniseerd; geen CI-run voor `ecd2da9` op dat moment.** Eerdere groene CI wordt niet als bewijs voor deze commit gebruikt.

## Wat nog niet live of niet bewezen is

- Geen volledige ingelogde schrijfreis van registratie tot goedgekeurd plan en uitvoering is in deze ronde uitgevoerd.
- De sectorreizen en interactieve Nova-kwaliteit zijn niet opnieuw beoordeeld; mocks en synthetische tests gelden niet als echte AI-kwaliteitsacceptatie.
- Externe integraties, domein, transactionele e-mail en production-ready configuratie zijn ongewijzigd en niet opnieuw gevalideerd.
- De huidige `growth_initiatives`-gegevens hebben geen campagne-ID. Planwerk opent daarom het werkelijk bestaande project; deze ronde claimt geen automatische campagneaanmaak.
- Conceptbewaring voor bewerkers blijft beperkt door de bestaande workspace-rechten. Een wijziging daaraan vereist afzonderlijke toestemming.
- Geen databasewijzigingen, migraties, rechtenwijzigingen, externe accountacties, echte betalingen, mails, publicaties, merge of deployment zijn uitgevoerd.

## Laatste concrete stappen voor een gecontroleerde lancering

1. Synchronisatie van de commits en vijf groene CI-jobs op de exacte uiteindelijke commit bevestigen.
2. Op geïsoleerde staging volledige schrijfreizen uitvoeren met veilige QA-toegang en afgeschermde mailopvang.
3. De sectorreizen en interactieve Nova-tests met echte gebruikerssessies en expliciete verwachte resultaten accepteren.
4. Prioritaire integraties met geautoriseerde testaccounts valideren; niet-gekoppelde bronnen blijven als zodanig zichtbaar.
5. De beperking voor bewerkersconcepten afzonderlijk besluiten, zonder bestaande workspace-isolatie te verzwakken.
6. Een afzonderlijke go-live-beslissing nemen voor domein, mail, externe configuratie, publicatie en deployment.
