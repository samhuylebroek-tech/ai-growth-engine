# Google-gegevensbron: instellingen bij Google

> **Actuele blokkade (21 december, 19:21 UTC):** de eerste echte Search Console-proef werd door Google geweigerd met **Error 400: redirect_uri_mismatch**. De app verstuurde het exacte previewadres hieronder. Controleer in Google Cloud dat dit adres exact, inclusief `/api/public/integrations/google/return` en zonder extra slash, bij **Authorized redirect URIs** van **dezelfde webapp als de opgeslagen Client ID** staat en dat de wijziging is bewaard. Als het adres er al staat, controleer dan vooral of de Client ID uit diezelfde webapp komt. Er is niets gekoppeld of opgeslagen.

De Client ID en Client secret zijn veilig ontvangen. De app laat klanten hun eigen Google-account verbinden; de gedeelde Search Console-koppeling van de eigenaar wordt hiervoor niet gebruikt.

## Terugkeeradressen

Voeg bij **Google Cloud → Google Auth Platform → Clients → jouw webapp → Authorized redirect URIs** de onderstaande adressen exact toe. Laat bestaande adressen voor andere functies staan.

Voor de huidige preview:

```text
https://id-preview--f3ac4c01-0bfb-43a0-908f-3d1c181ccf9c.lovable.app/api/public/integrations/google/return
```

Voor na publicatie op de eigen domeinen:

```text
https://upnova.be/api/public/integrations/google/return
https://www.upnova.be/api/public/integrations/google/return
```

Er is niets gepubliceerd. De domeinadressen leveren deze wijziging pas na publicatie.

## Diensten en toestemming

Controleer in hetzelfde Google-project of **Google Analytics Admin API**, **Google Analytics Data API** en **Google Search Console API** aanstaan. De app vraagt uitsluitend `analytics.readonly` of `webmasters.readonly`, afhankelijk van de gekozen bron.

Als de externe Google-webapp nog in **Testing** staat, moet het Google-account waarmee je test bij de toegestane testgebruikers staan. Toegang voor alle klanten is pas bewezen nadat de vereiste Google-publicatiestatus en eventuele verificatie zijn afgerond.

De app toont na toestemming de werkelijk toegankelijke properties. Er wordt niets automatisch geselecteerd of geïmporteerd. Kies alleen een veilige testproperty voor de eerste praktijkproef.

## Wat ik niet kon controleren

De opgeslagen inloggegevens hebben de verwachte vorm, maar ik heb geen beheerverbinding met jouw Google Cloud-project. De Google-instellingen, daadwerkelijke accounttoestemming en een echte koppeling zijn daarom niet onafhankelijk bevestigd.

## Officiële informatie

- [Google: OAuth-webserverflow en exacte redirect URI](https://developers.google.com/identity/protocols/oauth2/web-server)
- [Google: OAuth-clients beheren](https://support.google.com/cloud/answer/15549257?hl=en)
- [Google: testgebruikers en publicatiestatus](https://developers.google.com/identity/protocols/oauth2/production-readiness/overview)
- [Google: Analytics Admin API](https://developers.google.com/analytics/devguides/config/admin/v1)
- [Google: Analytics Data API inschakelen](https://developers.google.com/analytics/devguides/reporting/data/v1/quickstart)
