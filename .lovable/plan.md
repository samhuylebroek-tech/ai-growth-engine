# Google als gegevensbron afronden

## Doel
Google Analytics en Google Search Console veilig koppelbaar maken voor de eigen gegevens van elke klant. Dit staat los van aanmelden bij Upnova en van Search Console voor de Upnova-website zelf.

## Bevestigde huidige stand
- De app heeft al een Google-toestemmingsflow met alleen-lezen toegang, een beveiligde terugkeercontrole en versleutelde opslag via de bestaande serverfuncties.
- `GOOGLE_OAUTH_CLIENT_ID` en `GOOGLE_OAUTH_CLIENT_SECRET` ontbreken in de opgeslagen secrets. `INTEGRATIONS_STATE_SECRET` en `APP_PUBLIC_ORIGINS` zijn aanwezig; hun waarden en juistheid zijn nog niet gecontroleerd.
- De terugkeerpagina in de code is `/app/integrations/google` op een toegestane app-origin.
- Er zijn bestaande tests voor OAuth, gegevensimport en Search Console.

## Uitvoering
1. Open na goedkeuring opnieuw het beveiligde formulier voor de twee ontbrekende Google-inloggegevens. Geen waarden in de chat, code of logs.
2. Controleer de toegestane app-adressen en geef de exacte terugkeeradressen voor de Google-instellingen. Controleer of het Google-project de benodigde diensten en alleen-lezen toestemming ondersteunt. Ontbrekende accountinstellingen worden benoemd, niet als voltooid gemarkeerd.
3. Controleer de volledige koppeling: starten, annuleren, terugkeren, ontbrekende toestemming, verlopen toestemming, bewaren en ontkoppelen. Herstel alleen fouten binnen deze Google-gegevensbron.
4. Voor Search Console: lijst eerst de daadwerkelijk toegankelijke, geverifieerde properties; laat de klant kiezen bij meerdere passende properties en accepteer uitsluitend een nog toegankelijke keuze. Controleer dit ook vóór import. Voor Analytics controleert de app toegang tot de gekozen property voordat zij succes meldt.
5. Voer de relevante tests uit en controleer de app op desktop en mobiel. Test een echte koppeling en herladen alleen met een door de eigenaar toegestane testproperty; zonder die toegang blijft dat onderdeel expliciet onbewezen.
6. Commit eventuele oplossingen en controleer GitHub-synchronisatie en elke CI-controle voor de exacte commit.

## Technische grenzen
- Behoud de bestaande per-klant Google-toestemmingsflow; gebruik geen gedeeld workspace-account voor klantgegevens.
- Behoud rolcontrole, PKCE, ondertekende tijdelijke state, HttpOnly-cookie, origin-allowlist en server-only secrets.
- Geen migraties, publicatie, productiegegevensimport, externe schrijfacties, betalingen of wijziging van andere koppelingen.

## Resultaat en afhankelijkheden
Een korte oplevering maakt onderscheid tussen geconfigureerd, automatisch getest en echt gekoppeld. Het beveiligde formulier vraagt de eigenaar om de ontbrekende gegevens. Google-accountinstellingen en toestemming voor een testproperty kunnen verdere praktijkvalidatie blokkeren; die worden pas gevraagd wanneer de zelfstandig uitvoerbare controles klaar zijn.
