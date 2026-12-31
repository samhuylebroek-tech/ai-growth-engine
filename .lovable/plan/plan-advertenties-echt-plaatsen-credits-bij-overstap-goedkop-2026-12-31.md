# Plan: advertenties echt plaatsen, credits bij overstap, goedkoper AI-verbruik

## Wat ik heb nagekeken

- Google Ads en Meta Ads staan in de app als "gepland", zonder echte verbinding. Er bestaat alleen de actie "budget aanpassen" als voorstel; campagnes aanmaken bestaat niet.
- Een klant kan vandaag nergens zijn eigen advertentieaccount koppelen. De kant-en-klare koppeling van het bouwplatform werkt alleen voor jouw eigen advertentieaccount, niet voor dat van elke klant.
- Credits: 1 credit per 1.000 woorddelen, vraag en achtergrond samen. Een Nova-vraag stuurt telkens de hele bedrijfscontext mee; daardoor kost ze 6–8 credits. De vaste gewichten die jij eerder vastlegde (vraag 1, uitgebreid advies 3, strategie 20 …) zijn niet toegepast.
- Overstap: zowel de betaalmelding als de maandtoekenning tellen de 200 proefcredits mee als "al gekregen deze maand". Dat is de oorzaak van nul extra credits.
- ChatGPT-advertenties: OpenAI heeft een eigen advertentiebeheer met een koppeling waarmee campagnes, advertenties en cijfers te beheren zijn, met een sleutel per advertentieaccount. Het is een bèta en niet in elk land open; of België erbij is, heb ik niet kunnen nagaan.
- Gemini: in de Gemini-app zelf zijn geen advertenties te koop. Wel verschijnen gewone Google-zoek- en Performance Max-campagnes automatisch in de AI-antwoorden van Google (AI Mode en AI Overviews). Dat loopt dus via Google Ads.

## Deel 1 — Advertenties echt plaatsen vanuit Upnova

Volgorde zo gekozen dat alles gebouwd en bewezen is vóór de goedkeuringen van Google en Meta binnen zijn.

1. Eén gedeelde advertentielaag
   - Elke klant koppelt zijn eigen advertentieaccount per bedrijf: Google Ads, Meta (Facebook en Instagram samen, met keuze van pagina en Instagram-profiel), ChatGPT Ads.
   - Toegang wordt versleuteld per bedrijf bewaard, net als bij de bestaande Google-gegevensbronnen; alleen een beheerder koppelt of ontkoppelt.
   - Eén scherm "Advertenties" per campagne: voorstel van Nova → voorbeeld van de advertentie → goedkeuren → aangemaakt als gepauzeerd → apart "Live zetten" met dagbudget en einddatum → cijfers.
2. Google Ads
   - Zoekcampagne aanmaken: zoekwoorden, regio, dagbudget, advertentieteksten binnen de lengteregels van Google.
   - Pauzeren, hervatten, budget wijzigen, cijfers per dag ophalen (kosten, klikken, conversies) naar Resultaten.
   - AI-antwoorden van Google worden vermeld als bereik van deze campagnes, niet als aparte aankoop.
3. Meta: Facebook en Instagram
   - Campagne, doelgroep en advertentie met beeld en tekst; plaatsing op Facebook- en Instagram-feed, Stories en Reels.
   - Zelfde pauzeren, budget en cijfers.
4. ChatGPT Ads
   - Klant plakt de sleutel van zijn advertentieaccount; de app controleert die eerst.
   - Campagne, advertentiegroep en advertentie aanmaken, cijfers ophalen. In de app duidelijk gelabeld als bèta en "alleen waar OpenAI het toelaat".
5. Veiligheidsregels, afgedwongen in de database
   - Niets gaat live zonder goedkeuring van de exacte versie door een beheerder van dat bedrijf; een wijziging maakt de goedkeuring ongeldig.
   - Maximaal dagbudget per bedrijf, ingesteld door de klant; de app weigert alles daarboven.
   - Elke aanmaak, start, pauze en budgetwijziging komt in het logboek met wie en wanneer.
   - Advertentiebudget wordt rechtstreeks door Google, Meta of OpenAI aan de klant gefactureerd, nooit via Upnova.
6. Bewijs met jouw eigen account
   - Ik koppel jouw eigen Google Ads- en Meta-account via de kant-en-klare koppeling en maak een echte, gepauzeerde testcampagne aan. Zo is de hele keten bewezen zonder een euro uit te geven.
7. Website
   - De teksten bij Google Ads en Meta zeggen pas "plaatsen" voor wat echt werkt; de rest blijft "voorbereiden". Gemini wordt correct omschreven.

Wat alleen jij kan aanvragen (ik lever de tekst en de stappen kant-en-klaar aan):

- Google: een beheerdersaccount voor Google Ads op naam van Upnova en daarin een ontwikkelaarstoken aanvragen, met standaardtoegang. Zonder dit mogen klanten hun account niet koppelen.
- Meta: een Meta-app op naam van Upnova, bedrijfsverificatie en goedkeuring voor advertentiebeheer. Meta vraagt daarvoor een schermopname van de werkende functie; die kan ik pas maken na stap 6.
- OpenAI: een advertentieaccount, en eventueel de partnertoegang als je accounts van klanten wil beheren.

Tot die goedkeuringen er zijn, toont de app bij klanten "Wacht op goedkeuring van Google/Meta" in plaats van een knop die niet werkt.

## Deel 2 — Extra credits bij de overstap van proef naar betalend

- De proefcredits tellen niet meer mee. Bij de eerste betaling krijgt de klant het volledige maandaantal van zijn formule bovenop wat hij nog heeft (Essential +75, Growth +250, Pro +750, Business +1.750).
- Van formule wisselen binnen dezelfde maand blijft aanvullen tot het nieuwe aantal, zodat niemand dubbel krijgt door op en neer te wisselen.
- Een terugbetaling neemt nog steeds alleen credits terug die de betaling zelf toevoegde.
- Schriftelijk databasevoorstel 0123 met terugdraaiscript en een zelf-terugdraaiende controle: proef opgebruikt → betalen → 75 erbij; proef half gebruikt → betalen → rest + 75; twee meldingen voor dezelfde betaling → één keer; nieuwe maand → geen dubbele toekenning.

## Deel 3 — AI goedkoper maken voor de klant

Eerst meten, dan de prijs vastzetten, zodat de marge niet onder jouw minimum van 75% zakt.

1. Minder meesturen per vraag
   - Nova krijgt per vraag alleen de bedrijfsfeiten die bij de vraag passen in plaats van de hele context; een korte vervolgvraag krijgt een samenvatting van het gesprek, niet alle vorige berichten.
   - Het vaste deel van de instructies komt vooraan, zodat herhaalde vragen het goedkopere tarief voor herbruikte invoer krijgen.
   - Antwoordlengte per soort vraag begrensd (kort antwoord, advies, plan).
2. Vaste, voorspelbare prijs per actie
   - De gewichten uit jouw strategie worden echt toegepast: Nova-vraag 1, uitgebreid advies 3, campagneconcept 5, contentopdracht 5, doelgroepanalyse 10, markt- en concurrentieonderzoek 15, volledige groeistrategie 20.
   - De klant ziet de prijs vóór hij klikt ("kost 1 credit").
   - De echte kost blijft per oproep geregistreerd voor jouw margecijfers in het controlecentrum.
3. Controle vóór het vastzetten
   - Ik meet na stap 1 opnieuw met dezelfde tien Nova-opdrachten en reken per formule en per bundel de marge uit bij volledig verbruik.
   - Haalt een actie de 75% niet, dan meld ik dat met het cijfer en krijgt die actie het laagste gewicht dat het wel haalt; ik verlaag geen marge stilzwijgend.

Verwacht resultaat voor de klant: Essential gaat van ongeveer tien acties naar tientallen vragen per maand. Het exacte aantal geef ik pas na de meting.

## Volgorde van uitvoering

1. Deel 2 (klein, los van de rest).
2. Deel 3: besparen, meten, gewichten toepassen.
3. Deel 1: gedeelde laag → Google Ads → Meta → ChatGPT Ads → bewijs met jouw account → website.
4. Alle tests, de schermen in NL/FR/EN op gsm en computer, en één kort verslag.

## Technische details

- Advertenties: nieuwe tabellen `ad_accounts`, `ad_campaigns`, `ad_changes` per `org_id` + werkruimte met RLS; schrijven alleen via rolgecontroleerde SQL-functies. Nieuwe capability-sleutels `ads.create_campaign`, `ads.set_status`, naast `ads.adjust_budget`, alle met verplichte goedkeuring. Connectors `google_ads`, `meta_ads`, `openai_ads` in `src/lib/registry/connectors.ts`.
- Per klant eigen OAuth voor Google (bereik advertentiebeheer, hergebruik van de bestaande popup-relay en versleutelde opslag) en Meta; ChatGPT Ads via een sleutel per account op `api.ads.openai.com`. Serveroproepen alleen in serverfuncties, met `consume_rate_limit` vóór elke buitenoproep.
- Bewijs met jouw account via de standaardkoppelingen `google_ads` en `meta_ads` (alleen het account van de bouwer), campagnes altijd gepauzeerd aangemaakt.
- Credits: `ensure_monthly_credit_grant` en `apply_stripe_subscription` sluiten de regel met ref `trial` uit van de som; `tests/sql/monthly_credits.sql` en `active_plan_required.sql` krijgen de nieuwe gevallen.
- AI: vaste gewichten in `src/lib/credits.ts` per capability; `meteredGenerate` reserveert en rekent het vaste gewicht aan, tokens en geraamde kost blijven in `ai_usage_events`. Contextselectie in `src/lib/ai/question-focus.ts` en `conversation-history.ts`. Het model blijft ongewijzigd.
- Na schema- of rechtenwijzigingen: `tests/sql/rls_isolation.sql` en `bunx vitest run`; daarna GitHub-status.

## Optionele ideeën

- Een lichter AI-model voor korte, eenvoudige vragen en het huidige model voor plannen en analyses. Dat verlaagt de kost het meest, maar korte antwoorden kunnen iets minder scherp zijn. Ik wijzig het model alleen als jij dat vraagt.
- LinkedIn-, TikTok- en Microsoft-advertenties op dezelfde gedeelde laag, elk met een eigen goedkeuring van die aanbieder.
