# Mail en domein — voorbereiding, geen configuratie of verzending

## Actueel bevestigd

Upnova.be staat niet als ingesteld maildomein in deze workspace; projectstatus `not_started`. Dat betekent dat Upnova-branded mail niet klaar is, NIET dat de standaard authenticatiemails onmogelijk zijn. Er is geen echte mail gestuurd om dat te testen. De bekende afgeschermde stagingopvang en bruikbare QA-wachtwoorden zijn niet beschikbaar.

info@upnova.be, noreply@upnova.be en support@upnova.be zijn gewenste adressen. Geen mailbox, ontvangende persoon of verzending is bewezen. Domein/DNS/SMTP/OAuth/externe wijzigingen zijn verboden zonder apart besluit.

## Twee afzonderlijke stromen

| Stroom | Start en verantwoordelijkheid | Voorbereiding/acceptatie |
|---|---|---|
| Accountbevestiging, password reset, invite, magic link, email change, reauthentication | Auth-provider triggert; bij managed branded mail de zes ondersteunde authtemplates en signature-checked auth-handler | Alleen de officiële scaffold na toestemming/domeinsetup; geen handgeschreven auth-hook, OTP-generator of accountomweg. Verifieer alle zes types, URL/expiratie, foutstatus en echte geïsoleerde aflevering. |
| Team-/goedkeurings-/systeemmeldingen en verwachte beveiligingsnotices | Vast, caller-gecontroleerd serverevent, één gerechtigde ontvanger | Officiële app-mailtemplate registry/serverhelper. Alleen eventgegevens die ontvanger mag zien; idempotency key event-ID + template; geen willekeurig browseradres/template of generieke mailendpoint. |

Voor appmails beheert Lovable aflevering, retry, limieten, suppression en unsubscribe. Geen mailqueue, mailtabellen, cron of nieuwe SQL maken. Een uitgevoerde apphandeling en mailaflevering zijn aparte uitkomsten. Verzending bevestigd is niet hetzelfde als inbox/gelezen; logging geeft geen delivered/opened-bewijs. Geweigerde/suppressed ontvangers niet omzeilen; rate-limits respecteren.

## Template-inhoud die na toestemming moet worden gebouwd

Alle templates in NL/FR/EN, Upnova als zichtbare afzender en Nova als assistentnaam. Mona blijft juridische aanbieder. Geen klantresultaten, promotie of gevoelige businessinhoud in mail.

- Bevestiging: doel, beveiligde providerlink, wat te doen als niet aangevraagd.
- Herstel: providerlink, eenmaligheid/verval volgens echte instellingen, geen wachtwoord of token in logs.
- Uitnodiging: uitnodigende organisatie en expliciete acceptatie; geen automatisch lidmaatschap.
- Beveiliging: werkelijk geregistreerde gebeurtenis, tijd en passende actie; geen gefingeerde incidentmelding.
- Team/goedkeuring: concrete taak of exacte contentversie; link naar het beschermde product, geen goedkeuring door enkel mail openen.
- Systeem: alleen relevante actie/gebeurtenis voor de ontvanger, duidelijke fout/herstelstap.

Reply-to pas op een echt gemonitord info/supportadres. Noreply wordt afzender zodra het domein en de gekozen setup correct geverifieerd zijn. Voor staging eerst aantoonbare mailopvang; geen testmail naar een echte klant of ongecontroleerd adres.

## Resend / Postmark

Het masterplan vraagt onderzoek, geen providerselectie of activatie. Beide zijn externe routes waarvoor een aparte account/secret/domeinconfiguratie nodig zou zijn. Er is geen implementatie, verbinding, prijs of aflevergarantie geverifieerd. De huidige Lovable-guides bepalen managed mail als standaard en officiële scaffolding voor Cloud-authtemplates; een externe provider is een afzonderlijke expliciete keuze, geen stille fallback. Geen dubbele DNS-delegatie op dezelfde mail-subdomain combineren.

## Domeinprocedure — nog niet uitgevoerd

Na aparte toestemming: neem de exacte records over uit de echte domeininstelling, controleer root/www en TXT-eigendom, HTTPS/SSL en de gekozen mailafzender. Verifieer SPF/DKIM/DMARC op de gekozen echte setup. Geef geen standaard A-adres of NS-record uit geheugen; deze ronde zijn geen recordwaarden verkregen. De masterplan-DNS-/mailbox-/SMTP-/callbackgrens blijft van kracht.

Het bestaande product mag niet naar een stagingbackend worden omgezet. Staging draait via het bestaande staging-appscript met allowlisted omgeving. Normale QA-signin/uitnodiging/herstel alleen nadat die geïsoleerde omgeving én mailopvang bewezen zijn; geen auth.users-mutaties of automatische bevestiging.

## Benodigde besluiten

Afzonderlijke toestemming en veilig beschikbare toegang voor mail/domeinconfiguratie; keuze managed mail versus uitdrukkelijk gewenste externe provider; een geïsoleerde opvang en geautoriseerde QA-toegang. Tot dan: geen scaffolding die auth-hooks wijzigt, geen Send test, geen SMTP of secrets, geen DNS, geen publicatie.
