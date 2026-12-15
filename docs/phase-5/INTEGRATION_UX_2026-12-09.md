# Integraties, Nova en UX — vervolg op 9 december 2026

## 1. Scope en veiligheid

Deze ronde volgt op de expliciete opdracht van 9 december 21:42 UTC om alle masterplanfasen, integraties en UX verder te bouwen. Er zijn geen database-migraties, productiewijzigingen, merges, publicaties, echte betalingen, e-mails, advertenties of externe accountwijzigingen uitgevoerd. Alle nieuwe schermtests gebruiken gemockte gegevens en serverantwoorden; ze zijn geen ingelogde end-to-endtests of echte provideracceptatie.

## 2. Concrete productverbeteringen

### Valuta's en metingen
- Een gevolgde omzetmaatstaf in EUR markeert USD niet langer ten onrechte als gevolgd.
- De gekozen munt moet exact overeenkomen met de maatstaf die de import gebruikt.
- Bij een mislukte lezing van gevolgde maatstaven is de volgstatus “onbekend” en kan geen dubbele maatstaf worden gemaakt.

### Integratielevenscyclus en fouttoestanden
- Koppelen, ontkoppelen, importeren en maatstaven volgen verversen nu ook de gedeelde integratiehub voor dezelfde organisatie en werkruimte.
- Een reeds lopende import geeft een eigen informatieve melding; een deels geslaagde import een waarschuwing; geen van beide wordt als nieuwe volledige voltooiing aangemeld.
- Een reeds afgeronde import wordt niet opnieuw als nieuwe import met nullen gepresenteerd.
- Mislukte lezingen van koppelingsstatus, importgeschiedenis en gevolgde maatstaven krijgen een duidelijke fouttoestand en een herstelknop. Ze lijken niet langer op “niet gekoppeld”, “geen geschiedenis” of “niets gevolgd”.

### Nova en mobiel
- “Nieuw gesprek” wist nu ook geselecteerde campagne-/taakverwijzingen, de concepttekst en de duurdere diepe-analysemodus. De volgende vraag gebruikt de gewone verzendroute zonder oude verwijzingen.
- De mobiele gesprekskeuze toont dezelfde laad- en foutstatus en dezelfde herstelknop als de desktopgeschiedenis.

### Betrouwbaarheid van concurrentieclaims
- Zowel de specifieke strategie-invoer als de gedeelde bedrijfscontext presenteert concurrentieclaims als **door het team aangeleverd en onafhankelijk onbevestigd**.
- Een opgeslagen `verified_fact`-classificatie, snapshotverwijzing, bron-URL of relevantiemarkering geldt niet meer als onafhankelijk bewijs.
- Handmatige observaties blijven zichtbaar met bron en datum; ze worden niet verwijderd of globaal genegeerd.
- **Restrisico:** de database kan dergelijke records nog steeds met een hoge betrouwbaarheidsclassificatie opslaan. Deze codebeperking stopt de vertrouwensescalatie naar de onderzochte Nova-/strategie-invoer, maar vervangt geen afzonderlijke databasehardning. De bevinding wordt daarom niet zonder nieuwe scan als volledig opgelost gemarkeerd.

## 3. Testbewijs

- **77/77 gerichte tests geslaagd** over negen testbestanden: valuta's, importlevenscyclus, queryfouten, Nova-reset, mobiele geschiedenis, vertalingen, context en concurrentieclaims.
- Nieuwe schermtests: `read-only-connection.test.tsx`, `integrations-screen.test.tsx`, `integration-read-state.test.tsx` en `growth-officer-screen.test.tsx`.
- Nieuwe beveiligingstest: `competitor-claims.test.ts`; bestaande `context.test.ts` controleert dat bevestigde bedrijfsfeiten niet worden verlaagd.
- Typecontrole: **geslaagd**.
- Formatteringscontrole: **geslaagd**.
- Platformbouw: **build OK**.
- Volledige regressiereeks: **wordt na de lopende run ingevuld**.

## 4. Integratietoegang op dit moment

Read-only gecontroleerd:
- Er is een toegankelijke Search Console-verbinding met twee geverifieerde eigendommen: `sc-domain:foodloapp.com` en `sc-domain:terranoble.be`.
- De eigenaar koos `sc-domain:foodloapp.com` voor een alleen-lezen test. De propertylijst is opnieuw opgehaald en de exacte keuze is opnieuw als geverifieerd eigendom bevestigd. De zoekanalyse voor 1–7 december 2026 gaf HTTP 200 met zeven dagregels. Er zijn geen schrijfacties, sitemaps of URL-inspecties uitgevoerd. **Dit bewijst echte accounttoegang via de bestaande verbinding, nog niet de volledige klantkoppeling binnen Upnova.**
- De bestaande Stripe-sandboxverbinding van Upnova blijft gescheiden van Stripe als klantgegevensbron.
- Voor GA4, HubSpot, Google Ads, Meta, LinkedIn, e-mail en WordPress is in deze werkruimte geen bestaande verbonden testaccount gevonden.

Er zijn geen nieuwe verbindingen gemaakt en geen tokens, callbacks of accountrechten gewijzigd.

## 5. Nog geblokkeerd

- stagingmail, e-mailbevestiging en veilig wachtwoordherstel;
- normale QA-aanmelding en de vijf volledige sectorreizen;
- interactieve Nova-kwaliteitsacceptatie met echte gebruikersstromen;
- echte provideracceptatie met geautoriseerde testaccounts;
- volledige commerciële vrijgave en productieactivatie.

## 6. Commit, GitHub en CI

Wordt na de volledige regressiereeks en post-commitcontrole ingevuld. Eerdere groene commits gelden niet als bewijs voor deze wijzigingen.
