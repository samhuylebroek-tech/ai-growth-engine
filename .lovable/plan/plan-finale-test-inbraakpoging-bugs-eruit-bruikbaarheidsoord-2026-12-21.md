# Plan: finale test, inbraakpoging, bugs eruit, bruikbaarheidsoordeel en het volledige commandocentrum

## Wat ik nu al heb vastgesteld

- De snelle beveiligingscontrole van de database meldt geen problemen.
- De diepe beveiligingsscan van de code is gestart en loopt op de achtergrond (5 tot 15 minuten); het resultaat verwerk ik in stap 2.
- De databasecontrole toont 5 functies die zonder aanmelden aanroepbaar zijn (aanvraagformulier, inkomende koppeling, personeelscheck) en 8 tabellen die bewust volledig dicht staan. Die behandel ik als doelwit bij de inbraakpoging, niet als bewezen veilig.
- Er bestaat vandaag alleen een beperkt eigenaarsscherm (`/admin`: organisaties, creditprijzen, beveiligingspaneel). Het commerciële beheercentrum en de margemodule uit je documenten zijn nog niet gebouwd.
- Eerder nooit getest (staat zo in het werkoverzicht): AI-antwoorden, uploads en uitnodigingen met een actief abonnement, aanmelden als lid of lezer in de browser, echte betaling, mailaflevering.

## Stap 1 — Volledige testronde (alles aanklikken)

1. Alle publieke pagina's in NL, FR en EN, op computer en telefoon: menu, film, rondleiding, rekenmodule, prijzen, formulieren, cookies, juridische pagina's, foutpagina.
2. Aanmelden, registreren, wachtwoord vergeten, uitloggen, verlopen sessie.
3. Alle 40 ingelogde schermen: elke knop, elk tabblad, elk filter, lege toestand, laadtoestand en fouttoestand.
4. Echte schrijfreizen van begin tot eind: onboarding, bedrijfsbrein, document, doel, plan, taak, campagne, content met goedkeuring, concurrent, aanvraag, resultaten. Telkens bewaren, herladen, wijzigen, archiveren.
5. Nova: vraag stellen, creditverbruik, limiet bereikt, plan niet actief.
6. Elke gevonden fout krijgt een regel in een lijst met ernst, en wordt hersteld; daarna dezelfde stap opnieuw.

## Stap 2 — Zelf proberen in te breken

Ik val de app aan zoals een buitenstaander en zoals een kwaadwillige klant, op de testomgeving waar ik accounts mag aanmaken:

1. Zonder aanmelden: rechtstreeks gegevens opvragen en wijzigen via het publieke adres van de database, alle publiek aanroepbare functies met vervalste invoer, afgeschermde pagina's rechtstreeks openen.
2. Als klant A naar klant B: gegevens van een andere organisatie of een ander bedrijf lezen, wijzigen, verplaatsen; documenten van anderen downloaden; gesprekken van collega's lezen.
3. Rechten omhoog: als lezer of lid dingen doen die alleen een beheerder mag; zichzelf eigenaar of platformbeheerder maken; een uitnodiging misbruiken.
4. Geld en credits: zichzelf credits geven, een abonnement activeren zonder betalen, betaalmelding vervalsen, credits dubbel terugkrijgen, limieten omzeilen.
5. Invoer: schadelijke code in tekstvelden, documenten en webadressen; Nova via een document of website laten misleiden; servers intern laten aanspreken via een webadres; te grote of valse bestanden.
6. Inkomende koppelingen en formulieren: vervalste handtekening, herhaalde aanvraag, overbelasting.
7. Verzonden informatie: geheime sleutels in de code of pagina, ruwe foutmeldingen, ontbrekende browserbeveiliging, kwetsbare pakketten.
8. Alle bevindingen van de diepe scan.

Elk gat dat opengaat wordt gedicht en krijgt een blijvende automatische test, zodat het niet terugkomt.

## Stap 3 — Kan iemand er echt mee werken?

Ik doorloop de app als een nieuwe ondernemer zonder voorkennis, van registreren tot een eerste goedgekeurd stuk content en een eerste resultaat, en geef je een eerlijk oordeel per onderdeel: werkt, werkt deels, werkt niet, niet te testen. Met wat een gebruiker nog tegenhoudt, in volgorde van belang. Geen gunstig oordeel zonder dat ik het zelf heb zien werken.

## Stap 4 — Het volledige commandocentrum

Ik lees "commandocentrum" als het beheercentrum voor jou als eigenaar van Upnova, zoals in je commerciële documenten. Eén plek, alleen voor de platformeigenaar, met deze onderdelen:

1. Overzicht: klanten per formule, proefperiodes, terugkerende omzet, creditverbruik, waarschuwingen.
2. Klanten: zoeken, formule, status, verbruik, geschiedenis per klant.
3. Formules en prijzen: bekijken en aanpassen, met reden en geschiedenis.
4. Credits: saldo en verbruik per klant, correctie met verplichte reden, vaste credits per actie (1/3/5/10/15/20), bundels (100/€9, 300/€24, 750/€49), meldingen bij 50/80/100%.
5. Promoties: kortingscodes met begin, einde en maximum; geen valse schaarste.
6. Facturen en betalingen: overzicht (testmodus tot je live betalingen goedkeurt).
7. Marge per klant, functie en formule: kosten tegenover omzet zonder btw, streefwaarde 80–85%, minimum 75%, kritiek onder 65%, "onvoldoende kostendata" waar dat zo is, simulaties; alleen aanbevelingen, nooit automatisch wijzigen.
8. Rapporten met CSV-download.
9. Beveiliging en logboek: wie wijzigde wat en waarom.

Als je met "commandocentrum" het startscherm van de klant bedoelt (Bedrijfsoverzicht in de app), zeg het bij het afkeuren van dit plan; dan vervang ik stap 4.

## Volgorde en oplevering

1. Stap 2 en 1 eerst (gaten en fouten), dan stap 3 (oordeel), dan stap 4 (commandocentrum), gevolgd door een korte herhaling van stap 1 en 2 op het nieuwe deel.
2. Eén rapport met: gevonden en herstelde fouten, gevonden en gedichte gaten, wat niet getest kon worden en waarom, het bruikbaarheidsoordeel.
3. Alle automatische tests, de vijf GitHub-controles en een nieuwe beveiligingsscan moeten groen zijn voor ik iets "klaar" noem.

## Wat ik niet doe zonder jouw aparte akkoord

- Publiceren, echte betalingen, e-mails naar echte mensen.
- Wijzigingen aan de live database: stap 4 heeft nieuwe tabellen nodig (correcties, promoties, bundels, kostenregistratie, vaste creditgewichten). Die leg ik eerst als voorstel met reden, impact en terugdraaipad aan je voor, zoals je prijsdocument vraagt. Beveiligingslekken in de database leg ik op dezelfde manier voor, met voorrang.
- Echte klantgegevens aanraken tijdens de inbraakpoging; aanvallen gebeuren met testaccounts.

## Technische details

- Aanvalstests: anon- en authenticated-aanroepen op PostgREST en alle 190+ SECURITY DEFINER-functies (rolcheck, `search_path`, proof-parameters), RLS-isolatie via `tests/sql/rls_isolation.sql` op staging, storage-paden, `createServerFn`-handlers (21 bestanden) op ontbrekende auth-middleware en invoervalidatie, `/api/public/*` (Stripe-webhook, integratie-webhooks, Google-popup-relay) op handtekening en replay, SSRF in websitecontrole, prompt-injectie via `quoteUntrusted`, CSP/headers, bundel-scan op geheimen, `dependency_scan`.
- Herstel volgt de projectregels: geen service-role in app-code, privileged wijzigingen via rol-gecontroleerde SQL-functies, elke regel met een vitest- of SQL-test.
- Commandocentrum: uitbreiding van `/admin` met tabbladen en serverfuncties die de exacte rol Platform Owner eisen en gesloten falen; nieuwe gegevens via migratievoorstellen 0111 en verder met rollback; kosten uit `ai_usage_events` en `ai_call_receipts`; berekeningen als pure functies in `src/lib/` met tests; alle teksten NL/FR/EN.
