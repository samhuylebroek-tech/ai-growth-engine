# Fase 7 — Toegankelijkheid, privacy, gebruikersrechten en operatie

**8 december 2026 — gebouwd en intern getest; niet gepubliceerd, niet toegepast op de gedeelde database en niet juridisch of toegankelijkheidscertificeerd.**

Deze fase bouwt voort op fase 6. Productie, echte betalingen, echte e-mails, live publicaties en fase 7-goedkeuring blijven buiten deze ronde tenzij uitdrukkelijk anders bepaald.

## 1. Bewijsniveaus

| Begrip | Betekenis in dit rapport |
| --- | --- |
| Gebouwd | De functionaliteit bestaat in de code; geen bewijs dat elke gebruikersreis werkt |
| Getest | De genoemde concrete controle slaagt op de aangegeven omgeving |
| Synthetische test | Echte code met nagebootste of expliciet als QA benoemde input; geen echte klant of externe dienst |
| Browsergetest | De genoemde schermactie is echt in Chromium uitgevoerd |
| Geblokkeerd | Ontbrekende toegang of toestemming; niet als geslaagd meegeteld |

## 2. Juridische en privacybasis

- Aanbieder: **Mona**. Er wordt geen juridische vorm, adres of KvK-nummer verzonnen.
- Bewaartermijn na het stoppen van een account: **90 dagen**, vastgelegd in `src/lib/legal.ts` en in alle talen op de privacypagina.
- Ondersteunings- en privacy-e-mailadres: **info@mona.be**, bevestigd op 9 december 2026. De juridische pagina's tonen dit adres als e-maillink. Er is geen e-mail verstuurd en de werking van de mailbox is niet getest.
- Privacy-, cookie- en voorwaardenpagina zijn beschikbaar in het Nederlands, Engels en Frans via `/privacy`, `/cookies` en `/terms`.
- De cookiebanner gebruikt Google Consent Mode. Analytics staat standaard uit in de EU/EEA, het Verenigd Koninkrijk, Zwitserland, Canada en wanneer de locatie niet bepaald kan worden; elders staat analytics aan tenzij de visitor afwijst. Global Privacy Control dwingt afwijzing af.
- De banner claimt niet dat de site geen cookies plaatst. De hosting stelt een strikt noodzakelijke cookie in; Lovable's eigen analytics gebruikt geen cookies en identificeert visitors niet.

## 3. Gebruikersrechten

De interface in **Instellingen → Privacy** biedt:

1. een JSON-export van het eigen profiel, lidmaatschappen, eigen gesprekken, berichten en verwijderverzoeken;
2. een verwijderverzoek voor eigen persoonlijke gegevens, met uitdrukkelijke bevestiging;
3. een beëindigingsverzoek voor een klantorganisatie, alleen voor een organisatie-eigenaar;
4. intrekken van een nog open verzoek.

De serverfuncties in `src/lib/privacy.functions.ts` gebruiken alleen de geverifieerde gebruiker, projecteren expliciete velden, beperken de hoeveelheid data en markeren een afgekapte export als onvolledig. De tests in `src/test/privacy-rights.test.ts` controleren dit met een nagebootste caller-RLS-client; dit is geen echte database-eindtot-eindtest.

Voorstel **0102** legt de tabellen en rolgecontroleerde SQL-functies voor de verzoeken vast. Het is proefgedraaid op staging met 16/16 geslaagde controles en volledig teruggedraaid. Het is **niet** uitgevoerd op de gedeelde database. Er is nog geen automatische verwijdering of opschoning van opslag; een verzoek blijft een vastgelegd verzoek totdat een aparte, bevestigde uitvoering volgt.

## 4. Toegankelijkheid

Aangebrachte verbeteringen:

- springlink en één `<main>` op de publieke en toegangsschermen;
- zichtbare focusringen en input-contrast aangepast;
- grotere sluitknoppen in dialoogvensters en zijpanelen;
- tabbladnavigatie met roving tabindex op de publieke demo;
- autocomplete op het registratieveld;
- privacy-, cookie- en voorwaardenpagina's met springlink en focusbare hoofdinhoud.

Deze ronde claimt **geen WCAG-certificering**. De verificatiematrix is:

| Controle | Status |
| --- | --- |
| Chromium desktop en mobiel, publieke routes | Getest: `/`, `/pricing`, `/auth`, `/privacy`, `/cookies`, `/terms` hebben elk één `<main>`, een springlink, drie juridische links en geen horizontale overloop |
| Toetsenbordfocus en focusring | Deels getest: springlink en focusbare hoofdinhoud aanwezig; focusringen zijn in code versterkt, maar niet per schermlezer bewezen |
| Screenlezer (NVDA/VoiceOver) | Geblokkeerd: geen screenlezer in deze sandbox |
| iOS Safari en Android | Geblokkeerd: geen echte apparaten in deze sandbox |
| 200% zoom, 400% zoom, 320 px reflow | Geblokkeerd: niet als aparte browserproef uitgevoerd |
| Verminderde beweging en forced colors | Getest in Chromium: de publieke home laadt zonder horizontale overloop |

Bewijs: `evidence/browser-public.json`.

## 5. Beveiliging

De snelle databasecontrole meldt één actieve kritieke bevinding: `rate_limit_policies` is voor aangemelde gebruikers te breed leesbaar. Voorstel 0100 blijft nodig.

De diepgaande scan op de toenmalige code meldde tien actieve bevindingen: één kritieke CRM-telefoonbevinding, één kritieke leesbreedte op `rate_limit_policies`, en acht waarschuwingen rond AI-berichten, AI-reviewer, concurrentiecontroles, websiteanalyse, SEO-controles en officiële tarieven. De CRM-reparatie staat als voorstel 0099 klaar; de least-privilege-reparatie als voorstel 0100. Beide zijn niet uitgevoerd.

De database-linter meldt 208 bevindingen in zes categorieën: 6 tabellen met RLS maar zonder beleid, 1 functie met een instelbare search_path, 20 `SECURITY DEFINER`-functies die door `anon` uitgevoerd kunnen worden, 181 die door aangemelde gebruikers uitgevoerd kunnen worden, 200 niet-geïndexeerde foreign keys en 6 gevallen met meerdere permissieve beleidens. Dit zijn beoordelingstaken, niet automatisch fouten; geen enkele is in deze ronde aangepast.

De kiesbare AI-reviewer blijft een bewust gedocumenteerd restrisico: een workspace-lid kan de specialistiekeuze beïnvloeden, maar de review blijft adviserend en binnen de eigen workspace.

## 6. Operatie

- **Incidenten:** een beveiligingsincident wordt gemeld aan de eigenaar en krijgt een afzonderlijke technische analyse; er is nog geen geautomatiseerde melding.
- **Back-up en herstel:** de beheerde databasebackups zijn in deze ronde niet gecontroleerd. Een herstel moet worden geoefend voordat het als bewezen wordt beschouwd.
- **Ondersteuning:** het door de eigenaar opgegeven contactadres is info@mona.be; mailboxontvangst en beantwoording zijn niet getest. Dit is geen afgeschermde herstelmailbox.
- **Verwijdering:** voorstel 0102 registreert verzoeken; automatische opschoning is nog niet gebouwd of goedgekeurd.
- **Deelverwerkers:** Lovable Cloud/hosting en de Lovable AI-gateway worden gebruikt. Een volledig verwerkersregister ontbreekt nog.

## 7. Browserbewijs

De cookiebanner is in Chromium getest met een nagebootste EU-locatie:

- afwijzen slaat `analytics = denied` op;
- cookie-instellingen slaan een gekozen analytics-antwoord op;
- accepteren slaat `analytics = granted` op;
- de publieke routes blijven zonder horizontale overloop en met juridische links.

Dit bewijst de publieke bannerstroom, niet de ingelogde privacypaneelstroom.

## 8. Geblokkeerd

- volledige ingelogde klantreizen;
- interactieve Nova-tests per sector;
- externe integratietests met geautoriseerde klanttestaccounts;
- echte herstelmails, omdat er geen afgeschermde testmailbox is;
- productieaanpassingen, live migraties, echte betalingen, echte e-mails en publicaties.
