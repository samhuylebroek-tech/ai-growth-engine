# Globaal rapport — praktijktest A–Z, aanpassingen en de vijf punten van de eigenaar

Datum: 30 december 2026. Alles hieronder is in deze ronde uitgevoerd of gemeten, tenzij uitdrukkelijk "niet getest" staat.

## 1. Wat is getest

| Bedrijf | Taal | Toestel | Rol |
| --- | --- | --- | --- |
| Osteopathiepraktijk (Osteopathie Van Damme) | NL | gsm | eigenaar |
| Eventfreelancer (Lotte Events) | NL | gsm + computer | eigenaar |
| B2B-softwarebedrijf (Plantrix) | EN | computer | eigenaar, bewerker, kijker |
| Restaurant (Chez Margaux) | FR | gsm + computer | eigenaar |
| Kapsalon (Kapsalon Mila) | NL | gsm | nieuwe klant, na de eerste aanpassingen |
| Bloemist (Fleurs Capucine) | FR/NL | gsm + computer | nieuwe klant, na alle aanpassingen; testbetaling en opzegging |

Per bedrijf: account, instap, eerste plan, taken, werk door Nova, verkopen invoeren, resultaten, tien Nova-opdrachten, 34 schermen doorlopen. Rechten (kijker/bewerker) getest met een tweede gebruiker via een uitnodigingslink.

Een periode van twee weken tot een maand is niet echt afgewacht. Regels die van de klok afhangen zijn gecontroleerd met databasecontroles die zichzelf terugdraaien (punt 6).

## 2. Belangrijkste bevindingen en wat is aangepast

**Eerste indruk en instap**
- Het eerste scherm vroeg naar "organisatie" en "werkruimte" met "Acme Inc." als voorbeeld. Nu: "Hoe heet je bedrijf?" met één veld.
- Een website die niet gelezen kon worden gaf een rauwe Engelse fout. Nu een gewone zin in de taal van de klant.
- Zelf ingevulde bedrijfsgegevens moesten nog eens "bevestigd" worden. Dat is weg.
- Na "Maak mijn plan" kwam een tweede scherm met nog een knop. Nu start het plan meteen.
- Het plan was lang en voorzichtig en negeerde het opgegeven budget. Nu: een korte samenvatting, de eerste drie stappen, een snelle winst in week 1 en het opgegeven maandbudget; de rest staat achter "Volledig plan".
- "Start met dit plan" keurt goed en zet de stappen als taken klaar in één klik.
- Gemeten: van eerste scherm tot een gestart plan met taken op Vandaag: 82–86 seconden (kapsalon en bloemist).

**Vandaag en taken**
- Na de instap stonden alle tellers op 0 en vroeg de volgende stap om 14 vragen te beantwoorden. Nu toont de volgende stap de eerstvolgende taak uit het plan.
- De eerste kaart toont nu het aantal open taken in plaats van "taken voor vandaag" (dat bleef 0 omdat planstappen over weken gespreid zijn).
- Vandaag, de takenlijst en de volgende stap gebruiken nu dezelfde volgorde: vroegste deadline, dan belangrijkheid, dan de volgorde van het plan.
- Een taak openen toonde negen tabbladen. Nu twee (Overzicht, Werk van Nova); de rest staat achter "Meer".
- "Laat Nova dit voorbereiden" doet toewijzen en uitvoeren in één klik (gemeten: 30–37 seconden, 6 credits).
- Waarschuwingen over "geen verantwoordelijke" verschijnen niet meer voor wie alleen werkt.

**Resultaten en verkopen**
- Het verkoopformulier had tien velden. Nu bedrag en datum; de rest staat achter "Meer opties". De pagina heet "Verkopen & omzet".
- Op "Doelen & budget" stond het volledige plan uitgeschreven (1.094 woorden op gsm). Nu 566; de uitleg per stap is inklapbaar en de meettekst is in gewone woorden.

**Taal**
- Frans: "1 points à suivre" en een overloop van 104 px in het plan zijn weg (opnieuw gemeten: 0 px).
- Rondgang na alle aanpassingen: 34 schermen op gsm in het Nederlands: 0 fouten, 0 overloop, 0 onvertaalde sleutels.
- Aanmeldmails (bevestigen, nieuw wachtwoord) bestaan nu in NL, FR en EN.

**Abonnement**
- De zin "Enkel richtprijzen — niet goedgekeurd voor verkoop" stond er nog terwijl de prijzen definitief zijn. Verwijderd.

**Rechten**
- De eerste website van een bedrijf kan nu alleen door een beheerder worden ingesteld (voordien alleen het wijzigen). Getest: bewerker geweigerd, eigenaar toegelaten.

## 3. Nova: kwaliteit

40 antwoorden (tien opdrachten per bedrijf) plus 3 na de aanpassing. Van alle 40 zijn lengte en opbouw nagekeken; een steekproef is volledig gelezen.

| Criterium | Oordeel | Onderbouwing |
| --- | --- | --- |
| Juistheid | Goed | Geen verzonnen cijfers gevonden. Feiten dragen een verwijzing naar het bevestigde bedrijfsgegeven. |
| Openheid | Goed | "Wie zijn mijn concurrenten?" en "Wat bracht mijn marketing op?" worden eerlijk als "ontbreekt" beantwoord in plaats van geraden. |
| Relevantie | Goed | Antwoorden gebruiken sector, regio, prijzen en het opgegeven budget van het bedrijf zelf. |
| Volledigheid | Goed | Campagnevoorstel bevat kant-en-klare teksten. |
| Bruikbaarheid | Was onvoldoende, nu voldoende | Voor de aanpassing gemiddeld 4.300–5.000 tekens per antwoord, tot 10.286. Na de aanpassing ±2.100 tekens (±300 woorden) in 17–25 seconden. |

Rest: het concurrentenantwoord gebruikt nog een stijve opsomming per punt. Functioneel juist, maar zwaar om te lezen.

## 4. Kosten en marge (gemeten)

Meting: 46 AI-oproepen tijdens de praktijktest, 329 credits aangerekend aan de testbedrijven.

| Functie | Credits per keer | Geraamde kost per keer |
| --- | --- | --- |
| Groeiplan | 8–9 | € 0,14–0,16 |
| Nova-vraag | 6–8 | € 0,05–0,06 (na inkorting) |
| Taak voorbereiden | 6 | € 0,08 |

- Geraamde AI-kost: € 3,33 voor 329 credits, dus ± € 0,010 per credit. Dit is de raming van de app op basis van lijsttarieven, geen factuur.
- De AI-dienst zelf rekende voor dezelfde oproepen 22,67 eenheden aan. Wat één eenheid in euro kost, heb ik niet kunnen nagaan; dat staat op de factuur van je werkruimte.

Brutomarge als een klant al zijn credits opgebruikt, met de raming van € 0,010 per credit en zonder betaalkosten of hosting:

| Formule | Prijs | Credits | AI-kost | Marge |
| --- | --- | --- | --- | --- |
| Essential | € 19 | 75 | € 0,76 | 96% |
| Growth | € 39 | 250 | € 2,53 | 94% |
| Pro | € 79 | 750 | € 7,58 | 90% |
| Business | € 149 | 1.750 | € 17,68 | 88% |
| Bundel 100 | € 9 | 100 | € 1,01 | 89% |
| Bundel 300 | € 24 | 300 | € 3,03 | 87% |
| Bundel 750 | € 49 | 750 | € 7,58 | 85% |

Alle formules zitten boven het streefdoel (80–85%). Gevoeligheid: de grootste bundel zakt onder 75% als de echte AI-kost meer dan 1,6 keer de raming is, Business bij meer dan 2,1 keer.

Gratis proefperiode: 200 credits kost hoogstens ± € 2,02 per proefklant; de testbedrijven gebruikten gemiddeld 79 credits (± € 0,80).

**Twee beslissingen voor de eigenaar**
1. **Wat een credit waard is.** Het verbruik is op tekstlengte gebaseerd: een Nova-vraag kost 6–8 credits, een plan 8–9. De vastgelegde gewichten (vraag 1, strategie 20) zijn niet toegepast. Met Essential (75 credits) kan een klant dus ongeveer één plan en tien acties per maand doen, niet 75 vragen. Dat verschilt van wat de prijspagina doet verwachten.
2. **Credits bij de overstap van proef naar betalend.** Een betaalde formule vult de maand aan tot haar aantal credits, en de 200 proefcredits tellen mee. Getest met een echte testbetaling: wie in de proefmaand Essential neemt, krijgt geen enkele extra credit (200 is al meer dan 75); Growth geeft er 50 bij. Wie zijn proefcredits opgebruikt heeft en dan betaalt, staat tot de volgende maand op nul. Dit volgt de vastgelegde regel, maar is commercieel waarschijnlijk niet de bedoeling. Niet gewijzigd.

## 5. Betalingen (testmodus)

Uitgevoerd met testkaart 4242 4242 4242 4242: Essential maandelijks gekocht, betaling aanvaard, formule binnen enkele seconden op "Essential · Actief" met verlengdatum 30/1/2027, daarna opgezegd; de opzegging kwam correct binnen. De betaalpagina toont het bedrag in de munt van de bezoeker (in de test: SEK) met een omrekenkost van 4%; dat is een instelling bij de betaalprovider.

Niet getest: jaarformules, wisselen tussen formules, een mislukte verlenging, terugbetaling via een echte gebeurtenis (wel via databasecontrole in een eerdere ronde), echte betalingen.

## 6. Regels die van de tijd afhangen

Zelf-terugdraaiende controles op de database:
- Maandcredits en proefeinde: 7/7. Geen dubbele toekenning, proef wordt niet aangevuld, AI stopt bij afgelopen proef en bij mislukte betaling.
- Betaalde functies bij afgelopen proef, opzegging en mislukte betaling: 14/14.
- In het scherm gezien: na het proefeinde staat er een duidelijke melding en blijft de data leesbaar.

Twee verouderde controles zijn bijgewerkt (ze verwezen naar een oude formule en een oude foutmelding).

## 7. Koppelingen

| Koppeling | Stand | Getest |
| --- | --- | --- |
| Website-analyse | Echt | Faalt in de testomgeving (geen toegang tot buiten); de melding is nu begrijpelijk. Op de echte site niet getest. |
| Documenten | Echt | Uploaden, feiten laten halen en verwijderen werkten (eerdere ronde). |
| Google Analytics, Search Console | Echt, alleen lezen | Het venster start, maar de testomgeving is geen toegelaten adres. Op upnova.be niet getest. |
| HubSpot, Stripe (omzet van de klant) | Echt, alleen lezen | Een foute sleutel wordt bij de aanbieder gecontroleerd en met een duidelijke zin geweigerd. Met een echte sleutel niet getest. |
| Resultaten via Zapier/Make/n8n | Echt | Niet opnieuw getest in deze ronde. |
| Google Ads, Meta Ads, LinkedIn Ads, Mailchimp, WordPress, Salesforce | Alleen testmodus | Er gaat niets naar het echte kanaal. |
| Overige ±30 kanalen | Alleen aanvraag | Een aanvraag wordt een taak. |

Aangepast: de vier echte koppelingen stonden verstopt onder "technische instellingen" en de kanaallijst bood er alleen "testmodus" voor aan. Ze staan nu bovenaan onder "Vandaag echt te koppelen", met hun status.

**Belangrijkste gat:** de website en de film tonen dat Upnova advertenties klaarzet voor Google Ads en Meta. Het voorbereiden en goedkeuren bestaat; het echt plaatsen in Google Ads of Meta bestaat niet. Dat kan ik niet zelf afwerken, want het vraagt toegang die alleen jij kunt aanvragen:
- Google Ads: een ontwikkelaarstoken van Google voor het Upnova-account.
- Meta: een Meta-app op naam van Upnova met bedrijfsverificatie en goedgekeurde advertentierechten.
- Mailchimp/Brevo/Shopify: kan zonder goedkeuring van derden gebouwd worden, maar ik heb geen echte sleutel om het te bewijzen, dus niet gebouwd.

## 8. Controlecentrum en communicatie

**Toegang.** Het account info@upnova.be is bevestigd maar heeft nog geen tweestapsverificatie; daarom bleef /admin dicht. De handmatige bevestiging is nu vooraf gegeven, alleen voor dat ene account, 14 dagen geldig, één keer bruikbaar. Volgorde: aanmelden met info@upnova.be → /admin → 2FA aanzetten → "Toegang aanvragen" → het controlecentrum opent meteen. Databasecontrole: 26/26, waaronder: een ander account, een verlopen bevestiging en een sessie zonder code worden geweigerd.

Niet getest: het controlecentrum als info@upnova.be zelf, omdat alleen jij dat account en je authenticator hebt.

**Nieuw tabblad Communicatie**
- Automatische e-mails: bevestigen en nieuw wachtwoord (altijd aan); welkomstmail voor een nieuwe klant en melding aan jou bij een nieuwe klant (aan/uit, met reden, in het logboek).
- Bericht aan klanten: doelgroep kiezen (alle, proef, proef eindigt binnen 3 dagen, betalend, één klant), eerst een test naar jezelf, dan versturen na bevestiging van het aantal ontvangers; verzonden berichten blijven in een lijst.
- Bewijs: de melding "Nieuwe klant" is echt vertrokken naar info@upnova.be (30 dec, 23:02 Belgische tijd). Het verzenddomein staat op actief.
- Het tabblad zelf is getest met schermtests (4) en databasecontroles, niet in de browser als hoofdbeheerder.

## 9. Opruiming

- Vooraf aanwezig en behouden: account info@upnova.be, organisatie "Test", het beveiligingslogboek, één oud back-upbestand in de opslag.
- Verwijderd, telkens alles-of-niets: Osteopathie Van Damme, Lotte Events, Plantrix, Chez Margaux, Kapsalon Mila, Test van Upnova (mailcontrole), Fleurs Capucine. Het testabonnement bij de betaalprovider is stopgezet.
- Nacontrole: 0 verweesde leden, 0 achtergebleven taken of verkopen, 0 uitgeschakelde controles, 0 bestanden van testbedrijven.
- De tijdelijke testgebruikers verdwijnen aan het einde van deze ronde.

## 10. Wat nog openstaat

- Publiceren: niets van deze ronde staat op upnova.be. De aanmeldmails en het controlecentrum werken daar pas na publicatie.
- De twee commerciële beslissingen uit punt 4.
- Echte advertentiekoppelingen (punt 7).
- Zware expertschermen (Groei-inzicht ±1.000 woorden, Groei-economie ±630, Rapporten met kleine knoppen) zijn niet vereenvoudigd; ze staan niet in het hoofdmenu van een beginner.
- De juridische pagina's (privacy, cookies) noemen de hostingpartij bij naam, omdat een verwerker vermeld moet worden.
- "Begin hiermee" op het takenscherm rangschikt op een eigen score en kan in zeldzame gevallen een andere taak bovenaan zetten dan Vandaag.
