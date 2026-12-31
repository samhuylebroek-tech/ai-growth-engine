# Lanceringsronde: productafwerking en beveiliging (21 dec 2026)

Opdracht: alles bouwen tot het domein effectief gekoppeld kan worden, eerdere verzoeken nalopen, daarna maximale beveiliging.

## Domein
- `upnova.be` (primair) en `www.upnova.be` zijn gekoppeld; DNS-records kloppen. De site wordt pas zichtbaar na publicatie; publiceren is bewust niet uitgevoerd.
- Vast voorkeursadres per publieke pagina (canonical + og:url op `https://upnova.be`), `sitemap.xml`, en `robots.txt` die app-, aanmeld- en API-paden uitsluit.

## Productafwerking (uit de controle van alle eerdere verzoeken)
- Leesfouten niet langer als "leeg": websitecontrole-historiek, reeds gemaakte SEO-taken (voorkomt dubbele taken), budgetaanvragen/-historiek/-campagnes, teamleden en uitnodigingen, melding van wachtende externe acties.
- Klanten zien geen ruwe Engelse databasefouten meer (21 plaatsen); één vertaalde algemene melding, detail in de console.
- Aanmeldfouten vertaald (NL/FR/EN) en zonder providertekst; aparte melding voor zwak of gelekt wachtwoord, ook bij herstel.
- Concurrentietaken en -briefings, SEO-taakomschrijving, datums en getallen in de gekozen taal; offlinepagina in drie talen.
- Toegankelijkheid: gelabelde facturatievelden, benoemde bewerkknop, skip-link op de sectorpagina.
- "Aan de slag": juiste eerste stap en klantgerichte statuswoorden.

## Beveiliging
- Elke pagina krijgt browserbeveiliging: geen type-raden, beperkte referrer en apparaattoegang, HTTPS-vastlegging; op publieke adressen bovendien een inhoudsbeleid zonder jokerdomeinen en een verbod op insluiten in andere sites. Voorbeeld- en lokale adressen blijven insluitbaar voor de editor.
- Testbetalingen worden op het publieke adres geweigerd (server en scherm): ze zouden anders gratis een betaald plan en credits ontgrendelen.
- AI-antwoorden tonen nooit externe afbeeldingen (lekkanaal bij verborgen instructies); links openen veilig.
- Webhooks: body wordt begrensd gelezen (ook zonder opgegeven lengte); Stripe-handtekening in constante tijd en met geldige tijdstempel; providerdetails blijven in het serverlog.
- Geüploade documenten: eerste bytes moeten bij het bestandstype passen vóór verwerking.
- Terugkeerpad na aanmelden weigert `//`-paden; betaaltabblad houdt geen verwijzing naar de app.
- Aanmeldinstellingen (live): controle op gelekte wachtwoorden aan; huidig wachtwoord vereist bij wijzigen.
- Scans: basisscan zonder bevindingen; diepe scan 8 bevindingen: 1 hersteld (testbetalingen), 5 bewust ontwerp (websitecontrole door bewerkers, met bestaande SSRF- en limietbescherming), 2 open (zie hieronder).

## Bewijs
- 225 testbestanden / 1.498 tests groen; lint 0 fouten / 58 bestaande waarschuwingen; typecontrole en build OK.
- Browser: 18/18 publieke pagina-/aanmeldgrenscontroles op desktop en mobiel mét het inhoudsbeleid afgedwongen, 0 overtredingen, 0 paginafouten.
- Niet bewezen: ingelogde schermen onder het inhoudsbeleid, en alle ingelogde schrijfreizen (geen QA-login).

## Open
1. Databasevoorstel 0104 is goedgekeurd en toegepast (rechten op interne triggerfuncties ingetrokken, vast zoekpad, collega-namen alleen bij actieve organisatie). Rechtencontrole 7/7 groen. De isolatiesuite is niet op de live database gedraaid omdat ze tijdelijke accounts aanmaakt; een schrijfactie door een aangemelde gebruiker is daarna dus nog niet in de praktijk bevestigd.
2. Ontwerpkeuze: elk werkruimtelid kan een doel "primair" maken en zo taken vooraan in de automatische wachtrij zetten. Beperken tot beheerders vergt een rechtenwijziging.
3. Formulier voor publieke aanvragen heeft alleen een limiet per formulier; staat in productie uit. Vóór inschakelen: limiet per bezoeker.
4. Live betalingen, verzendende e-mail, en de staging-QA-login blijven eigenaarsacties.
5. GitHub/CI op de nieuwe commits na synchronisatie controleren.
