# Fase 7 — operationele draaiboeken

9 december 2026. Voorbereide procedures, geen bewijs van uitgevoerde productieacties. Er is geen achtergrondmonitor, automatische e-mailmelding of automatische verwijderdienst geactiveerd.

## Verantwoordelijkheid en vrijgave

| Onderwerp | Bevoegde rol | Vooraf nodig | Bewijs na uitvoering |
| --- | --- | --- | --- |
| Support en privacy | Mona, via info@mona.be | Bevestiging dat de mailbox wordt gelezen; geen ontvangstproef in deze ronde | Ontvangst, reactie en afhandeling van een geautoriseerd testbericht |
| Incidenttriage | Werkruimtebeheerder voor eigen werkruimte; organisatiebeheerder voor eigen organisatie; Platform Owner voor platformacties | Geldige normale toegang; MFA waar vereist | Tijdlijn, getroffen scope, reden, auditverwijzing en herstelbesluit |
| Back-up/herstel | Bevoegde eigenaar van de omgeving | Afzonderlijke toestemming en geïsoleerd hersteldoel | Back-updatum, herstelduur, integriteitscontrole en terugkeerbesluit |
| Privacyverzoek beoordelen | Platform Owner, met MFA volgens voorstel 0102 | Afzonderlijke goedkeuring van 0102 en veilige QA-toegang | Verzoek-ID, beoordelaar, besluit en auditgebeurtenis |
| Accountsluiting/verwijdering | Afzonderlijk bevoegde uitvoerder | Expliciete opdracht en uitgewerkt verwijderplan | Per gegevenscategorie wat is verwijderd, behouden of geblokkeerd |

Er zijn geen responstijden, bereikbaarheidstijden, hersteldoelen of juridische uitzonderingen vastgesteld. Die worden niet als garantie aan klanten gepresenteerd.

## Handmatige incidentprocedure

1. Leg tijd, symptomen, betrokken organisatie/werkruimte en bron vast, zonder tokens, wachtwoorden of onnodige klantinhoud.
2. Bepaal de kleinste passende afscherming met de bestaande stopfuncties; leg de reden vast. Verander geen accounts rechtstreeks en gebruik geen herstelmail zolang veilige testopvang ontbreekt.
3. Controleer de beschikbare audit- en gebruiksregistraties via normale bevoegdheden. Een bestaande scan is gedateerd bewijs, geen permanente garantie.
4. Behandel onzekere AI-uitkomsten als onzeker. Voer geen inference opnieuw uit en pas geen creditledger rechtstreeks aan.
5. Beschrijf oorzaak, impact, reparatie en regressietest. Heropen alleen de stoplaag die daadwerkelijk is gezet, na expliciet herstelbesluit.
6. Beoordeel met de verantwoordelijke of betrokkenen of een toezichthouder moeten worden geïnformeerd. Deze documentatie is geen juridisch oordeel en verstuurt geen melding.

Vóór een toekomstige release: handmatig open bevindingen, exacte-commit CI, foutmeldingen en geweigerde toegang controleren. Frequentie en wachtdienst zijn nog niet vastgesteld; geen continu toezicht wordt beloofd.

## Herstelproef — nog niet uitgevoerd

1. Laat de bevoegde eigenaar aantonen welke back-ups beschikbaar zijn en welke gegevenscategorieën zij dekken. Vul geen veronderstelde bewaartermijn in.
2. Kies na afzonderlijke toestemming een herstelomgeving die geen productieverbindingen, betaalacties, e-mails of publicaties kan uitvoeren.
3. Herstel alleen de toegestane gegevens. Controleer relaties, toegangsisolatie en kritieke gebruikersstromen; meet de daadwerkelijke herstelduur.
4. Leg ontbrekende opslagbestanden, externe configuratie en uitgesloten gegevens apart vast. Een databaseback-up bewijst niet dat bestanden of externe diensten herstelbaar zijn.
5. Laat de eigenaar besluiten over terugkeer. Een proef in een tijdelijke omgeving geeft geen toestemming voor productieherstel.

## Privacyverzoeken en 90 dagen

- Indienen registreert een verzoek; het sluit geen account en verwijdert niets.
- De beoordeling uit voorstel 0102 registreert een bewaartermijn, maar voert geen daadwerkelijke accountsluiting uit. De interface maakt dit onderscheid zichtbaar.
- De gekozen 90 dagen gelden na beëindiging. De daadwerkelijke sluiting, de juridische basis en het startmoment moeten bij een toekomstige uitvoering aantoonbaar overeenkomen; een geregistreerde datum is op zichzelf geen sluitingsbewijs.
- Inventariseer vóór verwijdering: profiel, lidmaatschappen, eigen gesprekken/berichten, persoonlijke documenten, gedeelde bedrijfsrecords, opslagbestanden, verzoekhistorie, audit- en financiële registraties en externe kopieën.
- Voer geen verwijdering van gedeelde bedrijfsgegevens uit vanuit een persoonlijk verzoek zonder bevoegd besluit. Bepaal per categorie de grondslag en eventuele legale uitzondering; verzin geen extra bewaartermijn.
- Bevestig verwijdering pas na afzonderlijk uitvoeringsbewijs. Markeer een verzoek nooit afgerond uitsluitend omdat de 90 dagen voorbij zijn.

Er is geen automatische opschoning gebouwd of geactiveerd. Voorstellen 0099, 0100, 0101 en 0102 blijven afzonderlijke besluiten met hun eigen rollback; deze ronde voert ze niet uit.

## Verwerkersinventaris — voorbereidend

| Dienst | Bekend gebruik uit het project | Nog te bevestigen |
| --- | --- | --- |
| Lovable Cloud en hosting | Aanmelding, applicatiegegevens, opslag en hosting | Contractuele rol, actuele subverwerkers, locatie, doorgiftewaarborgen en back-updekking |
| Lovable AI Gateway | Metered AI-verzoeken; geselecteerde context kan naar het gekozen model gaan | Actuele modelleveranciers, verwerkingsovereenkomst en eventuele retentie per model |
| Stripe, testmodus | Test-abonnementen en geverifieerde webhookverwerking | Productievrijgave en afspraken vóór echte betalingen |
| Door de gebruiker gekozen koppelingen | Alleen na expliciete configuratie en bevoegdheid | Per aansluiting toestemming, gegevenscategorieën, scopes, retentie en intrekking |

Dit is geen volledig of juridisch gevalideerd verwerkersregister. info@mona.be is een contactadres, niet bewijs dat een mailboxprovider of herstelmaildienst is geconfigureerd.

## Releaseblokkades

Veilige ingelogde QA-toegang, geïsoleerde testmailopvang, geautoriseerde externe testaccounts, daadwerkelijke herstelproef, juridische beoordeling en echte apparaten/schermlezers blijven open. Geen merge, publicatie, gedeelde migratie of echte externe actie volgt automatisch uit dit draaiboek.