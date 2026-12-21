# Google-gegevensbron — afronding en bewijs (21 december 2026)

## Status

**Geconfigureerd en technisch getest; echte Google-toestemming en een echte testproperty nog niet bewezen.** De eigenaar heeft de Client ID en Client secret via het beveiligde formulier opgeslagen. Geen credentialwaarden zijn getoond of gelogd. De Client ID heeft de verwachte vorm; de tijdelijke ondertekeningssleutel is lang genoeg. Preview, upnova.be en www.upnova.be staan in de bestaande origin-allowlist. Dit bewijst niet dat Google deze terugkeeradressen al kent of de benodigde diensten heeft ingeschakeld.

## Afgerond

- Google opent in een apart venster, niet in de ingebedde preview. Het oorspronkelijke appvenster blijft de aangemelde gebruiker en de verwerking van toestemming beheren.
- De publieke terugkeerpagina controleert de ondertekende tijdelijke state, de toegestane origin en het exacte terugkeerpad. Zij verricht geen tokenuitwisseling en schrijft niets; zij geeft slechts een eenmalige code en state aan het juiste appvenster door. De pagina is niet cachebaar, verwijdert de querystring, gebruikt no-referrer en een nonce-gebonden scriptbeleid.
- De aangemelde server controleert gebruiker, werkruimtebeheerder, PKCE, vervaldatum en de bestaande verzoeklimiet vóór tokenuitwisseling. De code wordt niet opnieuw uitgewisseld bij herladen.
- Toestemming alleen wordt niet als een gekoppelde bron gemeld. De app toont de daadwerkelijk toegankelijke properties, zonder standaardselectie. Search Console biedt uitsluitend geverifieerde websiteproperties, geen platformprofielen. Analytics leest alle begrensde accountpagina's en weigert onvolledige of herhaalde paginering.
- Tot de keuze wordt het refresh-token alleen in een kortlevende, versleutelde HttpOnly-cookie behouden, gebonden aan gebruiker, werkruimte en connector. Geen token bereikt browser-JavaScript of een onbeveiligde gegevenskolom.
- Bij de expliciete keuze worden de propertylijst en de toegang opnieuw gecontroleerd. Analytics controleert bovendien toegang tot de Data API-metadata. Alleen daarna gaat de sleutel naar de bestaande bewijs- en rolgecontroleerde versleutelde opslag.
- Een mislukte keuze blijft herstelbaar; een oude bestaande koppeling wordt niet vervangen door toestemming zonder keuze. Annuleren van de keuze is geen ontkoppeling van een bestaande bron.
- De importpaden controleren de gekozen property opnieuw. De koppeling importeert niet automatisch resultaten en schrijft niet naar Google.
- Meldingen en de bronkeuze zijn beschikbaar in Nederlands, Engels en Frans.

## Controles

- **37/37 gerichte tests** over acht bestanden: ondertekening, PKCE, versleuteling, cross-user/workspace/connector-weigering, geen opslag na alleen toestemming, selectie, toegangsintrekking, paginering, herladen en foutmeldingen. Dit zijn fixtures en gemockte transports, geen echte Google-OAuth-acceptatie.
- **12/12 browserchecks** als eigenaar op desktop (1280×1800) en telefoon (390×844): Analytics en Search Console geconfigureerd; uitleg en bronstart zichtbaar; geen vooraf getypte property; niet-toegestaan localhost-adres geweigerd en popup gesloten; geconfigureerde toestand na herladen; geannuleerde terugkeer zonder succesclaim; vervalste publieke callback geweigerd. Geen paginafouten of horizontale overloop. Geen echte Google-aanmelding of gegevensimport uitgevoerd.
- **Onafhankelijke codereview:** clean, nul critical, nul high. De latere kleine correctie verplaatste de toegang tot serverinstellingen van de route naar de server-only helper; de beveiligingsregressietest werd niet versoepeld.
- **Lint:** nul fouten, 58 bestaande waarschuwingen. Opmaakcontrole geslaagd.
- **Platformcodecontrole:** build OK na de laatste codewijziging.
- Eerste volledige regressie vond uitsluitend de hierboven genoemde grensregel voor serverinstellingen; die is hersteld. De herhaalde volledige regressie slaagt: **239/239 bestanden, 1.551/1.551 tests** (82 seconden).

## Eigenaarsactie bij Google

Instellingen en officiële documentatie staan ook in `.lovable/reviews/google-setup.md`.

Voeg in **Google Cloud → Google Auth Platform → Clients → dezelfde webapp → Authorized redirect URIs** toe, zonder bestaande adressen voor andere functies te verwijderen:

```text
https://id-preview--f3ac4c01-0bfb-43a0-908f-3d1c181ccf9c.lovable.app/api/public/integrations/google/return
https://upnova.be/api/public/integrations/google/return
https://www.upnova.be/api/public/integrations/google/return
```

Controleer in hetzelfde Google-project **Google Analytics Admin API**, **Google Analytics Data API** en **Google Search Console API**. De app vraagt slechts `analytics.readonly` of `webmasters.readonly`. Staat de externe OAuth-app nog in Testing, dan moet de tester bij de testgebruikers staan; een eventueel vereiste Google-verificatie voor algemene klanttoegang is niet gecontroleerd.

De preview kan na deze Google-instellingen getest worden. De eigen domeinen krijgen de nieuwe code pas bij publicatie; die is niet uitgevoerd. Gebruik voor de eerste echte koppeling een veilige testproperty met werkelijk verleende toegang, niet klantgegevens.

## GitHub en grenzen

Werkbranch: `product/operating-system-experience-blueprint`; open PR #1 naar main. Voor deze wijzigingen was HEAD `9fdb8d7` gesynchroniseerd, met Dependency audit, Unit tests, ESLint, Secret scan en Production build alle vijf groen. Dit is nadrukkelijk geen CI-bewijs voor de nieuwe wijzigingen. Implementatiecommit **2fa72898dd3ef54ded77d2992fe75834f07b7805** is lokaal bewaard. De directe controle na commit geeft GitHub-head **9fdb8d7**, **niet gesynchroniseerd** en **geen CI-run voor 2fa7289**. De platform-synchronisatie volgt na afsluiting; CI voor deze wijziging blijft daarom onbewezen. Deze rapportbijwerking krijgt een aparte documentatiecommit, waarvoor evenmin al een CI-run geclaimd wordt.

Geen migraties, rechtenwijzigingen, publicatie, merge, betaling, outbound e-mail of klantgegevensimport uitgevoerd. Andere integraties zijn niet uitgebreid.
