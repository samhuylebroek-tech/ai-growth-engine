# Bouwronde 21 dec 2026 (vervolg): ingelogde schermen, cijfers, taal en live databaseonderdelen

## Wat is gecontroleerd
- GitHub: tak gesynchroniseerd; de pakketcontrole faalde op een kritieke melding in het ontwikkelpakket vite 8.1.6. Bijgewerkt naar 8.1.7; lokale controle zonder bevindingen.
- Ingelogde app, onder het eigenaarsaccount in de voorvertoning, **alleen lezen**: 36 schermen op 1280×1800 en 390×844. Alle laden, geen paginafouten, geen horizontale overloop. Daarnaast uitgeprobeerd zonder iets te bewaren: cookiekeuze, mobiel menu, zoekvenster, meldingenfilter, privacytabblad.
- Geen schrijfactie op echte gegevens uitgevoerd; bewaren, AI-aanvragen en uploads zijn dus nog niet in de praktijk bewezen.

## Hersteld
1. Totalen stopten stil bij 1.000 rijen (omzet, uitgaven, AI-kosten, verbruik op de abonnementspagina, KPI-historiek, rapporten). Deze lijsten worden nu volledig gelezen (`readAllRows`), met een eerlijke "te veel"-melding boven het plafond.
2. Dubbelklikken kon credits twee keer toekennen (eigenaarscentrum) of facturatiegegevens/KPI-archivering dubbel versturen.
3. Verwijderen dat de database stil weigert (documenten, notities bij taken) meldt dat nu; knoppen volgen de echte rechten.
4. "Niets vraagt aandacht" verscheen ook als taken of koppelingen niet gelezen konden worden.
5. Een mislukte plancontrole zei "geen actief abonnement"; een mislukte lezing in het eigenaarscentrum zei "geen toegang".
6. KPI-detail toonde "nog geen waarden" tijdens laden of bij een leesfout.
7. "Open werkruimte" bij vier specialisten leidde terug naar dezelfde pagina.
8. Opnieuw-knoppen bij leesfouten (bedrijfscijfers, kansen, kosten, KPI-detail).
9. Kansen toonden alleen de 60 nieuwste.
10. Dubbele sleutel in de app-schil (waarschuwing op elke pagina).
11. Zoekresultaten toonden de interne sleutel `growth_officer:` voor gesprekstitels.
12. Alle 120 zinnen die serverfuncties teruggeven bestaan nu in NL en FR, ook bij bewaarde foutteksten in meldingen en taakuitvoering; een test bewaakt volledigheid.
13. Noodfoutpagina in drie talen en zonder script.
14. Contactlink in elke publieke voettekst; niet-onderbouwde belofte "bespaar elke week uren" verzacht.

## Nieuw
- Melding bovenaan de app wanneer de proefperiode binnen drie dagen afloopt, voorbij is, of het abonnement niet actief is.
- Dringende bedrijfswaarschuwingen (budget, doelen, vastgelopen werk) in Meldingen.
- Eén hoofddoel per bedrijf: een nieuw hoofddoel zet het vorige terug; bestaande dubbele hoofddoelen kan een bewerker opruimen.
- Overzicht van goedgekeurde plannen die hetzelfde kanaal gebruiken voor verschillende doelen.

## Live database (door de eigenaar goedgekeurd op 21 dec)
- 0105-regel (drizzle 0101): hoofddoel alleen door bewerkers.
- 0060 Kansen, 0097/0098 inkomende koppelingen, 0102 privacyverzoeken, 0106 conceptbewaring voor bewerkers, plus indexen (drizzle 0102–0107).
- Rechtencontrole groen: geen tabel leesbaar zonder aanmelden, geen TRUNCATE, alleen de vijf bewust publieke functies, rijbeveiliging overal aan. Basisscan zonder bevindingen.

## Niet bewezen / open
- Ingelogd bewaren, AI-aanvragen, uploads en de vijf sectorreizen: niet uitgevoerd (alleen-lezen afspraak; geen test-login).
- Live betalingen staan uit: na de proefperiode kan een klant geen abonnement kiezen. Dit is de grootste blokkade voor een commerciële lancering.
- Aanvraagformulieren staan op de live site uit; inschakelen vraagt eerst een limiet per bezoeker.
- Verzendende e-mail en de bereikbaarheid van info@upnova.be zijn niet gecontroleerd.

## Tweede controle van de overige ingelogde schermen (18 punten, alle hersteld)
- Organisatieoverzicht: afgekapte lijsten (kansen, initiatieven, toezeggingen, voorstellen) melden nu "te veel" in plaats van stil te ontbreken; een mislukte lezing toont een fout met opnieuw-knop in plaats van "nog geen strategie"; een mislukte rechtencontrole verbergt geen knoppen meer; geen interne codes of UTC-tijden in de beslissingshistoriek.
- Concurrenten: geen dubbele taken bij dubbelklik of mislukte lezing; doelkeuze uitgeschakeld tot de doelen geladen zijn; geweigerde wijzigingen worden gemeld.
- Bedrijfsbrein: bevestigen of verwijderen dat de database weigert, meldt dat nu.
- Kennismaking: een kans bewaren kan niet meer dubbel en ververst Bedrijfsbrein, Vandaag en Nova.
- Schrijfprofielen: dubbelklikbeveiliging en melding bij geweigerde wijziging.
- Verbeteringen en experimenten verversen nu ook Vandaag, Uitvoering en Nova.
- Bel bovenaan: geen "0 te beoordelen" meer; leesfout van taken wordt gemeld.
- Gegevensbronnen: Google toont "controleren" in plaats van "niet geconfigureerd" tijdens het laden; dubbele "geen resultaat"-regel weg.
- SEO: vertaalde fouten; mislukte lezing van de website toont geen leeg veld meer.
- Opgeloste tegenstrijdigheden ouder dan 500 beslissingen verschijnen niet meer opnieuw als open.
- Groei-economie: datum en percentage in de taal van de gebruiker.

Verificatie: 231 testbestanden / 1.517 tests groen, typecontrole en codekwaliteit zonder fouten (58 bestaande waarschuwingen), build in orde.
