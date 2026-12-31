# Masterplan — actuele productafbouw volgens fasen 0–18 (10 dec 2026)

## Actueel — advertenties echt plaatsen, credits bij overstap, goedkoper AI-verbruik (31 dec 2026)

Plan: `.lovable/plan/plan-advertenties-echt-plaatsen-credits-bij-overstap-goedkop-2026-12-31.md`.

- [x] Extra credits bij de overstap van proef naar betalend (0123).
- [x] Vaste prijs per AI-actie, zuinigere Nova, diepe analyse 15 credits (0124).
- [x] Echte advertentieacties voor Google Ads, Meta en ChatGPT Ads met goedkeuring en daglimiet (0125).
- [x] Advertentieaccounts koppelen op het koppelscherm; Google toont "Wacht op goedkeuring".
- [ ] Google Ads voor klanten: wacht op het ontwikkelaarstoken van Google (`GOOGLE_ADS_DEVELOPER_TOKEN`), aan te vragen door de eigenaar; zie `docs/ads/aanvragen-google-meta-openai.md`.
- [ ] Meta koppelen met één klik: wacht op de goedgekeurde Meta-app van Upnova.
- [ ] Eerste echte campagne met een echt advertentieaccount: wacht op een account van de eigenaar.
- [ ] Advertentiecijfers per dag naar Resultaten halen.
- [ ] Werkruimtes in uitvoeringsmodus 4: een echte campagne wordt daar automatisch "goedgekeurd door beleid" en daarna door de veiligheidsregel geweigerd, dus aanmaken lukt er niet. Oplossing (nog niet gebouwd): `submit_external_action` laat de beleidsgoedkeuring alleen toe voor testkoppelingen; echte koppelingen gaan altijd naar handmatige goedkeuring. Geparkeerd omdat de credits van de werkruimte bijna op zijn.

## Vorige ronde — praktijktest A–Z met vier bedrijven (30 dec 2026, plan goedgekeurd 20:3x UTC)

Plan: `.lovable/plan/praktijktest-van-a-tot-z-met-vier-soorten-bedrijven-en-alles-2026-12-30.md`. Verslag komt onder `docs/journeys/`.

- [x] Inventaris vooraf (bestaande gegevens die moeten blijven) en lijst van aangemaakte testaccounts/-organisaties.
- [x] Website doorlopen in NL/FR/EN op gsm en computer.
- [x] Reis osteopathiepraktijk (NL, gsm): instap → eerste plan → dag 1–3 → week 1–2 → week 4.
- [x] Reis eventfreelancer (NL, gsm + computer).
- [x] Reis B2B-softwarebedrijf (EN, computer) met rollen beheerder/bewerker/kijker en ervaren gebruiker (meerdere bedrijven).
- [x] Reis restaurant (FR, gsm + computer).
- [x] Aanvulling 1: per bedrijf tien Nova-opdrachten gescoord (juistheid, relevantie, bruikbaarheid, volledigheid, openheid); fouten hersteld en herhaald.
- [x] Aanvulling 2: gemeten AI-credits en -kosten per bedrijf en per functie; brutomarge per formule (gemeten vs. geraamd); limieten gecontroleerd.
- [x] Klokafhankelijke regels via zelf-terugdraaiende controles (proefeinde, maandcredits, achterstallig, terugkerend).
- [x] Vaststaande aanpassingen: eerste website alleen door beheerder; aanmeldmails FR/EN; detailschermen en resultaattabbladen vereenvoudigen; taal.
- [x] Bevindingen herstellen en getroffen stappen opnieuw doorlopen.
- [x] Aanvulling 3: veilige opruiming met inventaris, alles-of-niets per testorganisatie en nacontrole; verslag van wat verwijderd en behouden is.

## Daarna — vijf punten van de eigenaar (30 dec 2026, 21:44 UTC), pas na de praktijktest

- [x] 1. Alles bouwen zoals het moet (open bevindingen uit de praktijktest afwerken).
- [x] 2. Alle koppelingen testen en analyseren; bouwen wat ontbreekt; niet stoppen bij een vraag.
- [x] 3. UX nogmaals volledig analyseren en verbeteren.
- [x] 4. Commandocentrum: info@upnova.be heeft toegang en kan alles zien en doen.
- [x] 5. Alle communicatie (mails, meldingen) regelbaar via het commandocentrum, en werkend.
- [x] Eén globaal rapport van alles.

Rapport: `docs/journeys/2026-12-30-globaal-rapport.md`. Open, wacht op de eigenaar: publiceren; credits bij overstap van proef naar betalend; gewicht van een credit; toegang van Google/Meta voor echte advertentiekoppelingen; 2FA instellen op /admin.

## Actueel — toegang hoofdbeheerder (30 dec 2026)

- [x] Oorzaak nagekeken: info@upnova.be is bevestigd, maar heeft 0 geverifieerde 2FA-factoren, geen aanvraag en geen platformrol.
- [x] Ingang naar /admin in het accountmenu zichtbaar voor het door Cloud als geschikt aangeduide account; drie toegangsstappen, fouten apart van weigering. Op telefoon/computer gecontroleerd: zonder 2FA geen aanvraag of klantgegevens. Geen rol toegekend.
- [ ] Eigenaar schakelt zelf 2FA in en dient de aanvraag in; handmatige toekenning wacht op die beveiligde aanvraag.

## Actueel — lichte app en dagelijks dashboard (30 dec 2026)

- [x] App standaard licht, ook met een donker toestelthema; witte zijbalk, donkere modus blijft een bewuste keuze (ook na herladen getest).
- [x] Vandaag als dashboard: echte dagtaken, achterstallige taken, beslissingen en lopend werk; één volgende stap en Nova. Open taken inclusief zonder deadline, vroegste deadline eerst; bestaande afvinkactie met grotere knoppen. Nieuwe gebruiker blijft op het dashboard en start instap via de volgende stap.
- [x] Dashboard aangemeld als info@upnova.be gecontroleerd op telefoon/computer in NL/FR/EN: vier kaarten, instap, takenlink, extra inhoud, geen zijwaartse overloop. 244 testsuites / 1.577 tests groen; codecontrole schoon. Geen bestaande taak afgevinkt; het account heeft geen taken. GitHub-status wordt na commit opgevraagd.

## Actueel — samenhangende website, instap en taal (22 dec 2026)

- [x] 2FA-code bij aanmelden en daarna pas na 30 dagen opnieuw, ook voor het controlecentrum (drizzle 0119, eigenaar bevestigde 19:09 UTC). Na afmelden of op een ander toestel wordt de code opnieuw gevraagd.
- [x] Hoofdbeheerder afgesloten (drizzle 0119): alleen info@upnova.be kan aanvragen, 2FA moet eerst aanstaan, toekennen blijft één keer handmatig. Teruggedraaide controle op live: 15/15.
- [x] Aanmeldmails (bevestiging, uitnodiging, aanmeldlink, wachtwoord, e-mailwijziging, code) in het Nederlands, afzender Upnova <info@upnova.be>. Nog geen mail verzonden: het verzenddomein slaagt niet voor de DNS-controle.
- [ ] Verzenddomein notify.upnova.be: wacht op de eigenaar (records nakijken onder More → Emails); daarna opnieuw registreren en de bevestigingsmail testen.
- [ ] Aanmeldmails bestaan alleen in het Nederlands; FR/EN-klanten krijgen ze nu ook in het Nederlands.
- [x] Bevestigingsmail info@upnova.be: niet vertrokken, geen verzending in het logboek; verzenddomein staat op 'needs attention'.
- [x] Terugbetaling (30 dec, drizzle 0118): een terugbetaalde of betwiste betaling haalt het terugbetaalde deel van één maand betaalde credits terug (proefcredits blijven, saldo nooit onder nul, nooit dubbel). Teruggedraaide controle op live: 14/14. Testmodus ontvangt nu ook terugbetaal- en betwistingsmeldingen; niet met een echte testterugbetaling doorlopen.
- [x] Vaste controle op gegevensscheiding (30 dec, live, teruggedraaid): 39 van 40 groen; de ene afwijking was een verouderde verwachting (zes openbare formules, sinds 0110 zijn het er vijf) en is in de controle rechtgezet.
- [ ] Bij het live zetten van betalingen: ook de live-melding voor `charge.refunded` en `charge.dispute.created` aanzetten.
- [x] Schone start (30 dec): beide oude accounts, 3 organisaties en 6 testbestanden definitief gewist; beveiligingslogboek behouden.
- [x] 2FA (drizzle 0116/0117): bij elke aanmelding gevraagd en afgedwongen in de database; controlecentrum om de 15 minuten. Getest met teruggedraaide controles (12/12 en 4/4) en 1.576 tests; het codescherm zelf is niet met een echte authenticator doorlopen.
- [ ] Hoofdbeheerder info@upnova.be: wacht op de eigenaar (registreren, e-mail bevestigen, op /admin aanvragen); daarna de aanvraag handmatig bevestigen.
- [ ] Testomgeving (staging) is onbereikbaar sinds 30 dec; wacht op de eigenaar om ze te hervatten.
- [x] Vier schermen voor beginners (24 dec): Bedrijfsbrein toont alleen de kaart met onderdelen, alle feiten achter "Alle details en feiten"; Campagnes en Taken met vier filters en "Meer filters", campagnekaart zonder lege regels; Resultaten met startkaart, alleen cijfers met een waarde, één periodefilter en ingeklapte analyses. Eén woord per begrip in het Nederlands (Bedrijfsbrein, credits, maatstaf). Aangemeld doorgeklikt in NL/FR/EN op 390 en 1280 px; 1.574 tests groen.
- [ ] Detailschermen van een campagne of taak, en de tabbladen Winst, Maatstaven, Verkopen, Budget, Experimenten en Rapporten zijn inhoudelijk niet vereenvoudigd.
- [x] Eenvoudronde tool (22 dec, 11:00 UTC): fout "{answered} van {total}" op Vandaag hersteld; instap met één voortgangsbalk, aanklikbare doelen ("Meer nieuwe klanten" …), gewone taal in de controlestap, volle-breedteknop "Maak mijn plan" op telefoon; Nova zonder 11-stappenlijst en met geavanceerde keuzes achter "Meer opties"; doelen standaard ingeklapt; koppelscherm met één inleiding; cookie-instellingen in het accountmenu in plaats van een zwevende knop; bedrijfsnaam niet meer dubbel; "Gratis proefperiode" vertaald. Aangemeld doorlopen op 390 en 1280 px; 1.574 tests groen.
- [ ] Niet getest: een volledig nieuwe proefklant (registratie → eerste plan → Nova-antwoord): de eigenaarsproef is verlopen en er worden geen testaccounts in de live omgeving aangemaakt. Oude Engelse QA-gesprekken en -doelen in "Foodlo aapp" zijn opgeslagen inhoud.
- [x] Productfilm v3: drie stille taalversies van 59 seconden, met concrete Google Ads-/Meta Ads-voorbeelden, e-mail/SEO, menselijke goedkeuring en gelabelde voorbeeldresultaten; vervangt v2 op beide websitepagina’s. Geen echte koppeling, publicatie of klantresultaten gesimuleerd als bewijs.
- [x] Website: nieuwe marketingbelofte en kanaalshowcase in NL/FR/EN; alle vijf keuzes en toetsenbordbediening op telefoon/computer gecontroleerd. Voorbeelden zijn geen externe uitvoering.
- [x] Tool: vijf rustige hoofdbestemmingen met uitklapbare subpagina’s; bedrijf/doel → eerste plan, documenten/vragen/koppelingen optioneel. Bestaande routes en gegevens behouden. Vandaag, instap, plan, taken en koppelingen aangemeld op telefoon/computer nagekeken; geen nieuwe klantgegevens gemaakt.
- [x] Taal: exact herkenbare SEO-taaktitels gedeeld vertaald op Vandaag, taaklijst, detail en campagnewerk; tests bewaren eigen teksten.
- [ ] Andere oude Engelse strategietaken zijn opgeslagen klantinhoud, geen interfaceteksten; volledige vertaling van vrije tekst vraagt een expliciete vertaalfunctie. AI-antwoord in de gekozen taal en een nieuwe gratis klantreis nog niet echt getest (eigenaarsproefperiode verlopen).
- [x] Eigenaar keurde goed (22 dec 09:48 UTC): 15 oude Engelse testtaken van 15–16 nov in "Foodlo aapp" op geannuleerd gezet (13 strategie, 1 QA, 1 concurrent-QA); niets verwijderd, status per taak terug te zetten. Vandaag toont ze niet meer (aangemeld gecontroleerd).
- [x] Vervolgronde tool: Vandaag zonder dubbele bedrijfsnaam, knoppen naast de titel op telefoon, uitleg onderaan; instap met één voortgangsbalk en stille bewaarmelding; kanalen per groep inklapbaar, technische koppelingen ingeklapt tot er een bron bestaat. Aangemeld gecontroleerd op 1280 en 390 px; 1.573 tests groen.
- [x] E-mail: alle centrale Upnova-adressen op info@upnova.be; tests aangepast.
- [ ] Echte afzender en aflevercontrole wachten op koppeling van upnova.be als verzenddomein aan dit project; de eigenaar bevestigde alleen dat de mailbox bestaat. Geen e-mail verzonden.
- [x] Browserchecks op telefoon/computer, alle 1.573 tests groen; codecontrole build OK, lint geen fouten (3 bestaande waarschuwingen).
- [ ] GitHub-controles op de nieuwe commit kunnen pas na platformsynchronisatie bevestigd worden.

## Actueel — Upnova zonder platformbranding (22 dec 2026)

- [x] Publicatiebadge uitgeschakeld; gewone cookie-instellingen en onderzoeksteksten gebruiken geen Lovable-merk in NL/FR/EN. Privacyverklaring blijft transparant over daadwerkelijke verwerkers.
- [x] Domeincontrole: upnova.be is gekoppeld en primair; www verwijst ernaar. Previewadressen zijn uitgezonderd van de domeinredirect.
- [x] Eigenaar behoudt Google/Microsoft-aanmelding expliciet, inclusief mogelijke platformadressen tijdens dat proces; aanmelding blijft ongewijzigd.
- [x] Bestaande privacy- en vertaaltests: 8/8 groen; platformcodecontrole build OK. Browsercontrole niet uitgevoerd: geïnstalleerde Chromium-versie komt niet overeen met de Python Playwright-versie.
- [ ] Gewijzigde teksten verschijnen op de publieke site pas na expliciete publicatie; previewadres en technische platformdiensten worden niet verborgen of onterecht als eigen infrastructuur voorgesteld.

## Actueel — finale test, inbraakpoging, betalingsreview en commandocentrum (21 dec 2026, nacht)

- [x] Inbraakpoging op de live omgeving als onbekende en als aangemelde klant: 118 van 120 tabellen dicht (alleen publieke formules leesbaar), geen schrijfrechten, opslag dicht, alle beheer-, credit- en betaalfuncties geweigerd, vervalste betaalmelding en te grote aanvraag geweigerd, andere organisatie onzichtbaar. Op staging 70 terugrollende suites (69 groen; de ene fout was een telfout in de test zelf, hersteld).
- [x] Diepe scan: 5 waarschuwingen. Eén als bewust ontwerp gemarkeerd (bewerker bevestigt bedrijfsfeiten); vier gedicht met voorstel 0111 (experimentresultaten, hoofddoel, logboekregels): getest op staging (11/11), door de eigenaar goedgekeurd op 21 dec 22:35 UTC en toegepast (drizzle 0111); De logboekregel uit 0111 brak ±50 databasefuncties die zelf loggen en is dezelfde avond teruggedraaid (drizzle 0112); het logboek was al onbereikbaar vanuit de browser. Nieuwe scan van 22:49 UTC: 3 nieuwe waarschuwingen open (website ophalen door bewerker, webhook bij geschorste organisatie, trage tekstopschoning in meldingen). Scherm: hoofddoel alleen nog door bewerker of hoger.
- [x] Klantgegevens (organisaties, leden, abonnementen, facturatie, credits, AI-verbruik, beveiligingslogboek, stops) alleen nog leesbaar voor de geverifieerde Platform Owner, niet meer voor support/finance (drizzle 0115). Staging: 25/25 gerichte controles; 69/71 suites (2 missen alleen een testmetriek met actief plan). Melding "beheerder kiest website" bewust genegeerd als bedoeld ontwerp.
- [x] Publieke aanvraagformulieren voor geschorste of verwijderde organisaties gesloten (drizzle 0114): formulier onzichtbaar, geen nieuwe sessie en geen verzending via een bestaande sessie. Staging: 9/9 gerichte controles, 24/24 bestaande intakecontroles en 14/14 bezoekerslimieten groen; live alleen schema en rechten nagelezen, geen echte organisatie geschorst. Geen andere scanbevindingen gewijzigd.
- [x] Betalingsreview: Stripe-testcatalogus kende alleen de oude formules en Business stond er op €399 terwijl de site €149 toont; Essential/Growth/Pro aangemaakt en Business vervangen (testmodus). Betaalstart aanvaardt alleen de vier huidige formules en stopt bij een afwijkend bedrag; klantportaal in testmodus ingesteld. Rapport en testplan: `.lovable/reviews/payments-review.md`.
- [x] Mislukte verlenging: eigenaar bevestigt dat toegang meteen stopt (geen wachtperiode).
- [x] Ongebruikte credits: eigenaar beslist dat ze meegaan naar de volgende maand (vervallen niet).
- [ ] Betalingen, open (beslissing of databasewijziging nodig): creditbundels kopen, vaste credits per actie, meldingen 50/80/100% voor klanten, opzeggen bij accountverwijdering, proefcredits (200) hoger dan Essential (75), testabonnementen niet laten meetellen na livegang, live catalogus en portaal.
- [x] Commandocentrum fase A (alleen lezen + creditcorrectie met verplichte reden): overzicht met signalen, klanten met detail, formules en limieten, credits met 50/80/100%, marge per formule en klant met streefwaarden 80/75/65 en wat-als-berekening, facturen uit de betaalaanbieder, CSV-rapporten, logboek. Rekenregels en scherm getest met voorbeeldgegevens.
- [ ] Commandocentrum fase B (databasevoorstel nodig): prijzen/credits/limieten aanpassen met reden, promoties, creditbundels, kost per functie.
- [ ] Niet in de browser bekeken met echte gegevens: het commandocentrum zelf. Er bestaat nog geen Platform Owner in de live omgeving; die moet eenmalig via de gecontroleerde procedure worden aangesteld en tweestapsverificatie instellen.
- [x] Volledige rondgang: 78 publieke en 70 ingelogde schermladingen zonder fouten; bruikbaarheidsoordeel per onderdeel in `docs/product-completion/FINAL_SECURITY_AND_USABILITY_2026-12-21.md`.
- [ ] Niet bewezen: nieuwe klant van registratie tot eerste Nova-antwoord, testbetaling tot actief abonnement in de preview, leden-/lezersrol in de browser.

## Actueel — website-opmaak opnieuw + commercieel beheer (21 dec 2026, avond)

- [x] Publieke website opnieuw opgemaakt in de door de eigenaar gekozen stijl "Strak en zakelijk" (wit, zwart, één blauw accent, Nunito Sans, links uitgelijnde koppen, zwarte ronde knoppen, naar het voorbeeld cockpit.sandbox.uman.ai); startpagina volledig nieuw opgebouwd met de film bovenaan; 7 pagina's op computer en telefoon zonder overloop.
- [x] Eerste uitlegfilm (±1 min, NL/FR/EN) staat op Home en Hoe het werkt, zonder geluid en zonder ondertitels (wens eigenaar).
- [x] Nieuwe productfilm v2 (58 seconden, NL/FR/EN) vervangt de eerste film op Home en Hoe het werkt; zonder audio of ondertitels, cursor en ingezoomde voorbeeldschermen. De schermen zijn nagebouwde illustraties, geen opname van een aangemelde klantreis.
- [x] Getalvelden: bedragen in de ROI-module blijven leeg in plaats van 0 en nemen over wat je typt; elk getalveld in de app selecteert zijn inhoud bij aanklikken.
- [x] ROI toont effectiviteit (extra klanten) en efficiëntie (teruggewonnen tijd) apart, effectiviteit eerst.
- [x] Definitieve formules toegepast (vervangt het eerste prijsdocument): Essential 19/190 · 75 credits, Growth 39/390 · 250, Pro 79/790 · 750, Business 149/1.490 · 1.750 . Voorstel 0110 goedgekeurd (21 dec 2026, 22:05 UTC) en data-only toegepast op de verbonden Cloud-database; maand/jaar op de website gecontroleerd in NL/FR/EN, proefaccounts ongewijzigd. Growth aanbevolen; excl. btw en twee maanden gratis zichtbaar.
- [ ] Stripe-testprijzen aanmaken, prijspagina verder aanvullen (vergelijkingstabel, CTA per formule, "2 maanden gratis", Growth aanbevolen), alle schermen nalopen op dezelfde prijzen.
- [ ] Vaste credits per AI-actie (1/3/5/10/15/20) in plaats van telling per antwoordlengte; creditbundels (100/€9, 300/€24, 750/€49); meldingen bij 50/80/100%.
- [ ] Commercial Control Center (overzicht, formules, prijzen, credits, klanten, correcties met reden en audit, promoties, facturen, rapporten met CSV).
- [ ] Verplichte unit-economicsmodule: kosten per klant/functie/formule, marge met streefwaarde 80–85%, minimum 75%, kritiek 65%, waarschuwingen, simulaties; nooit automatisch wijzigen. Eerste meting: 51 aanvragen, ±€0,01 geraamde AI-kost per credit (lijstprijs, kleine steekproef).

## Actueel — nieuwe publieke website (21 dec 2026)

- [x] Lichte website met gedeeld menu en voettekst in NL/FR/EN: Home, Functionaliteiten, Hoe het werkt, Cases & ROI, Prijzen, Veiligheid, Sectoren; sitemap bijgewerkt.
- [x] Interactieve rondleiding van 1:48 (zes hoofdstukken, afspelen/pauzeren/springen), gelabeld als voorbeeld.
- [x] Prijzen en limieten uit de database, maand/jaar, uitleg credits en opzegregels; ROI-rekenmodule op eigen cijfers van de bezoeker (start op nul) met tests.
- [ ] Echte klantverhalen: eigenaar bevestigt dat er nog geen zijn; tot dan uitsluitend gelabelde voorbeelden.
- [x] Uitlegvideo: eerste versie geplaatst; zie avondronde voor de nieuwe productfilm.
- [x] Definitieve prijzen en credits toegepast na afzonderlijke goedkeuring; zie avondronde. Echte online betalingen blijven uitgeschakeld.

## Actueel — Google-gegevensbron afronden (21 dec 2026)

- [x] Google Client ID en Client secret via veilige invoer ontvangen; geen waarden getoond.
- [x] Alleen-lezen Google-toestemming, ondertekende publieke popup-terugkeer en expliciete propertykeuze gebouwd; tijdelijke versleutelde HttpOnly-selectie, gebruiker/werkruimte/connector gebonden; geen gedeelde workspaceverbinding voor klantgegevens.
- [x] 37 gerichte tests, volledige regressie 239 bestanden/1.551 tests, 12 desktop-/mobiele browserchecks; onafhankelijke codereview clean, lint 0 fouten/58 bestaande waarschuwingen, platformcodecontrole build OK. Rapport: `docs/product-completion/GOOGLE_DATA_SOURCE_2026-12-21.md`.
- [x] Exacte preview-/domeinterugkeeradressen en Google-accountinstellingen vastgelegd in `.lovable/reviews/google-setup.md`; sleutels en bestaande allowlist gecontroleerd zonder waarden te tonen.
- [ ] Echte Google-toestemming en koppeling met toegestane testproperty: geblokkeerd door Google's `Error 400: redirect_uri_mismatch` bij de echte Search Console-start op 21 dec 19:21 UTC. Het exacte previewadres moet bij dezelfde OAuth-webclient als de opgeslagen Client ID staan; daarna opnieuw testen. Geen aanmelding, toestemming, opslag of import bereikt.
- [x] Google-oplossingen gecommit als `2fa7289` en testbewijs als `31259c9`; GitHub is gesynchroniseerd op `31259c9` en alle vijf CI-jobs zijn groen (secret scan, unittests, production build, ESLint, dependency audit).
- [ ] De nieuwe vastlegging van Google's `redirect_uri_mismatch` krijgt een aparte documentatiecommit; CI daarop kan pas na platformsynchronisatie worden bevestigd. Geen publicatie of migratie.

## Actueel — lanceringsronde: afwerking en beveiliging (21 dec 2026)

- [x] Domein gecontroleerd: upnova.be en www gekoppeld, DNS in orde; canonical, sitemap en robots toegevoegd. Publiceren niet uitgevoerd.
- [x] Controle van alle eerdere verzoeken: 18 codegaten verwerkt (leesfouten, vertalingen, ruwe foutmeldingen, toegankelijkheid, SEO).
- [x] Beveiliging: browserheaders + inhoudsbeleid, testbetalingen dicht op publiek adres, geen externe afbeeldingen in AI-antwoorden, begrensde webhooks, inhoudscontrole uploads, gelekte-wachtwoordcontrole aan.
- [x] 225 bestanden/1.498 tests, lint 0 fouten, build OK; 18/18 browsercontroles met afgedwongen inhoudsbeleid. Rapport `docs/product-completion/LAUNCH_HARDENING_2026-12-21.md`.
- [x] Databasevoorstel 0104 door de eigenaar goedgekeurd en toegepast (drizzle 0100): triggerfuncties niet meer aanroepbaar, vast zoekpad, collega-namen alleen bij actieve organisatie. Rechtencontrole 7/7 groen; databasecontrole meldt nog 4 bewust publieke functies. De isolatiesuite is niet op de live database gedraaid omdat ze tijdelijke accounts aanmaakt.
- [x] Doel "primair" maken vereist nu bewerker of hoger (drizzle 0101), behalve bij het eerste primaire doel; scherm volgt dezelfde regel. Alle acht scanbevindingen afgehandeld: 3 hersteld, 5 als bewust ontwerp gemarkeerd.
- [x] 21 dec, vervolgronde: pakketcontrole op GitHub hersteld (vite 8.1.7); 36 ingelogde schermen op desktop en telefoon bekeken onder het eigenaarsaccount (alleen lezen); 17 gebreken hersteld (volledige cijferlezing voorbij 1.000 rijen, dubbelklikbeveiliging, stille weigeringen, opnieuw-knoppen); alle serverzinnen NL/FR; meldingen tonen dringende bedrijfswaarschuwingen; melding bij aflopende/afgelopen proefperiode; één hoofddoel per bedrijf.
- [x] Eigenaar keurde goed (21 dec) en toegepast op de live database: 0060 Kansen, 0097/0098 inkomende koppelingen, 0102 privacyverzoeken, 0106 conceptbewaring voor bewerkers (drizzle 0102–0107, incl. indexen). Rechtencontrole 4/4 groen; Kansen, Gegevensbronnen en Instellingen laden zonder ontbrekende tabellen. Geen schrijfactie op echte gegevens uitgevoerd.
- [x] 21 dec, A–Z-testronde: 78 publieke en 144 ingelogde schermcontroles (NL/FR/EN, desktop en telefoon), 138 tabbladen/filters aangeklikt, echte schrijfreizen als eigenaar (doel, taak, concurrent, content: maken, wijzigen, herladen, archiveren), 21/21 rollen- en sectorsuites in staging. 40 gebreken hersteld (o.a. dode Nova-knop, lekkende tabvelden, ongeldig webadres, onvertaalde geschiedenis/feitnamen, UTC-"vandaag", stille weigeringen in teaminstellingen, dubbele documentfeiten). Databasevoorstel 0107 toegepast (drizzle 0108): credits niet dubbel, uploads en uitnodigingen vereisen actief abonnement. 234 bestanden/1.523 tests groen. Rapport `docs/product-completion/AZ_TEST_ROUND_2026-12-21.md`.
- [ ] Niet getest: AI-antwoorden, uploads en uitnodigingen met een actief abonnement (proefperiode eigenaar afgelopen), echte betaling, mailaflevering, aanmelden als lid/lezer in de browser.
- [x] 21 dec: aanvraagformulieren live met 5 aanvragen per bezoeker per uur (0109, drizzle 0109); in de app bewezen: 5 aanvaard, 6e geweigerd, aanvraag zichtbaar voor de eigenaar; testformulier daarna uitgeschakeld.
- [x] 21 dec: versleutelde sleutelopslag voor Stripe/HubSpot/Google (0108, drizzle 0110); 31 databasecontroles op staging. Niet bewezen: een echte koppeling met een geldige alleen-lezen sleutel.
- [ ] Echte Google-koppeling wacht op Google-accountinstellingen en toestemming voor een testproperty; Client ID/secret inmiddels veilig ontvangen en de twee Google-bronnen tonen geconfigureerde beschikbaarheid (zie Google-afronding bovenaan).
- [ ] Eigenaarsacties: publiceren, live betalingen, verzendende e-mail, staging-QA-login. Aanvraagformulieren hebben inmiddels de goedgekeurde limiet van 5 per bezoeker per uur.

## Actueel — autonome bouw- en publicatiegereedheid (15 dec 2026)

- [x] Actuele werkende, gedeeltelijke en geblokkeerde productfuncties geconsolideerd met twee read-only productreviews en nieuwe controles; implementatie niet als gebruikersacceptatie gepresenteerd.
- [x] Negen concrete defecten hersteld: goedgekeurd plan na tien revisies behouden, doel-/budget-/koppelingsfouten niet als leeg of €0 tonen, gedeelde verversing aansluiten, volledige project-/campagnekeysets lezen, herstelintentie zonder hash behouden, QA-hosts/omleidingen afdwingen, simulatie- en echte kosten scheiden en mobiele juridische titel corrigeren.
- [x] 16/16 publieke desktop-/mobiele route- en reloadchecks plus 10/10 onderschepte herstel-/foutchecks groen; NL/FR/EN via vertaalregressies. Geen echte ingelogde schrijfreis geclaimd.
- [x] 221 bestanden/1.484 tests, vijf Python-QA-tests, 21/21 terugrollende staging-suites (147 tabellen ongewijzigd, authMutations=0), opmaak, lint (0 fouten/58 bestaande waarschuwingen), typecontrole en volledige build groen; basissecurity en 63 productieafhankelijkheden zonder bekende bevindingen.
- [x] Implementatiecommit `ee1fe5fba65023f16606358edc10378b4fa3e452`; directe GitHub-controle: nog niet gesynchroniseerd, GitHub-head `1decaf5`, PR #1 open en geen eigen CI-run. Geen oudere CI als bewijs gebruikt; exacte CI blijft vereist na platformsynchronisatie.
- [x] Eindrapport `docs/product-completion/PUBLISH_READINESS_2026-12-15.md` met bewijs, functionele status, externe blokkades en exacte lanceringsstappen.
- [ ] Echte Mailtrap-aflevering, normale QA-login/logout/sessie en vijf ingelogde sectorreizen blijven geblokkeerd; eigenaar weet niet of de stagingmailfout is opgelost en er zijn geen normale QA-wachtwoordparen.
- Niet uitvoeren zonder aparte expliciete actie: publicatie, merge, productie-/migratiewijzigingen, betalingen, externe verzendingen, advertenties of live campagnes.

## Actueel — finale end-to-end productacceptatie

- [ ] Vijf fictieve sectorreizen volledig doorlopen met bewaren, aanpassen, herladen en opnieuw openen; geblokkeerd omdat alle zes normale QA-wachtwoordparen ontbreken. Geen account- of productieomweg gebruikt.
- [x] Vijf echte Belgische sectorzoekopdrachten opnieuw uitgevoerd: 25 publieke bronnen; expliciete optionele landfilter, bronregister en Nova-regels voor regio, onafhankelijke ondersteuning/tegenspraak en onvoldoende bewijs toegevoegd. Relevantie sterk verbeterd maar niet overal voldoende; echte AI-conclusies/budgetten/KPI's niet zonder normale login beoordeeld.
- [x] Correcties worden nieuwe beoordeelbare feiten met verwijzing naar het oorspronkelijke feit; originele waarde/bron blijven behouden en bestaande conflictoplossing bewaart de beslissing. Onboarding behoudt ongewijzigde document-/externe bronnen; Nova krijgt begrensde bronverwijzingen. Geen migratie.
- [x] Kanaalstatussen bij leesfouten niet langer als niet gekoppeld; volledige aanvraaglezing, dubbelklikbeveiliging, retries, expliciete lege historiek en eerlijke GA4/GSC/HubSpot/CRM-beschrijvingen. Geen gesimuleerde koppeling als operationeel gepresenteerd.
- [x] 218 bestanden/1.473 tests groen; typecontrole, lint (0 fouten/58 waarschuwingen), volledige build en opmaak groen. 24/24 desktop-/mobiele aanmeldgrens- en reloadcontroles; 21/21 terugrollende staging suites, 147 tabellen ongewijzigd, authMutations=0.
- [x] Implementatiecommit `927699855ccf942ad9455d606d7e2258622e4caa`; directe controle: nog niet gesynchroniseerd en geen eigen CI-run, GitHub-head toen `71c2967`. Eindrapport `docs/product-completion/FINAL_END_TO_END_ACCEPTANCE_2026-12-11.md`; documentatiecommit en laatste CI afzonderlijk controleren.
- [ ] Geblokkeerde acceptatie: normale staging-QA-login en gehoste Mailtrap-aflevering; eigenaar vroeg waarom SMTP nodig is en kreeg uitleg, geen bevestiging van voltooide configuratie. Geen migraties, productieacties, externe verzendingen, advertenties, betalingen, account-/rechtenwijzigingen, merge, publicatie of deployment.

## Actueel — centrale productafronding

- [x] Expliciete Firecrawl-bronzoekopdracht met Nova en bestaande bewaarde analyse/strategie verbonden; echte bronophaling voor vijf sectoren geslaagd (25 zoekfragmenten), geen volledige AI-/gebruikersreis geclaimd.
- [x] Tegenstrijdige basis in review; gedeelde verversing na kennis/document/plan/uitvoering/resultaat; leesfouten en laden niet als ontbrekend. Nova-gesprek via URL heropenbaar met private scoped reads; oude in-flight antwoorden niet naar ander bedrijf openen.
- [x] 217 bestanden/1.464 regressietests groen; platformtypes en volledige build groen; lint 0 fouten/58 waarschuwingen. 20 desktop-/mobiele aanmeldgrens- en reloadchecks groen, geen ingelogde reis. Acht gemarkeerde QA-accounts lezend bevestigd; normale credentials/beheertoegang ontbreken.
- [x] Implementatiecommit 903912d; volledig rapport docs/product-completion/CORE_COMPLETION_2026-12-11.md. GitHub op a350e65 met vijf groene jobs; 903912d nog niet gesynchroniseerd en geen eigen CI-run. Documentatiecommit apart afsluitend controleren.
- [ ] Geblokkeerde acceptatie: normale staging-QA-login + gehoste veilige herstelmail en volledige vijfsector-AI/schrijfreis; geen account-, migratie- of productieomweg. Search Console heeft een beschikbare maar niet gekoppelde verbinding; veilige testproperty gevraagd, gegevens nog niet opgehaald.

## Actueel — echte groeianalyse naar doelstrategie

- [x] Nova-onderzoek verduidelijken: zes inzichtvelden, prioriteit, kanaal-/budget-/KPI-onderbouwing en expliciete beperkingen.
- [x] Private bewaarde Nova-analyse als expliciete, opnieuw geautoriseerde bron aan doelstrategie koppelen; behoud bestaande 90/180-dagenplannen.
- [x] Definitieve regressie: 213 bestanden/1.433 tests groen, bronisolatie en beide 90/180-dagenaanvragen getest; types en volledige build groen, lint 0 fouten/59 waarschuwingen. Desktop/mobiel analyse/doelbron/Nova/reload uitsluitend aanmeldgrens gecontroleerd.
- [x] Bewijsrapport: docs/product-completion/GROWTH_ANALYSIS_TO_STRATEGY_2026-12-10.md; startcommit 4f2e172 vijf groene GitHub-jobs, PR #1 open. Afrondingscommit en CI apart controleren.
- [ ] Echte vijfsector-AI-, externe bron- en ingelogde planbewaringsacceptatie: wacht op normale veilige staging-QA-aanmelding en beschikbare toegestane onderzoeksverbinding; geen account- of productieomweg.

## Actueel — masterbrief: sectorgerichte onderzoeksvragen

- [x] Bestaande analyse uitbreiden met expliciete sectorkeuze en sectorgerichte bewerkbare Nova-vragen; geen automatische bedrijfsclassificatie of AI-aanroep.
- [x] Herkomst van bevestigde kennis direct tonen, zonder broninhoud tot onderzoeksbewijs te promoveren.
- [x] Vijf sectorfixtures en 13 gerichte tests groen; 212 bestanden/1.422 regressietests groen, lint 0 fouten/59 waarschuwingen, types en volledige build groen. Desktop/mobiel aanmeldgrens en reload gecontroleerd; ingelogde analyse en echte AI-reis niet bewezen. Preview-consolemeldingen in rapport benoemd.
- [x] Afzonderlijke productcommit voorbereid; GitHub op 911fd99 gesynchroniseerd met vijf groene jobs, PR #1 open. Nieuwe commit/CI afsluitend apart controleren. Rapport: docs/product-completion/MASTER_BRIEF_RESEARCH_2026-12-10.md.

## Actueel — productfocus: betrouwbare analyse naar strategie

- [x] Op de bestaande analysepagina zichtbaar maken welke bevestigde basis beschikbaar is voor aanbod, doelgroep, regio en positionering; onbevestigde informatie blijft controlewerk, nooit AI-feit.
- [x] Direct doorstromen naar bestaande kenniseditors, Nova en doelen/strategie; geen nieuwe engine of opslag.
- [x] Gedeelde overzichtlezing volledig en scoped maken zodat een afgekapt feitenresultaat niet als volledige bedrijfskennis wordt gepresenteerd.
- [x] 1.416/1.416 tests (211 bestanden), 13 gerichte tests, lint 0 fouten/59 waarschuwingen en typecontrole groen. Desktop/mobiel uitsluitend aanmeldgrens en reload gecontroleerd; ingelogde acceptatie ontbreekt. Rapport: docs/product-completion/PRODUCT_FOCUS_2026-12-10.md. Nieuwe productcommit/CI apart gecontroleerd.
- Mailtrap/SMTP/DNS/QA-infrastructuur gepauzeerd als productprioriteit; bestaande blokkades blijven bewaard, geen productie/migratie/merge/deployment.

## Actueel — volledige uitvoering en bewijsrapport

- [x] SMTP TLS/authenticatie-preflight uitgevoerd, niet bevestigd; geen bericht verstuurd en geen oorzaak over credentials verondersteld.
- [x] 21/21 gemarkeerde-QA rollbacktests (147 tabellen onveranderd, authMutations=0), 1.406/1.406 unit-tests, lint 0 fouten/59 waarschuwingen, Python 4/4, tien gesimuleerde herstelchecks en zestien uitgelogde scherm-/reloadchecks groen. Herstelrunner maakt nu eerst de echte cookiekeuze.
- [x] 37dbf18 exact op GitHub met vijf groene CI-jobs; PR #1 open. Securityresultaten zonder bevindingen maar grotendeels verouderd; geen algemene securitygoedkeuring. CI nieuwe afrondingscommit nog apart te controleren.
- [x] Volledig rapport: docs/product-architecture/MAILTRAP_FULL_VALIDATION_2026-12-10.md; echte mail/login/schrijfreis expliciet geblokkeerd. Live domeinen uit actuele projectcontext geen staginghost.
- [ ] Provider-SMTP-koppeling, echte aflevering, herstel en ingelogde schrijfreizen wachten op ontbrekende stagingbeheer-/inboxinzage; geweigerde koppeling niet opnieuw aanvragen of omzeilen.

## Actueel — gehoste Mailtrap Sandbox-authvalidatie

- [x] Eigenaar bevestigt beheer van de afzonderlijke staging-authinstellingen; dit verleent de agent nog geen beheer/API-toegang.
- [x] Opnieuw guarded read-only stagingcontrole: acht gemarkeerde en bevestigde QA-accounts, e-mailaanmelding aan, automatische bevestiging uit; geen normale QA-credentials of staging-beheertoken aanwezig. Geen auth-POST verstuurd.
- [x] Eigenaar bevestigt Mailtrap Email Testing Sandbox gereed; zes staging SMTP-/afzendervariabelen via veilige invoer opgeslagen (waarden nooit gelezen of gelogd). Dit is nog geen providerconfiguratie of aflevering.
- [ ] Beheerkoppeling niet goedgekeurd: geen connector aangemaakt en geen providerinstelling gewijzigd. Alleen staging-auth SMTP koppelen na afgeschermde beheertoegang of door eigenaar ingestelde configuratie; host/poort/afzender, sandbox SMTP-gebruikersnaam/wachtwoord en veilige inboxinzage nodig. Forwarding/relay uit controleren vóór verzending.
- [ ] Echte provideraflevering aantonen met sandbox-bericht en providerstatus (zonder credentials, herstellinks of tokens in bewijs); daarna normale herstelprocedure voor één bestaand expliciet gemarkeerd QA-account.
- [ ] Normale login/logout/sessievernieuwing en desktop-/mobiele schrijfreizen onboarding, Bedrijfsbrein, documenten en Nova; behoud na herladen. Geblokkeerd op voorgaande stappen; niet technisch bewijs als geslaagde E2E presenteren.
- Productie-instellingen niet aangeroepen of gewijzigd. Huidige productieconfiguratie niet onafhankelijk uitgelezen: geen claim van een voor/na-vergelijking. Geen nieuwe accounts, directe credential-/rechtenwrites, migratie, merge of deployment.

## Actueel — staging-QA-login en veilige mailopvang

- [x] Lokale Mailpit-opvang met acht exacte gemarkeerde QA-ontvangers gestart; echte lokale SMTP-opvang en niet-QA-afwijzing geslaagd, geen relay of externe verzending. Niet verbonden met hosted auth.
- [x] Acht QA-accounts (alle bevestigd), org-/workspacerollen en publieke authinstellingen alleen gelezen; geen credentials of rechten gewijzigd. Geen expliciete editor-fixture.
- [x] Permanente stagingwaarschuwing in NL/FR/EN; zes desktop-/mobiele aanmeldgrenschecks plus gewone-previewcontrole geslaagd. E2E-runner verifieert echte QA-markering vóór aanmelden.
- [x] Eindregressie 208 bestanden/1.406 tests groen; gerichte tests 7/7, Python 4/4, lint 0 fouten/59 waarschuwingen, typecontrole build OK en volledige build exit 0. Rapport: `docs/product-architecture/STAGING_QA_ENABLEMENT_2026-12-10.md`.
- [ ] Echte login/logout, herstel en schrijfreizen wachten op normale QA-credentials en bereikbare geïsoleerde auth-mailkoppeling; bevestiging niet getest omdat alle acht accounts al bevestigd zijn.
- [ ] CI op de nieuwe aparte commit wacht op platformsynchronisatie/Actions; startcommit 28d8a16 exact gesynchroniseerd, vijf jobs groen en PR #1 open.
- [x] Eigenaarsvraag beantwoord: beheerstoegang betreft de aparte test-authenticatieomgeving, niet de gewone Upnova-login of productie.

## Actueel — gecontroleerde end-to-end validatie

- [x] Commits ecd2da9 en 341de73, branch en PR gecontroleerd; 341de73 heeft vijf groene GitHub CI-jobs en bevat de implementatie van ecd2da9 plus alleen documentatie.
- [x] Geïsoleerde staging: 68/68 SQL-suites en 21/21 fase-6-suites groen met volledige rollback; 12/12 signed-out desktop-/mobiele controles groen. Eigenaar bevestigt dat geen werkende staging-QA-login bestaat; echte ingelogde schrijfreizen blijven geblokkeerd.
- [x] Per stap geslaagd/gedeeltelijk/geblokkeerd vastgelegd in `docs/product-architecture/CONTROLLED_RELEASE_VALIDATION_2026-12-10.md`; implementatie niet als E2E-bewijs gepresenteerd.
- [x] Lokale staging-URL veilig toegelaten in de voorbereide E2E-runner met vier regressietests; 1.399 JS/TS-tests groen.
- [ ] Externe eigenaarsblokkades: normale staging-QA-login, afgeschermde testmail, domein/mailconfiguratie en alleen de gekozen integratietestaccounts.
- Scope gerespecteerd: geen productiegegevens, externe verzendingen, live campagnes, betalingen, migraties, rechtenwijzigingen, merge of deployment.

## Actueel — samenhangende productafronding na Order 2

- [x] Bedrijfsbrein: elke kennisrij opent de juiste bestaande bewerker; bevestigde identiteit, positionering, tone of voice, troeven en kanalen worden bij heropenen hersteld zonder tweede gegevensbron. Documentextractie ververst dezelfde profiel- en Nova-lezingen.
- [x] Klantreis: het aangemaakte doel blijft door documenten, vragen en samenvatting behouden; analyse opent de echte analysepagina; strategie herstelt eerst betaald werk; plan- en projectreceipts krijgen directe vervolglinks.
- [x] Centrale UX: dubbele feitinvoer geblokkeerd met feedback en behoud van invoer bij fouten; laad-/fout-/leegtoestanden voor goedkeuringen en metingen gescheiden; goedkeuringsdraagwijdte en andere reviewbestemmingen zichtbaar; mobiele cookieknop compacter.
- [x] Verificatie: 206 bestanden/1.399 tests groen; lint 0 fouten/59 bestaande waarschuwingen; platformtypecontrole/build OK. Tien echte ingelogde, uitsluitend lezende schermchecks op desktop/mobiel zonder overloop of paginafouten; navigatie en strategieherstel lezend gecontroleerd zonder AI of writes. Implementatiecommit ecd2da9; bewijs `docs/product-architecture/PRODUCT_COHESION_2026-12-10.md`.
- [ ] Exacte GitHub/CI-status op de nieuwe commit wordt na synchronisatie gecontroleerd; geen eerdere CI als bewijs gebruikt.
- [ ] Nog niet bewezen: volledige schrijfreizen, sectoracceptatie, interactieve Nova-kwaliteit en echte externe integraties. Huidige growth_initiatives hebben geen campagne-ID; aangemaakt planwerk opent daarom eerlijk het bestaande project en claimt geen campagne.
- [ ] Ongewijzigd/geblokkeerd: bewerkersconcepten vereisen nog een apart goedgekeurde rechtenwijziging; mail/domein/externe accounts ontbreken. Geen databasewijzigingen, migraties, externe acties, merge of deployment.

## Order 2 — centraal Bedrijfsbrein

- [x] Elf kennisonderdelen met bekend/controleren/ontbreekt/onleesbaar, bevestigde versus externe en AI-herkomst, en directe vervolglinks toegevoegd op bestaande profielopslag.
- [x] 5 nieuwe tests; volledige regressie 1.385/1.385 groen; typecontrole en build OK; aanmeldgrens gecontroleerd. Commit e6d4bbb.
- [x] Centrale bewerking en praktische doorstroom naar analyse/groeiplan verder afgewerkt in de huidige samenhangende productafronding; bewijs en resterende grenzen staan hierboven.

## Order 1 — premium design system

- [x] Gedeelde kleur-, typografie-, oppervlak-, ruimte- en interactiestandaarden toegepast op website en app.
- [x] Volledige regressie 201 bestanden/1.380 tests groen; lint 0 fouten/59 waarschuwingen; platformtypecontrole en productiebuild OK. Desktop/mobiel, beide thema’s, 16 visuele checks plus 10 publieke routechecks en extra telefoon/tabletchecks; teksttokenparen ≥4,5:1 en controltokenparen ≥3:1. Bewijs: `docs/design-system/ORDER_1.md`.
- [x] Order 1 afzonderlijk gecommitteerd; exacte GitHub-status wordt bij afsluiting alleen-lezen gecontroleerd.
- [ ] CI op de nieuwe Order-1-commit: afhankelijk van platformsynchronisatie/Actions; niet gelijkstellen aan de vijf groene checks op uitgangscommit 9e4e0c1.
- [ ] Ingelogde visuele schermacceptatie: vereist veilige QA-toegang; geen rechten- of gegevenswijzigingen als testomweg.

## Actueel — referentiearchitectuur fase C

- [x] Eén onboardingreis: website/bevestiging, gedeelde documenten, bestaande vragen en samenvatting vóór bedrijfsanalyse.
- [x] Werkruimteconcepten voor organisatiebeheerders met passende workspace-rechten, herladen en conflictcontrole; geen migratie.
- [ ] Conceptbewaring voor bewerkers: bestaande workspace_extensions-policies staan schrijven niet toe; vereist afzonderlijk expliciet goedgekeurde rechtenwijziging. Bestaande bevestiging blijft beschikbaar.
- [x] Gerichte tests: 57/57; navigatie 8/8; 12 echte desktop-/mobiele aanmeldgrenscontroles; lint 0 fouten/59 waarschuwingen; platformtypecontrole build OK.
- [x] Definitieve volledige regressie: 200 bestanden/1.375 tests groen; production build exit 0.
- [x] Implementatiecommit 15f95ea en rapportcommit 1dbcec6 op GitHub; PR #1 bevat beide, open en niet gemerged.
- [x] Vijf CI-jobs op exact 1dbcec6 success (run 48529972129); geen afzonderlijke run op 15f95ea gevonden. Afsluitbewijs en afgebakend bewerkersvoorstel: `docs/product-architecture/PHASE_C_CLOSURE.md`.
- [x] Afsluitcontrole: 21/21 gerichte interne onboardingtests opnieuw groen; bestaande waarschuwing over niet-bewaarde bewerkersinvoer behouden. Geen appcode- of rechtenwijziging.
- [ ] Echte ingelogde website-/upload-/analyseacceptatie: geblokkeerd zonder veilige QA-toegang.
- [ ] Afzonderlijke toestemming voor een begrensde onboardingconcept-schrijfprocedure, uitsluitend geïsoleerde staging; geen uitvoeringsgoedkeuring gegeven. Fase D niet gestart.

## Historisch — nieuwe masterplanopdracht, fase 0 en eerste fase-1-werk

De nieuwe opdracht vervangt de oude fasenummering voor vervolgwerk; historische secties hieronder blijven bewijs, geen actuele toestemming. Startcommit `435b114` staat op de productbranch en in open PR #1, met vijf groene CI-jobs. Werkbranch bij start `edit/ast-SC4NR74Z`; platform terug op productbranch bij latere controle. Geen merge.

- [x] Nulmeting: routes/modules/providers in code geïnventariseerd; beschermd Cloud en geïsoleerde staging alleen gelezen. Staging: acht expliciet gemarkeerde, bevestigde QA-accounts; geen wachtwoord of normale toegang daarmee bewezen. Verslag: `docs/product-completion/current-masterplan/PHASE_0.md`.
- [x] Eerste fase-1-herstelverbetering: ongeldige herstelknop opent het juiste formulier; vastlopende/geweigerde update geeft zichtbare fout en behoudt invoer. 6/6 interne gerichte tests; 20 publieke browserchecks op desktop/mobiel, waarvan 6 uitsluitend aanmeldgrenzen. Geen auth-POST of mail.
- [x] Definitieve regressieverificatie: 197 bestanden/1.352 tests groen (exit 0), 6/6 gerichte hersteltests, lint 0 fouten/59 waarschuwingen, laatste platformmelding build OK; bewijs bij de nulmeting. Eerste timeout-run niet als geslaagd gerapporteerd.
- [x] CI op 60ab43e bevestigd (10 dec 2026): GitHub gesynchroniseerd, alle vijf jobs success.
- [ ] Fase-1-praktijkacceptatie: veilige staging-mailopvang, normale QA-aanmelding, echte bevestiging/herstel/MFA/sessie; benodigde mail- en accounttoegang ontbreekt. Geen directe accountmutaties.
- [ ] Besluiten 0099–0103 en externe infrastructuur: NIEUWE opdracht verbiedt elke uitvoering zonder aparte toestemming, ook geen heruitvoering op staging. Alleen-lezen nulmeting is geen migratiegoedkeuring.
- [ ] Fasen 2–18: niet gestart binnen deze nieuwe opdracht. Bestaande implementaties blijven; volledige ingelogde UX, nieuwe echte integraties, vijf sectorreizen, interactieve Nova, accessibility/load en commerciële validatie zijn niet bewezen. Na formele faseafronding wacht op expliciete volgende-fasegoedkeuring.

Geen wijzigingen aan beschermde database, DNS/mailbox/SMTP/OAuth, externe rechten/campagnes, echte betalingen/mails, merge of publicatie.

- [x] Upnova-merktransitie: inventaris goedgekeurd en zichtbare overstap uitgevoerd op 9 dec; domein/mail blijven voorbereid, niet geconfigureerd.

## Actuele opdracht — onmiddellijke autonome voortzetting (10 dec 2026, 05:41 UTC)

Startpunt `aabf7ae` is lokaal en op GitHub gesynchroniseerd; PR #1 blijft open en niet gemerged. Alle vijf CI-controles op die exacte commit zijn groen: dependency audit, unittests, ESLint, production build en secret scan.

| Gewenst resultaat            | Status                                                          | Werkwijze / acceptatie                                                                                                                                                                                                                                                                                                                                                     |
| ---------------------------- | --------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Content Studio afbouwen      | Code-ronde intern getest; praktijkacceptatie geblokkeerd        | Gedeelde URL-filters, veilige duplicatie, lifecycle ≠ versiebeoordeling, previewrevisiecontrole, bewaarde tekst vergelijken en mobiele kalender; geen publicatie. Atomair versieherstel wacht op afzonderlijk SQL-besluit                                                                                                                                                  |
| CRM verder afbouwen          | Conflict-/zoekronde intern getest; historiekronde intern getest | Revisiecontrole, specifieke duplicaatmelding, historische contactnamen en uitgebreid verkoopzoeken klaar. Read-only bronhistoriek, contact-/bronfilters en gekoppelde taakstatus toegevoegd; 28/28 gerichte tests groen; eindcode a96a0c6: volledige reeks 196 bestanden/1.348 tests groen. Telefoon-RPC-fix en harde gelijktijdigheid wachten op afzonderlijk SQL-besluit |
| Overige applicatie-UX        | Zeven gerichte codebevindingen intern getest                    | Eerlijke cyclusreceipt, identiek strategieherstel, complete herplanningslezing, MFA-challenge, doelspecifiek betaald herstel, webhookfoutstatus en IME-veilige Nova; geen volledige WCAG-/masterplanacceptatie                                                                                                                                                             |
| Regressie, E2E en oplevering | Intern groen; CI/praktijk geblokkeerd                           | a96a0c6: 196 bestanden/1.348 tests groen; daaropvolgende declaratiecorrectie 4/4 historiektests, lint 0 fouten/59 waarschuwingen. 6 echte browsercontroles toetsen alleen aanmelden. Nieuwe GitHub-CI wacht op synchronisatie; ingelogde acceptatie op QA-toegang                                                                                                          |
| Veiligheidsgrenzen           | Actief                                                          | Geen uitvoering 0099–0103 op gedeelde/preview/productiedatabase, geen externe publicaties/mails/uitgaven/betalingen, geen DNS/mailbox/SMTP/OAuth/rechtenwijzigingen en geen merge                                                                                                                                                                                          |

## Actuele opdracht — volledige masterplanafronding met UX en integraties (9 dec 2026, 21:42 UTC)

De eigenaar geeft nu expliciet aan om **alle masterplanfasen**, integraties en UX verder te bouwen. Dit vervangt de eerdere instructie om na het fase-4-rapport te stoppen voor code-side werk; hij geeft géén toestemming voor productie, merge, publicatie, echte betalingen/mails/campagnes of externe accountwijzigingen.

| Gewenst resultaat                                        | Status                  | Implementatie en testmethode                                                                | Acceptatie / bewijs / blokkade                                                                                                                        |
| -------------------------------------------------------- | ----------------------- | ------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------- |
| Lopende Upnova/fase-4-wijzigingen afronden               | Getest                  | Volledige suite op ongewijzigde eindcode, exacte commit en vijf CI-controles                | 180 bestanden/1.299 tests groen; commit `cfec457` gesynchroniseerd; vijf CI-controles groen; eindrapport bijgewerkt                                   |
| Resterende code-side masterplan- en UX-hiaten herstellen | In uitvoering           | Bestaande schermen en workflows verbeteren, geen tweede applicatie of nieuw designproject   | Gerichte regressies plus echte publieke browsercontroles; ingelogde praktijktests alleen met veilige QA-toegang                                       |
| Integraties en levenscyclus maximaal afwerken            | In uitvoering           | Bestaande providers/statussen/foutafhandeling verbeteren zonder schijnverbindingen          | Interne/mocked tests eerlijk benoemen; echte provideracceptatie blijft geblokkeerd zonder geautoriseerde testaccounts                                 |
| Search Console alleen-lezen test                         | Getest (accounttoegang) | Property opnieuw gelijst, exacte eigenaarskeuze gevalideerd en 1–7 december 2026 uitgelezen | HTTP 200 met zeven dagregels voor `sc-domain:foodloapp.com`; geen schrijfacties, sitemaps of URL-inspecties; nog geen volledige in-app klantkoppeling |
| Geblokkeerde praktijkvrijgave behouden                   | Geblokkeerd             | Geen omweg via directe accountmutaties of gesimuleerde live data                            | Stagingmail, QA-aanmelding, vijf sectorreizen, interactieve Nova en externe integraties wachten op benodigde toegang                                  |

## Afgeronde uitvoeringsronde — Upnova en fase 4 (9 dec 2026)

| Gewenst resultaat                                                                             | Status          | Implementatie en testmethode                                                                                                                                                                     | Acceptatie / bewijs / blokkade                                                                                                                |
| --------------------------------------------------------------------------------------------- | --------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------- |
| Upnova zichtbaar en consistent in website, app, toegang, Nova, metadata en juridische teksten | Getest          | Gedeelde merkwaarden, nieuw U/pijl-beeldmerk, vertalingen en AI-instructies; technische identifiers, repository en databasewaarden bevroren                                                      | 28 gerichte merk-/privacytests en 18/18 browserroutes groen; geen oude zichtbare namen; bewijs docs/phase-4/evidence/upnova-brand             |
| Fase 4 maximaal afronden zonder eerder bewezen werk te herhalen                               | Getest (intern) | Drie hiaten hersteld: zichtbare weglatingsmelding bij oudere gesprekken, nieuwer betaald strategieherstel krijgt voorrang, handmatige metingen zonder integratie blijven bruikbaar met bronlabel | 60 gerichte tests groen; geen nieuwe AI-oproep of synthetische test als echte AI-kwaliteit bestempeld                                         |
| Publieke merkervaring op desktop en mobiel verifiëren                                         | Getest          | NL/FR desktop en EN mobiel; home, prijzen, toegang, privacy, cookies en voorwaarden; PWA/offline en contactlink                                                                                  | 18 routes plus 3 metadata/controle-resultaten; geen consolefouten of horizontale overloop; screenshots bewaard                                |
| Volledige regressiereeks en fase-4-rapport met exacte commit/CI                               | Getest          | Volledige suite op eindcode, daarna commit en GitHub-controle                                                                                                                                    | 180 bestanden/1.299 tests groen; exacte commit `cfec457` en vijf groene CI-controles in `docs/phase-4/UPNOVA_FINAL.md`                        |
| Fase-4-rapport opleveren                                                                      | Getest          | Bewijs, commits, GitHub-status en resterende blokkades geconsolideerd                                                                                                                            | `docs/phase-4/UPNOVA_FINAL.md`; latere opdracht laat code-side fase 5 en alle overige masterplanfasen toe; externe acties blijven geblokkeerd |
| Stagingmail, herstel, QA-toegang, vijf volledige sectorreizen en interactieve Nova            | Geblokkeerd     | Geen omweg of directe accountmutatie                                                                                                                                                             | Externe stagingmail/QA-toegang ontbreekt; geen echte mails                                                                                    |
| Externe integraties live verifiëren                                                           | Geblokkeerd     | Alleen niet-afhankelijke code en tests verbeteren                                                                                                                                                | Geautoriseerde testaccounts en expliciete externe toestemming ontbreken                                                                       |

## Actuele werklijst — afronding tot een testbaar SaaS-product

- [x] Actuele code, GitHub/CI, modules, integraties en blokkades geïnventariseerd vanaf b35653d; bestaande applicatie en masterplan behouden, geen tweede applicatie of nieuwe fase geïntroduceerd.
- [ ] Geïsoleerde staging afronden met normale registratie/herstel, afgeschermde mailopvang, rollen, vijf sectorwerkruimtes, testopslag en Stripe-testmodus; geen directe authenticatiemutaties.
- [ ] Volledige klantreis en sectorervaringen aansluiten en in een echte browser testen; ontbrekende gegevens en niet-gekoppelde diensten eerlijk uitleggen.
- [ ] Nova als bestaande centrale groeiassistent controleren en verbeteren: context, bewijslabels, strategie, 90/180-dagenplan, campagnes, goedkeuringen, meting en optimalisatie.
- [ ] Integraties per levenscyclusfase inventariseren en veilig testen; externe accounts en acties zonder toestemming expliciet geblokkeerd houden. Eigenaar kan testtoegang voor Stripe, Google, HubSpot, Meta/LinkedIn en andere relevante diensten beschikbaar stellen; concrete autorisaties nog per dienst verzamelen. Ontbrekende externe toegang is op 9 dec gemeld als nog niet beschikbaar; geen nieuwe koppelingspoging zonder aanleiding.
- [ ] Externe toegang voor staging-e-mailbeheer en aanvullende datatests blijft geblokkeerd tot de eigenaar die heeft; Search Console-accounttoegang is met de gekozen property `sc-domain:foodloapp.com` echt read-only getest (zeven dagregels), maar de volledige in-app klantkoppeling vereist nog de eigen OAuth-configuratie en een ingelogde klantreis.
- [ ] Bestaande UX, mobiel gebruik, toegankelijkheid en NL/FR/EN gericht verbeteren zonder onnodige nieuwe modules.
- [x] Voorstellen 0099–0103 afzonderlijk op geïsoleerde staging toegepast; 68/68 SQL-suites groen en alle testrijen teruggedraaid, rollbacks behouden. Geen gedeelde/productiedatabase gewijzigd.
- [x] Gerichte betrouwbaarheidsfixes: Stripe-checkout krijgt een vaste idempotentiesleutel per poging, een lopende import haalt niet opnieuw bij de aanbieder op, Search Console herverifieert de property, provider-wachttijden zijn zichtbaar, auth-time-out is browsergetest, en Nova behoudt valuta's, recente gesprekscontext, beoordeelde voorgangers, feitactualiteit en betaalde strategieantwoorden. Gerichte tests groen; volledige praktijkreis blijft open.
- [x] Integratie-/UX-vervolg 9 dec: exacte valutaspecifieke metingen, gedeelde hubverversing, onderscheid tussen lopende/deels gelukte/mislukte imports, eerlijke laad-/fouttoestanden met retry, volledige reset bij een nieuw Nova-gesprek en mobiele geschiedenisfouten met herstel. Concurrentieclaims zijn voor Nova/strategie expliciet teamaangeleverd en onafhankelijk onbevestigd; databasehardning blijft een apart restrisico. 77/77 gerichte tests, typecontrole en build groen; volledige suite en commit/CI volgen. Rapport `docs/phase-5/INTEGRATION_UX_2026-12-09.md`.
- [x] Beschikbare regressies en rapportage afgerond: 179 bestanden/1.290 tests groen; exact 05eea22 lokaal en op GitHub, alle vijf CI-controles groen, PR #1 open en niet gemerged. Geconsolideerd rapport met testhandleiding in docs/product-completion/FINAL.md; laatste documentatie-only update heeft nog geen bevestigde eigen CI.
- [ ] Praktijkacceptatie blijft geblokkeerd: normale mailbevestiging/QA-aanmelding, extern bereikbare geïsoleerde staging, vijf sectorreizen, interactieve Nova en ontbrekende externe testautorisaties. Geen volledige productvrijgave.

## Afgeronde fase-7-werklijst — technische afronding binnen beschikbare mogelijkheden

- [x] Toegankelijkheid: publieke en gedeelde schermen deels gecontroleerd; toetsenbordmodaliteit en publieke reflow op 1280/640/320 px getest (30 aanvullende browsercontroles). Screenlezer, echte apparaten, echte browserzoom en de volledige ingelogde matrix blijven niet getest/geblokkeerd.
- [x] Privacy en juridisch: Mona als aanbieder, meertalige privacy-/cookie-/voorwaardenpagina's en cookiebanner gebouwd en browsergetest; info@mona.be bevestigd als contactadres; professionele juridische controle blijft een aparte vrijgave.
- [x] Gebruikersrechten: export, verzoeken en intrekken gebouwd; exacte aantallen bewaken volledigheid, ontbrekende geschiedenis geeft waarschuwing, foutafhandeling/herladen en statusuitleg toegevoegd. 42 gerichte controles groen; voorstel 0102 eerder 16/16 op staging teruggedraaid. Geen daadwerkelijke verwijdering of accountsluiting zonder aparte bevestigde opdracht.
- [x] Account en beveiliging: bestaande MFA/sessies behouden; snelle scan, diepe scan en linter beoordeeld; 0099/0100/0101 niet zonder afzonderlijke goedkeuring toegepast.
- [x] Betrouwbaarheid en operatie: rollen, incidenttriage, herstelproef, privacyinventaris en voorlopig verwerkersoverzicht vastgelegd in docs/phase-7/operations.md; automatische opschoning, actieve monitoring, mailboxontvangst en geoefend herstel blijven geblokkeerd.
- [x] Lokale verificatie: volledige eindcode-suite 173 bestanden/1.274 tests groen; 6/42 gerichte controles; 30 publieke browsercontroles; build OK. Technische commit 7962815.
- [x] Oplevering: geconsolideerd eindrapport in docs/phase-7/FINAL.md en als bestand; technische afronding binnen beschikbare mogelijkheden, geen volledige praktijkvrijgave.
- [ ] Exacte eindcommit-GitHub/CI: bij laatste controle GitHub op 54f54af (vijf groen), lokale technische commit 7962815 nog niet gesynchroniseerd. Wacht op platform-synchronisatie en exacte CI-run.
- [ ] Praktijkvrijgave: ingelogde klantreizen/Nova/privacypaneel/fotogalerij wachten op veilige QA-toegang; externe integraties op testaccounts; herstelmail op geïsoleerde opvang; echte apparaten/schermlezers en herstelproef niet getest. Geen automatische verwijdering, monitoring, migratie, merge of productie-uitrol.

## Fase 6 — technisch gereed binnen beschikbare testmogelijkheden

- [x] 8 dec: CI groen op 19c30a4; 0099/0100/0101 proef 13/13, 7/7, 6/6 (niet uitgevoerd); websitescope en fotolinks in code; reizen/Nova/integraties blijven geblokkeerd.
- [x] 8 dec: CI groen op b86f119; voorstellen 0099/0100 met rollback proefgedraaid (13/13, 7/7); restrisico's in docs/phase-6/proposals-and-risks.md. Live toepassing wacht op goedkeuring.

## Actuele fase-6-checklist

| Taak                                      | Status                                                            | Bewijs / afhankelijkheid                                                                                                              |
| ----------------------------------------- | ----------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------- |
| Bestaande fase-6 GitHub/CI                | Bevestigd                                                         | 4160f3b zit in 840e03b; 840e03b gesynchroniseerd, alle vijf jobs groen; geen aparte 4160-run                                          |
| QA-toegang veilig onderzoeken             | Onderzocht; herstel geblokkeerd                                   | Acht bevestigde QA-accounts; wachtwoordbestand ontbreekt; eigenaar bevestigd: géén afgeschermde testmailbox; geen accountwijzigingen  |
| Vijf afzonderlijke interne bedrijfsketens | Opnieuw getest                                                    | 95 synthetische ketencontroles; geen nieuwe AI-antwoorden                                                                             |
| Extra fout-/securityregressies            | Getest op staging                                                 | 21/21 suites; 145 tabeltellingen gelijk; nul auth-mutaties                                                                            |
| Herstel-/netwerkfouten desktop en mobiel  | Getest                                                            | Vijf proeven per formaat; 1280×1800 en 390×844; auth-POST’s onderschept, nul mails                                                    |
| Vijf volledige ingelogde klantreizen      | Geblokkeerd                                                       | Normaal beheerde staging-QA-toegang nodig; webshop/lokale dienst eigen identiteit nodig                                               |
| Vijf nieuwe interactieve Nova-tests       | Geblokkeerd                                                       | Zelfde QA-toegang; synthetische tests tellen niet als AI-kwaliteit                                                                    |
| Publiek leesbare limieten                 | Risicoanalyse gereed; bevinding actief                            | Alleen aangemeld, vier globale velden; geen tenantlek aangetoond; least-privilege-aanpassing wacht op apart gedeeld-databasemandaat   |
| Diepgaande securityscan                   | Afgerond op 840e03b                                               | 1 kritiek + 7 waarschuwingen; kritiek gerepareerd als voorstel 0099 (staging 6/6, teruggedraaid), niet toegepast op gedeelde database |
| Stripe-terugkeeradres                     | Gerepareerd in code                                               | `src/lib/billing-return-url.ts` + 5/5 unit-tests; echte betalingsstroom niet ingelogd getest                                          |
| Volledige testsuite en eindcontroles      | Getest                                                            | 167 bestanden/1.229 tests groen; lint 0 fouten/59 waarschuwingen; platform build groen                                                |
| Echte externe klantkoppelingen            | Geblokkeerd                                                       | Geautoriseerde klanttestaccounts/OAuth/leessleutels ontbreken; interne tests wel uitgevoerd                                           |
| Commerciële beoordeling                   | Niet gevalideerd                                                  | Geen volledige nieuwe ingelogde reis, AI-kwaliteit, betalingsbereidheid of marktresultaten                                            |
| Bijgewerkt rapport + nieuwe commit/CI     | Rapport bijgewerkt; exacte nieuwe CI afhankelijk van platformsync | docs/phase-6/README.md sectie 12; nieuwe commit vereist eigen CI, niet oude groene jobs                                               |
| Fase 7                                    | Niet gestart                                                      | Alleen na expliciete goedkeuring                                                                                                      |

Onderstaande fasestatussen zijn historische bewijsstukken, niet de actuele werkqueue.

| Taak                                          | Status          | Bewijs                                                  |
| --------------------------------------------- | --------------- | ------------------------------------------------------- |
| Omgevingen aantonen                           | Getest          | docs/phase-0/01 (preflight staging, .env, cloud-status) |
| Routekaart + redesignbeslissing (43 routes)   | Geïmplementeerd | docs/phase-0/02 + 18 screenshots                        |
| Flowkaart                                     | Geïmplementeerd | docs/phase-0/03                                         |
| Nova-functiekaart                             | Geïmplementeerd | docs/phase-0/04                                         |
| Integratiematrix                              | Geïmplementeerd | docs/phase-0/05                                         |
| Afhankelijkhedenkaart                         | Geïmplementeerd | docs/phase-0/06                                         |
| UX-problemen                                  | Geïmplementeerd | docs/phase-0/07                                         |
| Beveiliging nulmeting                         | Getest          | docs/phase-0/08 (60/60 staging)                         |
| GitHub/CI-nulmeting + CI-fouten (lint, audit) | Getest lokaal   | docs/phase-0/09; CI na sync te bevestigen               |
| Ingelogde screenshots desktop/mobiel          | Geblokkeerd     | Database gepauzeerd; staging-wachtwoorden ontbreken     |
| Commerciële toets per fase                    | Niet gestart    | Vanaf fase 1 in elk rapport                             |

## Fase 1 — databasevoorstellen: pakket 1–6 live; 0067–0092 (incl. 0087, 0088, 0088a, 0091) toegepast en inhoudelijk vergeleken

## Fase 2 — afgerond (8 dec 2026): Nova overal zichtbaar; ingelogde pagina-audit 35 pagina's × eigenaar desktop 1280 + kijker mobiel 390 zonder paginafouten, horizontale overloop of oude assistentnamen (laatste 3 bevindingen opgelost)

## Fase 3 — afgerond (8 dec 2026): volledige publieke/toegangs- en gedeelde applicatieredesign; 32 appschermen als eigenaar desktop + kijker mobiel, 5 publieke mobiele routes, handmatige onboarding E2E met read-back, NL/FR-interacties en donkere modus gecontroleerd; 1.194 tests groen. Rapport + 10 screenshots: docs/phase-3/

## Fase 4 — afgerond (8 dec 2026), integrale cyclustest: drie bedrijfstypes (fitness, SaaS, restaurant) echt doorlopen op staging van begrijpen tot verbeteren; hersteld: campagnestappen uit een plan worden nu conceptcampagnes (voorstel 0096, staging; live wacht op goedkeuring), labels in goedkeuringsvoorstellen, laatste oude assistentnamen. Rapport: docs/phase-4/README.md.

## Fase 5 — goedgekeurd binnen scope (8 dec 2026): webhooks (0097) + hardening (0098) op staging, Nova toont herkomst/correcties; externe klantkoppelingen wachten op toegang. 0096–0098 blijven uitsluitend staging. Fase 6 is goedgekeurd en gedeeltelijk getest; commerciële vrijgave blijft geblokkeerd. Rapport: docs/phase-5/README.md.

## Rebuild master prompt (Dec 2026) — status

- Done: new visual identity (ivory/ink palette, Fraunces + Inter, dark sidebar with plain-language questions per destination, pill tabs, mobile bottom bar with "Vraag het"). Public site checked in browser (NL).
- Done (8 Dec): coherent public/access/pricing design, shared application components, 3-minute onboarding progress and full desktop/mobile audit. Expert/test tooling stays outside beginner navigation; staging remains explicitly labelled.
- Phase 6: five sector journeys; internal persistence tested, full commercial end-to-end validation blocked by staging sign-in and external test-account dependencies.

# UX A–Z redesign (1 December 2026)

| Phase                                                                                                                                            | Status                                |
| ------------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------- |
| 1 Shell & navigation: 4 daily destinations, one tab row each; settings + expert tools apart                                                      | Done, tests pass                      |
| 2 Overview: business identity card (name, sector, description, active goal, budget, control promise); extra figures folded                       | Done; signed-in browser check not run |
| 3–5 Marketing / Customers / Results grouped into single tab rows per destination                                                                 | Done (navigation level)               |
| 6 Public site promise rewritten in plain language (EN/NL/FR)                                                                                     | Done, browser-checked NL              |
| 7 Language: shell tools, notifications, password reset, invitation, 404 and errors translated; "Growth Officer" jargon replaced in all languages | Done; full suite run                  |

# Master execution mandate — 1 December 2026

This section is the active checklist. Historical sections below are evidence, not current completion claims.

| Phase / work                                                 | Status                         | Implementation / verification                                                                                                                                                                                                                                | Dependencies and acceptance                                                                                  |
| ------------------------------------------------------------ | ------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------ |
| Branch, staging identity, baseline, exact GitHub CI          | Verified                       | Authorized branch; starting def5ed7 synchronized with five CI checks passed; staging marker, 109 tables, 1,130-test baseline verified                                                                                                                        | New commit CI remains a separate post-save check                                                             |
| Security / active-plan 0094 / lead intake 0093               | Tested (staging)               | 1 Dec 13:15: root cause of the 0093 blocker was a missing `-- PROPOSED migration` header, not platform access; applied to staging via apply-proposal.ts (21/21), 59/59 staging SQL suites pass; privilege suite allowlists the three narrow public lead RPCs | Shared bounded website reader hardened; 58 staging rollback suites pass, active-plan suite expanded to 14/14 | 0093 requires a supported staging migration action; production 0094 awaits explicit authorization; outbound warnings remain open |
| First-time routing and essential onboarding → growth plan    | Implemented                    | Website/manual details → ambition → duplicate-safe scoped goal → explicit 90/180-day plan preparation; no automatic paid AI                                                                                                                                  | Authenticated staging session required for real persistence/industry E2E                                     |
| Four simple primary destinations, advanced pages preserved   | Tested                         | Today / My Growth Plan / Customers / Results; all URLs retained; navigation/i18n tests pass                                                                                                                                                                  | Signed-in keyboard/mobile review requires staging session                                                    |
| Industry/channel intelligence and modeled budgets            | Implemented                    | Existing metered strategy extended with sector/channel references; interactive scenarios and explicit user assumptions tested                                                                                                                                | Real restaurant, fitness and B2B SaaS strategy quality remains unverified                                    |
| Strategy → campaign → content → tasks → approval             | In progress                    | Existing conversion and Studio handoffs retained; review gaps                                                                                                                                                                                                | Atomic scoped creation, no external execution implied                                                        |
| Analytics, Search Console, email, WordPress, ad integrations | Blocked by external dependency | Review existing read-only providers and honest statuses; no simulated live claims                                                                                                                                                                            | Authorized provider credentials/accounts and real retrieval tests                                            |
| Stripe subscription lifecycle / commercial activation        | Blocked by external dependency | Review existing billing/accounting before introducing any payment code                                                                                                                                                                                       | Test-mode credentials and role-checked accounting design; live activation requires authorization             |
| Legal rights, operations, recovery and help                  | In progress                    | Real help translation-registration bug fixed; no invented legal entity, support address or backup evidence                                                                                                                                                   | Rights/export/deletion and operations infrastructure remain unfinished; professional legal review required   |
| Actual performance fallback                                  | Tested                         | Bounded CSV → explicit row review → existing RPC → exact scoped read-back; partial-failure retries and manual provenance tested                                                                                                                              | Authenticated staging persistence requires existing QA session                                               |
| Regression, UX/accessibility, security and complete journeys | Tested                         | Final 1,163 tests / 154 files pass; formatting passes; lint 0 errors / 58 existing warnings; platform build OK; 58 rollback SQL suites, 15 signed-out route gates and three viewport layouts pass                                                            | Signed-in E2E still not run; no security certification claimed                                               |
| Commit, exact-commit GitHub/CI and completion report         | Tested                         | Implementation saved as 5f93b19; post-save GitHub check: Not synchronized, no CI run for that commit yet; final evidence recorded                                                                                                                            | Documentation checkpoint also requires post-save sync; never infer latest CI from the green starting commit  |

Signed-in staging check (1 Dec): QA accounts re-seeded (staging only), staging app on :8091; owner desktop 1280 and viewer phone 390 opened 20 product pages each — no page errors, crashes or horizontal overflow; owner first visit routes to onboarding, viewer does not. Full enquiry submit → CRM → sale and three industry journeys still NOT RUN; production 0093/0094 await authorization.

Continuation/evidence: `docs/ux/MASTER_EXECUTION_2026_12_01.md`. Full mandate is not complete; resume at staging lead/session access, transactional campaign packages, provider/payment test-mode work and rights/operations, without repeating the baseline audit.

# AI Growth OS — Task Queue

## Complete product execution mandate (30 November 2026)

- [x] Campaign briefing → editable Content Studio draft: scoped source reads, explicit creation, stable retry identity, exact read-back, no inherited approval; unit and mocked interaction tests pass, authenticated persistence NOT VERIFIED.
- [x] Growth Officer recommendations now open campaign/task review directly through the existing atomic conversion; no copy/paste or new inference call. Mocked conversion tests pass; authenticated writes NOT VERIFIED.
- [x] Qualified enquiry → exact-contact sale preparation shortcut; no automatic save and no fallback for unavailable contacts. Existing CRM persistence retained; public intake remains unavailable pending staging schema.
- [x] Seven performance views share one entry with URL-addressable tabs; existing calculations/routes preserved; unit-filtered entry cannot silently broaden. Website-first onboarding profile-load failures now recover without treating failed reads as empty.
- [ ] Complete remaining marketing, SEO, acquisition, lead-conversion and page-level UX workflows; no real provider writes or production changes.
- [x] Fresh baseline 1,102 tests; final 1,120 tests / 146 files; lint zero errors / 58 existing warnings; platform typecheck/build OK; staging-only signed-out gates checked across 36 route/language/device cases with no overflow/runtime errors. Authenticated workflows NOT VERIFIED.
- [ ] Latest commit sync/CI must be checked after saving; no earlier commit's CI is evidence for this round.
- [ ] Operational lead persistence and authenticated E2E require safe staging-targeted migration/session access; do not bypass safeguards.

## Break the implementation bottleneck (26 November 2026)

- [x] Authorized branch and staging identity verified; fresh 1,068-test baseline passes; saved HEAD 86009ec synchronized with all five CI checks passing.
- [x] Migration/access investigation complete: staging connection and marker work, but the mandatory migration tool and auth-session CLI have no staging target. Existing scripts cannot override platform restrictions; no schema/auth changes attempted. Concrete requirements in docs/ux/IMPLEMENTATION_BOTTLENECK.md.
- [x] Customer-care implementation: explicit internal retention/reactivation/follow-up tasks from caller-refetched sales, stable retry request/input fingerprints, owner assignment, scoped read-back and task history. Mocked boundary/interaction tests pass; authenticated staging writes NOT RUN.
- [x] Campaigns open original Content Studio pieces and exact version decisions; edited drafts never inherit approval. Studio reads complete scoped collections, searches/pages the library, serializes revision-checked saves, blocks unconfirmed version creation and warns before navigation.
- [x] Integration history now traverses complete scoped keysets, including all referenced finished tasks; failed actions recover controls. Final 1,101 tests / 141 files pass; 57 staging SQL suites pass and roll back; lint zero errors / 58 existing warnings; platform build OK.
- [x] Credit evidence recorded: 58.01 completed-request credits since the 26 November 15:05 mandate, current request 15.60 so far, workspace balance snapshot 27.21; in-flight/final costs distinguished. Latest-commit sync/CI checked after saving, not inferred from earlier CI.
- [ ] Operational lead intake and authenticated product-wide E2E remain blocked on staging-scoped migration and test-session facilities. Wider page-by-page UX and complete orchestration/optimization are still unfinished; external providers/actions and production require separate authorization.

## Integration verification (26 November 2026)

- [x] Verify authorized branch and 7f992e8: synchronized; all five GitHub CI checks pass. Fresh baseline: 1,056 tests pass; ESLint zero errors, 58 existing warnings.
- [x] Improve connected enquiry recovery, inbox triage and enquiry → exact CRM contact → sale continuity; confirmed/cancelled loss decisions; preserve unsaved contact/sale inputs after transport failures. 1,068 tests pass; zero lint errors / 58 existing warnings; platform build OK. Mocked interaction tests are not authenticated E2E.
- [x] Public browser verification: nine EN/NL/FR × desktop/tablet/phone staging checks; unavailable form/retry, metadata and exact-contact sign-in gate; no overflow/runtime errors. No successful submission claimed.
- [ ] Staging lead persistence remains blocked: migration tool schema inspected, no staging target; shell schema writes prohibited. Verified staging marker; 57 existing migration hashes match repository prefix (58 files), proposal 0093 absent, no lead tables. 57 existing SQL suites pass and roll back; new lead suite NOT RUN.
- [ ] Authenticated staging journeys require an authorized existing session; staging QA credentials absent and auth-session help has no staging-target option. Do not mint a production session or weaken authentication. Onboarding, campaign approval/execution/review, lead delivery/CRM/follow-up, retention and performance E2E remain NOT RUN.
- [ ] Remaining integrated product programme and actual provider activation remain incomplete; production and external writes stay out of scope.

## Execution correction 2 (26 November 2026)

- [x] Connected lead intake source: public multilingual form, configuration, atomic persistence/CRM proposal, qualification and internal follow-up. NOT operational: proposal 0093 is not applied because the available migration tool targets the unauthorized production backend. New SQL suite is pending, not passed.
- [x] Four primary domains with all prior contextual destinations retained; CRM search/open-sales filters, disclosed labeled creation forms, enquiry handoffs; mobile drawer keyboard isolation/focus and accessible tab arrows.
- [ ] Apply and validate proposal 0093 through an authorized staging-targeted migration tool, then real public submission → CRM → qualification → follow-up read-back. No lead intake completion claim.
- [ ] Authenticated campaign/CRM/product-wide UX verification requires existing safe staging sign-in access; credentials unavailable, no auth bypass or changes.
- [ ] Remaining full product programme (broader page-by-page UX, retention, orchestration, optimization) is not finished; live integrations/email/publishing/spend remain unauthorized.
- [x] Current verification: 1,056 tests / 134 files pass; lint 0 errors / 58 existing warnings; platform build OK; 57 existing staging SQL suites pass with rollback; 9 public language/device checks pass. Proposal 0093 and authenticated E2E are NOT RUN. Evidence: docs/ux/EXECUTION_CORRECTION_2_VALIDATION.md.
- [x] Verify 3acf535: clean authorized feature branch, GitHub synchronized; CI unit/build/audit/secret checks pass, ESLint fails on six formatting errors. Fresh baseline 1,032 tests passes.

## Continuation mandate (26 November 2026)

- [x] Lead intake step 1: pure validation (consent, honeypot, 3 s fill time, normalised email, per-day idempotency key) in src/lib/lead-intake.ts, 6 tests.
- [ ] Lead intake step 2: staging schema (form keys → workspace, insert-only intake, rate limit) + public /api/public/lead route + CRM contact creation.
- [ ] Product-wide UX transformation on four domains; authenticated E2E (blocked: no safe staging test account).

## Execution correction (26 November 2026)

- [x] Implement campaign proposal → contextual specialist tasks → recorded results → human review → next-step preparation: stable per-version task IDs, atomic insert batches, resumable assignment, separate run approval, recorded result stages, explicit capped rework with human feedback and actual result downloads. Not an E2E completion claim.
- [ ] Validate campaign UX on mobile and desktop; authenticated staging flows require existing safe test access, never security changes.
- [x] Continue independent work: scoped CRM sales/retention/reactivation handoffs, currency-separated pipeline values and complete scoped task/CRM reads; Growth Officer receives bounded selected-campaign result/decision evidence. External actions and production remain unauthorized.
- [ ] Remaining A–H programme is not complete: broader UX, lead intake, operational retention/referrals, real integrations and authenticated end-to-end workflows still remain; real providers require credentials/authorization, browser verification requires safe staging test access.
- [x] Re-verify authorized featurebranch, staging identity and baseline: 1,005 tests passed in 127 files; no schema changes.
- [x] Validation so far: 1,026 unit/component tests in 129 files; all 57 staging SQL suites pass and roll back (including campaign batch, assignment, RLS and specialist QC). Browser: signed-out staging login only on desktop/tablet/phone; no overflow/runtime errors. Authenticated central flow NOT RUN. GitHub remains a separate post-commit check.

## Integrated product gap discovery (26 November 2026)

- [x] Review all 26 requested capability areas against existing implementation and tests; source review and live validation separated in docs/ux/PRODUCT_COMPLETENESS_GAPS.md.
- [x] Reliable campaign measurement windows, provenance, dated cost comparisons, scoped experiment evidence and prioritized contextual Growth Officer handoffs; no duplicate model, paid AI or external action.
- [x] Full regression: 1,001 tests / 126 files; signed-out staging EN/NL/FR desktop/tablet/phone checks pass with no overflow/page errors. Synthetic component tests are not authenticated E2E evidence.
- [ ] Authenticated campaign results → Growth Officer → persisted output: blocked by missing temporary staging test credentials; no reset/MFA change/paid call authorized.
- [x] Evidence saved; code committed as 879b562. Formatting, changed-source ESLint and platform compilation passed. GitHub checked after commit: Not synchronized; no CI run for this code commit yet (the platform sends commits after the turn).

## Master product transformation (25 November 2026)

- [x] Public website implemented: concrete positioning, four channel areas, interactive illustrative five-step campaign journey, specialist work, approvals, use cases, pricing/credits and five FAQs; EN/NL/FR. Existing image reused; no production publication, fabricated metrics or guaranteed sales.
- [x] Campaign presentation implemented: audience/channels on cards, scoped question-bound Growth Officer references, overview/plan/content/budget/work/results/approvals with team/files/history behind advanced disclosure. Existing finance/lifecycle and operational capabilities retained. Component/reference tests passed; authenticated browser validation NOT RUN.
- [x] Registration entry: public campaign CTA opens the existing signup form directly (one navigation, three inputs); no account created, email sent, provider changed or auth rule changed. Pricing uses shared buttons and explicit loading/failure/empty states, no fabricated price fallback.
- [ ] Registration/onboarding, strategy, execution, results and organization: continue the earlier product-wide queue; full persona usability measurements remain required.
- [x] Public browser validation: 9 locale/device combinations (EN/NL/FR × 1280×1800, 822×698, 390×844), all five demo steps and five FAQs; signup and pricing navigation; no overflow/runtime errors. Dark tablet screenshot and controlled pricing failure/retry verified. Not a formal WCAG/human usability certification. 980/980 tests in 124 files; ESLint zero errors/58 existing warnings; platform build OK.
- [ ] Authenticated scenarios A–G and six-persona usability validation remain blocked on missing temporary staging credentials; signup submission/confirmation, campaign save/read-back and paid AI generation NOT RUN (no secrets/auth resets this round).
- [x] Previous campaign round saved and GitHub synchronized at 73db78ea5eeb0788abf7097af8716d4111839f0d; all five CI checks passed before new edits.

## Campaign-first A–Z product correction (24 November 2026)

- [x] 1–3 Entry-page/navigation implementation: campaigns first, 33 menu destinations retained (including the old command center at /app/overview), shared campaign cards with status/objective/budget/recorded KPI and task progress; unknown ledger stays unknown and currencies/test spending stay separate. Route/locale/helper tests passed; authenticated browser validation remains below.
- [x] 4a Guided start: choose an objective (including custom text), enter a manual draft or hand off a scoped editable question to the Growth Officer; no automatic inference, approval, spending or credit use. Creation/edit fields and campaign measurement/spending/specialist details progressively disclose. Interaction tests passed; authenticated save/read-back and AI proposal review NOT RUN.
- [ ] 4b Complete structured campaign proposal/review flow, existing-campaign overlap checks and contextual AI follow-ups. Existing Growth Officer handoff only; no new AI calls made.
- [ ] 5–6 Strategy/goals/opportunities; plain-language tasks, execution, budgets and approvals.
- [ ] Explicit test-record classification and scoped exclusion across UI/AI/reporting without deleting history (staging-only reviewed schema needed).
- [ ] 7–8 Results/financials; business, organization/settings and integrations.
- [ ] 9–10 Authenticated desktop/tablet/phone and five-persona end-to-end verification: isolated staging app passed identity/key guards and started; /app redirects correctly to sign-in without runtime errors/overflow at 1280/820/390. Existing QA credentials under /tmp were lost on sandbox restart; sign-in/save/read-back NOT RUN. No passwords/MFA rotated or auth records changed. NL/EN/FR key completeness + route/helper/component tests passed; no paid AI calls.
- [x] Existing CI lint error in the staging credit-grant utility fixed by replacing an explicit any with the ledger-row type; utility NOT EXECUTED and grants/authentication untouched.
- [x] Entry-round verification: 975/975 tests across 123 files, focused checks 53/53; full ESLint zero errors (58 existing warnings); current platform build OK. Details and NOT RUN journeys in docs/ux/CAMPAIGN_FIRST_ROUND.md.

## Reported module-load failure (2026-11-24)

- [x] Shared eager route fallback and document-reload retry for failed page chunks; all route declarations and other loading paths inspected (`docs/ux/MODULE_LOAD_RECOVERY.md`), EN tablet/FR desktop browser recovery passed, 966 tests passed; original remote asset availability and signed-in Growth Officer not independently verified. No database, authentication or production changes.

## Round 6 — complete UX/UI workstream, phase A–B (2026-11-23, staging only)

- [x] Phase A audit: automated sweep of all 34 signed-in pages × desktop/tablet/phone + screenshots; inventory, findings and backlog in `docs/ux/UX_AUDIT.md`.
- [x] Phase B navigation: 7 destinations in journey order (Home, AI team, Your business, Growth plan, Execution, Results, Organization), max 7 tabs, AI specialists added, URLs unchanged; EN/NL/FR; rules tested.
- [x] Active tab visible again; current tab scrolls into view on phones; 44 px tab targets.
- [x] Accessibility: 70 unnamed fields on Goals and 2 on Business knowledge named; Organization overview title shown while loading/failing; AI statement labels and recommendation links meet 24 px target size.
- [x] "Performance" renamed "KPIs & targets" (NL/FR) so it no longer reads like Business performance.
- [x] P1 Home: attention, goal, priorities and active work first; four secondary sections fold (remembered); readable activity previews (no raw AI Markdown); phone 12.7k → 9.6k px.
- [x] Home: merge the two "next best actions" lists (business summary + signals).
- [x] P1 Goals & budget: plan, budget and linked work fold per goal (primary open); 7.4k → 3.4k px desktop.
- [x] P2 Growth Officer: conclusion + actions first, evidence/reasoning folds (label-based, tested); question box pinned on all sizes; clean conversation titles. Browser: admin desktop/tablet, member phone.
- [x] P2 Tasks filters: one scrolling row on phones (36 px), chosen filter kept in view. Results tabs fit at 820 px; overflow arrows elsewhere.
- [x] P3 One smallest type step `text-2xs` (11 px) replaces 268 ad-hoc 10/11 px sizes (tested with tailwind-merge).

## Round 7 — maximum autonomous mission (2026-11-24, staging only)

- [x] Home: one "Next best actions" list — signals to act on first, then the top 3 growth actions; business summary is figures only ("Revenue and spend"). Browser: admin desktop, member phone.
- [x] Sweep 2 (33 pages × desktop admin / tablet viewer FR / phone member): no horizontal overflow, one h1 everywhere, no console errors; standalone links ≥ 24 px (Home, Situation, Business, Revenue, Improvements, task titles).
- [x] AI specialists: capability table folds (phone 6.6k → 4.4k px). Notifications: translated titles/details per kind (were English-only), AI summaries as 2-line previews (6.0k → 3.8k px). Knowledge base: first 8 facts + show all (7.6k → 5.3k). Business performance: top 4 growth actions, comparison and growth levers fold (8.9k → 6.0k).
- [x] Experiments: lifecycle as one line + quiet progress bar (chips looked like buttons); hypothesis first, full design on request (phone 5.0k → 2.9k px). Growth intelligence: fact source shown in words ("Confirmed · Entered by your team"), not the raw value "user"; valid description-list markup.
- [ ] Remaining page redesign sweep: Business profile/knowledge, Situation, Opportunities, Strategies, Campaigns, KPIs, Economics, Reports, Experiments, Organization, Integrations, Approvals, Settings, Owner center, Billing.

## Round 5 (complete UX finish)

- [x] Server refusals (no credits, another request open, request still active) read in EN/NL/FR on every AI screen, kept under the 200-character display cap.
- [x] Strategy panel offers recovery of an open/refused request; closed requests leave the "unfinished" list.
- [x] One-time +200 staging testcredits (2026-11-24) via MFA-checked admin_grant_credits after restoring staging owner TOTP (`scripts/staging/owner-mfa-grant.ts`); French strategy test completed (9 credits), balance 183
- [ ] Strategy request end to end in French (generate, save, reload, reopen, credits): waiting for the approved staging credit grant through the existing role/MFA-checked function.
- [ ] Re-run the full growth cycle with new records after credits are available.
- [ ] Persona re-sweep (5 roles × EN/NL/FR × desktop/tablet/phone) after the redesign.
- [x] Full lifecycle run on staging through the interface (admin, EN): goal → AI strategy (saved) → Growth Plan draft → approved → initiative turned into a project → campaign linked to goal/strategy/initiative with KPI → awaiting approval → approved → active → task → done → €120 hand-entered spending → Growth economics shows €120 → metric + October result → growth chain shows the result. Found and fixed on the way: strategies came back in the business-facts language instead of the interface language; new campaigns could not pick a goal; campaign progress always said spending was "not recorded"; a search inside "My tasks" gave no way to search all work; long strategies were one wall of text; goal cards had no heading and their fields repeated the same names; the results step said "done" instead of "measured".
- [x] GitHub sync + CI: round-4 commits synchronized at 4e5655a, all five CI checks passed (checked at start of round 5).

## Round 5 — ultimate master build: CI stabilization + lifecycle validation (2026-11-23, staging only)

- [x] GitHub audit: branch product/operating-system-experience-blueprint, local HEAD a280a0c = GitHub branch HEAD (Synchronized), PR #1 open → main; CI 4/5 green, ESLint red.
- [x] ESLint root cause (reproduced on a clean install of the PR merge commit): 16,266 Prettier findings in 470 files + one `any`; formatted with the project's own settings, generated backend client excluded from formatting, local build cache excluded from lint. Lint: 0 errors, 58 warnings left visible (react-refresh structure, 2 intentional id-keyed effects).
- [x] CI reproducibility: Bun pinned 1.4.4 (= local), checkout v5 (Node 24 warning). Routines: `scripts/ci/format-changed.sh`, read-only `scripts/ci/github-status.ts`.
- [x] Performance: workspace list and learning list were re-created every render (organization context re-rendered all consumers); memoized.
- [x] "My tasks" empty state: says nothing is assigned to you and offers all tasks (EN/NL/FR), browser-checked EN/FR.
- [x] Personas B–E page sweeps on staging: B admin EN desktop (12 lifecycle pages), C member NL phone, D viewer FR tablet (no create/plan buttons, AI starters disabled with reason), E owner EN desktop (organization overview). One h1 per page, no overflow, no console errors.
- [x] Growth Officer on the latest code: member NL phone, campaign-attention question; structured, labelled answer; 6 credits = usage event = ledger delta.
- [ ] CI result for the new commit: visible only after the platform pushes; check with `bun scripts/ci/github-status.ts` next round.
- [ ] Full lifecycle run that creates new records (goal → strategy → initiative → campaign → tasks → KPI → report) end to end on staging.
- [ ] Old QA records with broken titles ("{", answer headings as campaign names) remain on staging; deletion not authorized.

## Round 4 — product excellence, intelligence, consistency, validation (2026-11-23, staging only)

- [x] Verify branch, HEAD, GitHub, staging (HEAD c84969a = GitHub branch, compare identical; staging ledger 57, 58 files: 0057 is the live-only 0088a subset, already in staging via proposal 0088).
- [x] P2 Growth Officer: question focus (relevant context first, background shortened before dropping), answer structure (happening / evidence / why / cause / uncertain / next / measure), trade-offs, no needless questions. Real staging runs: NL owner campaigns 7 credits, FR member mobile blocked work 6 credits (= usage events = ledger).
- [x] P1 One page header pattern on every module (title, purpose, actions), localized titles; menu labels match titles; 32 pages aligned (NL admin desktop, FR viewer mobile).
- [x] P4 Persona journeys A–E on staging (A round 4; B–E page sweeps round 5).
- [x] P5 Security: 39/39 server functions authenticated, no API routes, basic scan clean, 55/55 staging SQL suites (0090 25/25), minimatch fixed, esbuild (drizzle-kit CLI only) analysed and accepted.
- [x] Forms show their field names (goal, budget, competitor forms); plain words for 'starting point', 'target' and 'spending limit'; persona A goal journey checked EN tablet + NL mobile.
- [ ] P6 Lifecycle handover review (business → … → optimization).
- [x] GitHub sync check routine (script + rule) — round 5.

## Round 3 — continuous master development (2026-11-23, staging only)

- [x] E Connected growth journey: 12 steps from onboarding to "what happens next", per role, unknown when a read fails, contradictions counted; compact on Home, full under the business summary (EN/NL/FR, tested, browser-checked).
- [x] A Evidence per AI statement: each label opens the cited records (looked up under the viewer's access), what the answer itself says about source/formula/period, and a plain support verdict; no invented confidence. Real staging conversation: 5 credits = usage event = ledger.
- [x] B Same labels on every report figure (business, economics, initiative, strategy, learning) with source, formula and period; estimated gross profit labelled estimate.
- [x] C Organization Growth Officer: same labels for objectives, priorities, recommendations, risks, KPIs, gaps and opportunity evidence; facts need a cited business record; business vs organization level shown. Real staging run: 12 reserved, 4 refunded, 8 charged = usage event.
- [ ] D Visual consistency pass across modules.
- [ ] F Growth Officer intelligence improvements.
- [ ] G Five persona journeys re-run on the new screens.
- [ ] H Security revalidation after this round (no schema changes this round).
- [ ] J GitHub sync: commits are pushed by the platform after the turn; verify next round.

## Round 2 — onboarding, trustworthy answers, journeys (2026-11-22, staging only)

- [x] Verify branch, HEAD, clean tree, staging project and ledger before work (HEAD 0f9fc65, ledger 57, proposals to 0090).
- [x] A Onboarding: customers, sales process, challenges, resources, ambitions, time horizon, constraints; short skippable steps, saved progress, editable, EN/NL/FR, mobile; reuse existing facts/knowledge (no second store).
- [x] A Business understanding summary after onboarding (confirmed vs assumption, missing), editable; connect to Growth Officer, knowledge, goals, next step.
- [x] B Growth Officer + specialist/team answers: claim-level labels (EN/NL/FR), fact worded uncertain → hypothesis, legend.
- [x] B Evidence drill-down per labelled statement; same labels in reports and organization officer (round 3).
- [x] B Five controlled staging Growth Officer scenarios; 27 credits = usage events = ledger.
- [x] C Persona journeys (page walkthroughs A–E + member/viewer; fixes: read-only onboarding overview for non-editors, economics main title) A–E (simulated), roles, languages, devices.
- [x] D First-growth journey after onboarding: summary → fill gaps → growth situation → prepared Growth Officer question → goal (per role, tested).
- [x] E Next step aware of onboarding progress, approvals and warnings; members told proposals wait for an administrator (tested).
- [x] F Website-check limit refusal in the browser NL/EN/FR (reserved domain, no fetch, nothing saved); unregistered target counted as failure.
- [ ] G UX consistency pass across modules.
- [x] H Revalidation: 55/55 staging SQL suites incl. 0091 (stale edits, repeats, unauthorized edits), production packages clean.
- [ ] H Two moderate advisories in developer tools only (esbuild via drizzle-kit, minimatch via eslint/gateway tooling): upstream packages, not in the app.
- [ ] GitHub sync status checked honestly.

## Grand master mission, round 1 (UX, guidance, Zod 4) — 2026-11-22

- [x] Environment verified (branch, HEAD 48f1206, clean, staging ledger 57, proposals to 0090; no migrations this round).
- [x] Home: one clear next step for the person's role (pure `next-step.ts`, no AI/credits), with up to two alternatives.
- [x] Home: short "How it works" guide that teaches through the real pages; dismiss per person, reopen from the header.
- [x] Home: extra figure tiles behind one "Show all figures" button (remembered per person and business).
- [x] Fix: members were sent to the business setup that only editors can confirm (Home warning and quick action).
- [x] Business details: "What we know about your business" per topic (confirmed / found / AI guess / contradicting / older than a year / missing / not checked), with what to do and who can do it.
- [x] Zod 4.6.6 upgrade (GHSA-mrhx-c7xc-m3w5 fixed); IDs validated with the same lenient check as before; CI audit no longer ignores the advisory.
- [x] Data source connections: refused keys explained in the user's language ("not accepted", "no read permission", wrong format, outage); connect limit browser-tested (6th attempt refused, NL).
- [x] Website-check limit refusal in the browser (done in round 2).
- [x] Onboarding: customers, sales, challenges, resources, time horizon, constraints (round 2).
- [x] Growth Officer: answers labelled per statement (round 2).
- [x] Persona journeys A–E page walkthroughs (round 2; simulated, not human usability studies).
- [B] Rate-limit values and proposals 0063–0090 into the live database: owner approval.

## Phase 8.8 final completion & financial integrity — 2026-11-21

- [x] Environment verified (branch, HEAD 4586721, clean, staging marker, ledger 57/57, proposals to 0086).
- [x] A AI cost per campaign/initiative/strategy/goal at the historical credit price; per specialist, task, run, retries, second reviews; pending/unknown apart.
- [x] B Organization economics in a reporting currency: month-by-month closing rates (ECB, weekends/holidays, max 7 days old, ECB cross rate), withheld with reasons; ECB 90-day history import (proposal 0087, staging).
- [x] C Canonical formulas documented (docs/FINANCIAL_RULES.md); months reconcile with the period summary; refunds in the sale month.
- [x] F Growth Officer and reports carry campaign AI cost from the same summary.
- [x] Tests: Vitest, SQL suites 51/51, staging browser checks (owner/admin/member/viewer, EN/NL/FR, desktop/tablet/phone).
- [x] Weekly/initiative/strategy/AI-execution/learning report types (exist in `reports.ts` / `growth-reports.ts`).
- [x] Organization overview converts only the current month (today's closing rate); longer periods point to the month-by-month Economics view.
- [ ] Converted figures on Home and in the Growth Officer context: still per currency (by design so far).
- [B] Real profit, CAC, ROAS: need real cost of goods, customer references and sales (staging has QA data only).
- [B] Proposals 0063–0087 into the live database: owner approval.

## Phase 8.8 third stage — unified growth intelligence — 2026-11-21

- [x] Environment verified (branch, HEAD 5d2de9e, clean, staging marker, ledger 57/57, 0084/0085 hashes match, RLS on all 103 tables).
- [x] A Platform Owner credit pricing screen (history, future prices, currencies, reasons; credits only until a price exists). Proposal 0086 (staging) limits history to the Platform Owner.
- [x] B Economics: formulas and exact missing-input explanations; channel spending; shared summary.
- [x] C Organization economics across businesses (original currency; no conversion shown yet).
- [x] D Growth Officer reads the economics summary (budget, allocation, spend, costs, AI cost, learning outcomes).
- [x] E Home financial alerts from the same figures.
- [x] F Report economics section reconciled with Growth economics (tests).
- [x] G Measurement follow-up for recommendations (Home alert when the app is opened; no background monitoring).
- [x] H Campaign/initiative AI cost: money value per campaign and level (final completion round).
- [x] Tests (727), browser checks owner/admin/member/viewer, EN/NL/FR, phone width.

## Phase 8.8 — unified campaign economics — 2026-11-22

- [x] Environment verified (branch, HEAD 9567347, staging marker, ledger 57/57, RLS on all tables).
- [x] Proposal 0084 (staging only): shared budget-line allocations, insert-only allocation events, member requests with editor decisions, spend linked to a line and refused above the allocation; rollback 40/40, SQL suites 48/48, real two-session concurrency check.
- [x] Budget allocation screens (business budget per currency, per-line split, requests, history, goal drill-down) and spend line selection, EN/NL/FR.
- [x] Campaign specialists and AI costs panel (recorded credits only, no invented money value).
- [x] KPI measurement periods: comparable before/after with confidence, measurement quality per metric.
- [x] Second stage: proposal 0085 (staging only; rollback 40/40, SQL suites 49/49): budget-decision hardening, spend categories, insert-only business costs and versioned cost models, Platform-Owner credit price history, recommendation learnings.
- [x] Growth economics page (/app/economics): business money, campaign table, initiative/strategy/goal rollups counted once, cost model and cost ledger with corrections, AI credits priced only by a set price; EN/NL/FR, roles, phone.
- [x] Possible duplicate budget lines flagged (never merged or deleted); a lookalike line needs "separate budget" plus a note.
- [x] Campaign spend cost category selection.
- [x] Recommendation learning on Improvements: stages, lessons checked against the recorded measurement, patterns only from 3+ actual learnings over 2+ campaigns.
- [x] Credit price editor for the Platform Owner.
- [x] Growth Officer context, Home alerts and reports using the economics figures.
- [x] Organization-level economics across businesses.
- [B] Campaign profit, ROAS, CAC with real figures: need recorded cost of goods, customer references and a credit price (inputs now exist; staging has only QA data).
- [B] Proposals 0063–0085 into the live database: owner approval.

## Phase 8.2 extended sprint — 2026-11-20

- [x] Environment verified (branch, HEAD a53b2d6, staging marker, ledger 57, proposals to 0073).
- [x] Evidence freshness (type-aware; historical records never expire; source unavailable / verification required).
- [x] Fact conflicts: detection with sources/authority, atomic resolution (staging proposal 0074), Growth Officer context + alert.
- [x] Recommendations: duplicate detection, explanation completeness.
- [x] Stability stress test (context/language/user switching, rapid navigation, network interruption).
- [x] Localization sweep of every route in NL/FR; fix English leftovers.
- [x] Staging test-data inventory from live staging queries.
- [x] Final regression, report, commit.

## Phase 8.2 — product completion, evidence governance & quality — 2026-11-20

- [x] B1 Audit: 20 systems, findings + checklist in docs/PHASE_8_2_REPORT.md.
- [x] B2 Evidence governance (proposal 0073): six evidence types, lifecycle with history and versions, proposal levels (observation/formal/execution), admin inspects evidence before approval, AI text never counts as independent evidence.
- [x] B3 Evidence quality labels on opportunities, proposals, org opportunities, strategy/Growth Officer recommendations, experiments, next best actions; transparent ranking factors; duplicate explanations; standard recommendation stages.
- [x] B4 Strategy integrity: versions, approval references, task origin traceability (validate; fix gaps).
- [x] B5 Financial integrity: credits, revenue, budgets, currencies (validate with tests).
- [x] B6 Localized browser tab titles/descriptions EN/NL/FR on every route.
- [x] B7 Security: evidence tables in the access matrix; role refusals with exact codes.
- [x] B8 Integration safety: simulated lifecycle validation.
- [x] B9 Staging end-to-end walkthroughs (business, organization, roles, finance, external actions).
- [x] B10 Test-data inventory refresh, final report, commit.
- [x] Owner center and remaining deeper module texts in NL/FR.
- [B] Proposal 0073 into the live database: owner approval.

## Phase 8.1 — finalization & operational readiness — 2026-11-20

- [x] Org Growth Officer: real business names in stored drafts (display-only, original kept), refs stored for new drafts, similar names distinguishable.
- [x] Organization AI credit overview (proposal 0071): pool balance, reserved/consumed/released, month, per business/specialist/Org Growth Officer, drill-down.
- [x] Financial consolidation audit + tests (rate dates, weekends/holidays, missing rates, ECB outage, credits ≠ money, ad vs AI costs, unattributed revenue).
- [x] Integration-audit fixes: atomic budget transfer (0072), single-currency move suggestions, improvement→task origin shown, revenue label made explicit.
- [x] Require evidence on improvement proposals: decided by Phase 8.2 (three proposal levels).
- [x] Staging test-data inventory + cleanup proposal (no deletion).
- [x] Security matrix test across businesses/brands/roles.
- [x] Localization gaps (onboarding, profile, billing).
- [x] Full regression: Vitest, SQL suites, browser EN/NL/FR desktop/tablet/phone; report.

## Phase 8 — organization growth intelligence — 2026-11-20

- [x] Audit: branch, staging identity, hierarchy, Growth Officer, org reporting, specialists, budgets/credits/goals/strategies/performance.
- [x] Proposal 0070 (staging only): org strategies, cross-business opportunities, shared initiatives with per-business commitments, allocation proposals, org AI request accounting; SQL assertions.
- [x] Pure org intelligence: opportunity rules, resource allocation, specialist orchestration, monitoring, ranked next best actions.
- [x] Organization Growth Officer (metered, admin-started) drafting an organization strategy and AI opportunities.
- [x] Organization Command Center upgrade: objectives, officer summary, comparison, opportunities, initiatives, budgets, specialists, actions, risks, pending decisions, history.
- [x] Context switcher: organization / business / brand-unit; single-business stays simple.
- [x] EN/NL/FR; Vitest + SQL suites + staging browser checks (desktop/tablet/phone).
- [x] Organization-level AI credit total on the Resources tab; stored drafts show business names (8.1).

## Phase 6 — business intelligence, revenue & attribution — 2026-11-20

- [x] Proposal 0066 on staging only (88 SQL checks): brands/units, metric links, permanent revenue ledger, verified imports needing read permission, touchpoints, experiments, improvement proposals.
- [x] Business performance overview: per-currency figures with source/period/class, standard KPIs per business model, strategy/campaign/channel comparisons, six attribution models, next best actions, business knowledge map.
- [x] Revenue & attribution page, Improvements (admin approval → task), Experiments (significance-checked evidence), Home summary; EN/NL/FR.
- [x] Growth Officer context: revenue by class, attribution, experiment learnings, proposals and unverified business areas.
- [x] Staging walkthrough: owner/member/viewer/outsider roles, NL phone and FR tablet layouts.
- [B] Real revenue/attribution imports need real connector credentials and your approval; production migration needs separate approval.

## Phase 5 — autonomous growth orchestration — 2026-11-20

- [x] Scheduler: bounded, traceable execution cycles ranked by priority/deadline/goal/plan; dependency-, credit-, cap-, window-, approval- and parallel-aware; idempotent; one open cycle; history with a reason per task (staging proposal 0064, 49 SQL checks).
- [x] Governance: emergency pause, daily cap, parallel limit, retry limit, allowed specialists, execution hours, schedule; audit-logged.
- [x] Scheduled cycles become due and an admin starts them (user decision: no unattended system account).
- [x] Growth Officer next best actions, duplicates, bottlenecks (deterministic, no credits).
- [x] Costs & ROI page: credits per goal, plan, initiative, campaign, project, task, specialist; budgets per currency; revenue/ROI not attributed without a source.
- [x] Integration Hub (Phase 5B, proposal 0065, 66 SQL checks): six permission levels per connection, health/freshness, simulated providers for 11 platforms, revoke, sync history.
- [x] External actions: one lifecycle recommendation → draft → review → approval → execution → verification → result; simulated execution with timeout/denial/expiry/drift scenarios; specialist boundaries; Home and approvals overview.
- [ ] Real provider write adapters (Google Ads, Meta, LinkedIn, HubSpot writes, Salesforce, Mailchimp, WordPress): need credentials, provider app approval and the owner's permission.
- [ ] Planned-vs-actual comparison and optimisation proposals over verified results (links are stored; comparison not built).
- [ ] Continuous optimisation loop and strategy version comparison.
- [ ] Multi-business / brand units within an organisation.
- [ ] Command Center: add budget deviations, spend and opportunities to Home tiles.
- [B] Proposals 0063–0064 into the live database: owner approval.

## Master build directive Phase 4 (execution engine) — 2026-11-20

- [x] B1 Task data model: specialist assignment, task type, per-run records with stable keys, one open run per task, max 3 attempts (staging proposal 0063, 47 SQL checks).
- [x] B2 15 AI specialists with structured results through the existing metered single-request accounting; verified with 4 real staging runs.
- [~] B3 Runtime: queue, start, pause/resume/cancel before start, lease expiry + settlement from recorded AI state, uncertain never retried. No background scheduler: runs start from the user's action or the mode-4 batch (needs a deployed URL + cron, blocked on staging URL).
- [x] B4 Modes 1–4 per workspace, task-level approval requirement (stricter wins), admin approve/reject with reason; external actions never run by AI.
- [~] B5 Credits: per-run estimate, per-run and monthly caps, reserved/used, cost per task and per specialist. Open: cost per initiative/campaign/strategy views.
- [x] B6 Tasks: AI work tab, filters (AI, awaiting approval, running, failed, blocked, completed), list badges, run history.
- [x] B7 Home: 10 execution tiles from records.
- [x] B8 Signals: overdue plan tasks, initiatives behind their week, repeated AI failures, runs awaiting approval, uncertain runs.
- [ ] B9 Connector execution interfaces with mocks (no real activation).
- [ ] Approval "edit parameters" for a run; strategy-level mode setting.
- [B] Proposal 0063 into the live database: owner approval.

## Master continuation directive (Phase 3: opportunities → execution) — 2026-11-20

- [x] P1 NL/FR: tasks, projects, campaigns, pipeline, SEO, competitors, Content Studio (incl. AI draft/review/repurpose/calendar), data sources, app frame, home/pricing/sign-in with language choice.
- [x] P2 Command Center number tiles: 15 tiles from real records with kind/source/period/definition; revenue only from an imported source; verified against staging data.
- [x] P3 Opportunity → strategy → approved plan → initiatives/campaigns/tasks, with visible chain and duplicate prevention.
- [ ] P4 Task orchestration: specialist assignment, execution states, history, cost, retry/cancel/pause.
- [ ] P5 Autonomy levels (1–4) with external actions always needing explicit authorization.
- [ ] P6 Proactive Growth Officer signals (stalled tasks, budget deviation, behind target) in Command Center + notifications.
- [ ] P7 Multiple strategies side by side with conflict/duplicate-spend checks.
- [ ] P8 Credit visibility: available/reserved/consumed/failed, traceable to strategy/initiative/specialist.
- [ ] P9 End-to-end test of the full chain on staging, all languages, desktop/mobile, light/dark.

## Master build directive (revenue opportunities) — 2026-11-20

- [x] Revenue Opportunity Engine: user-started AI discovery across 9 growth areas, scores/budget/evidence/KPIs/risks, shortlist/dismiss/convert-to-goal, Home card, Growth Officer context; staging proposal 0060 (22 SQL checks).
- [x] Uncertain AI outcomes: in-app close step (requester or org admin) counting reserved credits as used — no refund, no replay; staging proposal 0061 (14 SQL checks). Verified on staging.
- [ ] Root cause of the one cancelled 61 s AI call on staging is unknown (later 87 s call succeeded); output cap lowered to keep calls short.
- [B] Proposals 0060/0061 into the live database: owner approval.

## Master development directive — 2026-11-20

- [x] A: branch/commits/staging verified; runtime environment guard (staging refuses mixed/production config, noindex, staging label); Cloudflare plan with minimal token rights.
- [x] B: security review — OAuth redirect allowlist, PKCE, constant-time state check; regression tests; open risks in docs/SECURITY.md.
- [x] C/D: rule-based signals shared by Growth Officer context and Command Center next best actions; verified on staging in NL/FR/EN.
- [x] I: central NL/EN/FR language for navigation, header/menu, statuses, Command Center frame and signals.
- [x] J: unit 290/290, staging SQL 23/23, browser phone/tablet/desktop light/dark, docs.
- [x] NL/FR for Growth Officer, Goals & budget, Performance, Growth intelligence, all of Start and Organization settings; Start/activity/notifications never show raw AI JSON.
- [ ] Next: DB-backed rate limit for token connects (proposal); Command Center health/budget/plan tiles from signals.
- [B] Backup branch on GitHub: cannot be created from here (no push); platform snapshots exist.
- [B] Staging URL: Cloudflare token. Live migrations/proposals: owner approval. Real integrations: owner credentials + permission.

## Afronding staging en verdere ontwikkeling — 2026-11-19

- [x] Staging reference confirmed by owner; branch and commits 045b82a/9facd9f verified on GitHub.
- [x] Platform Owner: direct staging insert investigated, retired with audit, re-initialized via the one-time procedure (proposal 0058, append-only audit).
- [x] Proposals 0057–0059 applied to staging only with a recorded ledger; SQL suites 23/23. (0059 split applied live without vault; key storage off)
- [x] Read-only connections: Stripe/HubSpot token check, Google OAuth flow, encrypted credentials, health states, import runs + history, Track-as-metric; error path tested on staging.
- [x] Performance: imported values show their source and cannot be corrected by hand.
- [x] Growth Officer: coordinator rules, outcomes of completed initiatives, imported-source labels.
- [x] Command Center: approved plan/initiative summary; connection problems counted.
- [x] Full re-test on latest code: journey, roles, desktop light + phone dark; staging QA data cleaned up.
- [B] Reachable staging URL: Cloudflare API token for a protected staging Worker.
- [B] Live migrations and proposals 0057–0059: owner approval. (0059 split applied live without vault; key storage off)
- [B] Real integration reads: owner's read-only credentials and Google OAuth client, plus permission.

## Continue master build (phase B/C) — 2026-11-19

- [x] Separate sandbox-local staging app with allowlisted environment; staging test accounts, Platform Owner and growth seed.
- [x] Performance: filters, status overview, charts, initiative links, detail page with monthly table and correction history; staging E2E incl. roles and phone.
- [x] Growth Officer reads metrics with source labels, trends and forecast deviations; verified on staging in Dutch.
- [x] Home: performance overview, linked metrics under primary goal, behind-plan attention, budget per currency.
- [x] Read-only integration groundwork: mappers for GA4, Search Console, Stripe, HubSpot (tested); integrations page shows real status and what each would import; proposal 0057 verified on staging (rolled back).
- [B] Staging reference mismatch: owner must confirm `tvfbvzytjpizqwixkecx` is the intended staging project.
- [B] Public staging hosting: not available from the sandbox.
- [B] Proposal 0057 and pending migrations on live: owner approval.
- [B] Real integration reads: owner's accounts and read-only credentials.

## Master build & execution — 2026-11-18

- [x] Phase A: staging initialized (56 migrations, buckets, separate AI accounting secret), 19/19 SQL suites incl. growth plan end-to-end, storage and privilege checks.
- [x] Privilege hardening migrations 0054/0055 (tested on staging only).
- [B] Staging app + staging test sign-ins/Platform Owner: needs separate hosting and the staging project URL + publishable key.
- [B] Applying 10 pending migrations to the live database: needs owner approval.
- [x] Performance measurement layer (0056): metric definitions, insert-only planned/forecast/entered values, corrections, idempotency; Performance page; Growth Officer context reads it with evidence labels. Tested on staging (39 SQL checks) + unit tests.
- [B] Performance page live use: waits on applying 0056 to the live database (owner approval); shows "not switched on" until then.
- [ ] Next: Command Center tiles from measurements, Growth Officer orchestration/action proposals, EN/NL/FR interface, read-only integrations (GA4, Search Console, Stripe) — each needs its own work package.

## Goal directive: stability + unified business context — 2026-11-17

- [x] M0: five failing tests fixed (coordination conversation selection, context query mock); 8 type errors and an undefined prompt variable in specialist analyses fixed.
- [x] M0: migration journal checked read-only (54 entries, contiguous, ordered; 8 committed but unapplied); forward-only policy in docs/MIGRATION_POLICY.md.
- [x] M1: one evidence-labelled, workspace-scoped business context (facts, goals, plans, pipeline per currency, budget, sourced competitors, SEO, Content Studio, campaigns, integrations) capped at 12,000 characters, used by every AI surface.
- [x] Verified: 221 tests, production build, no substantive lint errors; signed-in Growth Officer cross-area answers in English, Dutch and French; answer tables on desktop and phone.
- [x] Type check clean: growth plan screens type against the pending-schema extension until the 8 database changes are applied.
- [ ] Formatting: ~5,700 pre-existing Prettier formatting warnings across the code base; cosmetic, not reformatted to keep the history readable.
- [B] Growth Plans/initiatives in the AI context and screens: waits on owner approval to apply the 8 pending database changes.
- [B] Measured performance (traffic, ads, revenue): waits on real integrations being connected.

## Growth planning & content expansion — 2026-11-16

- [x] Link projects/campaigns to goals; linked work shown and editable on each goal (0040).
- [x] AI growth strategy per goal (metered, saved insert-only, convert chosen actions into a goal-linked project with tasks).
- [x] Rule-based budget reallocation suggestions within hard caps.
- [x] Content repurposing into other channels as new draft pieces; editorial calendar tab.
- [x] Tests: 156 Vitest, growth SQL 13/13, signed-in strategy/project/calendar/repurpose flow.
- [x] Sales pipeline: workspace contacts and deals by stage, goal links, entered-value summary (0041).
- [x] Guided setup ends with an optional first measurable goal (primary) and opens Goals.
- [x] SEO website check: robots, sitemap, up to 15 pages, on-page findings saved as permanent history, findings become tasks (0042).
- [ ] Next: competitor workspace; SEO keyword data waits on Search Console connection. (done: website snapshots, change tracking, review, tasks, briefs, goals, strategy input)
- [B] Social/ads/email operations and measured performance need real integrations the user must connect.

## Accelerated product delivery — 2026-11-16

- [x] P1 Content Studio: library, autosaved drafts, immutable numbered versions, compare, restore-as-new-version, campaign/date/writing-profile links (0037, 0038).
- [x] Writing Profiles with explicit authorization attestation for examples.
- [x] Exact-version approval by workspace admins only; one permanent decision per version; 14 SQL checks (tests/sql/content_studio.sql), 139 Vitest, signed-in browser flow.
- [x] AI drafting in Content Studio
- [ ] Next: content quality review, repurposing, editorial calendar, SEO workspace, competitors, CRM (Acceleration directive Parts 4–8) (done: website snapshots, change tracking, review, tasks, briefs, goals, strategy input)
- [B] External publication stays disabled until explicitly authorized.

## Resume autonomous master — 2026-11-16

- [x] Fresh baseline inspection and regression run: 133 tests passed; existing architecture preserved.
- [x] Release 0: close the cross-request active-dispatch race at the shared claim boundary, including document/website/team calls (0036).
- [x] Preserve bounded provider diagnostic identifiers when outcome recording fails; explicit pre-dispatch denials are distinct from unknown outcomes; never replay inference.
- [x] Persistent SQL checks: active dispatch 11, tenant isolation 39, coordination 18; 136 Vitest tests; signed-in two-session request, 1 usage event/credit, saved answer reload, phone/tablet verified.
- [B] Full Release 0 transport identity, server pagination/performance and security gates remain; later releases wait on those gates.

## Master blueprint — controlled releases, 2026-11-16

- [x] Full architecture/dependency map and capability status register: docs/MASTER_RELEASE_MAP.md; existing modules and URLs preserved.
- [x] Release 0 slice: Store server-attested delivery/outcome for an already claimed dispatch after revocation; keep all reads, settlement, recovery and new dispatch role-checked.
- [x] Persistent revocation/identity/immutability tests (16), receipt security (12), tenant isolation (39), full regression suite (133); real signed-in request/reload and desktop/phone/tablet verified.
- [B] Remaining Release 0: full cross-user simultaneous/revocation and expired-auth transport matrix, large-workspace server pagination and full security matrix before claiming completion.
- [B] Releases 1–9 depend on prior release gates and the architecture map; no empty modules or unconfigured integrations.
- [x] Release 0 progress report and exact next steps: docs/RELEASE_0_PROGRESS.md; prohibited external actions stay disabled.

## Work package 2 — 2026-11-16

- [x] P0 slice: Shared Growth Officer/specialist request keys, atomic result/proposal persistence and explicit receipt recovery; persistent duplicate/fault/revocation/expiry tests.
- [x] Signed-in real request/reload, two concurrent completed-request repeats and synthetic interrupted-answer recovery; 133 unit tests, 19 recovery SQL checks, 8 revocation SQL checks and 39 tenant isolation checks pass.
- [~] Revoked-delivery preservation addressed in migration 0035, tested in the Master Blueprint Release 0 slice. Full active-dispatch concurrency matrix and provider-log investigation remain incomplete; no unattended worker is deployed.
- [B] P1: Business knowledge selection, authorized writing profiles and versioned Content Studio wait on the remaining P0 safety gate; not started here.
- [B] P2: Campaign/editorial recurrence and exact-version content approvals wait on the complete P1 slice; external publication remains disabled.
- [x] Delivery report with actual tests, limitations and next priorities: docs/WORK_PACKAGE_2.md.

## Master product expansion — 2026-11-16

- [x] P0 work package: Once-only dispatch claims, immutable private delivery receipts, atomic settlement/checkpoint reconciliation, 15-minute leases and explicit interrupted-team recovery. Real team analysis/reload and injected delivery/unknown-outcome recovery exercised.
- [~] P0 remaining: Full concurrent/revocation matrix, autonomous worker, remote-log investigation and single-call request-level deduplication/recovery UI. Do not describe reliability as complete.
- [B] P1/P2 content profiles/editor/versioning/recurrence/approval wait on the remaining P0 reliability gate; not implemented in this work package.
- [B] P3–P7 SEO, growth intelligence, CRM, automation/BI and agency expansion wait on preceding complete vertical slices; no new module shipped here.
- [x] Factual implementation/test/dependency report: docs/MASTER_EXPANSION.md. Continue at remaining P0 reliability gate, then content profiles.
- [B] Deployment, owner initialization, live payments, social publication, outbound actions and unconfigured SSO remain explicitly prohibited.

## Next development phase — 2026-11-16

- [x] Audit existing product and classify gaps; 128 automated tests and signed-in navigation/search/team-result checks. Report: docs/NEXT_DEVELOPMENT_PHASE.md.
- [x] Deliver bounded specialist coordination, private checkpoints, server-attested accounting and saved synthesis; direct accounting forgery blocked.
- [x] Verify signed-in normal coordination, reload, download, SQL duplicate/refund guards and mobile/tablet layout.
- [~] Crash/settlement reconciliation, complete final SQL matrix and multi-session fault/concurrency tests remain unfinished; coordination is not production-reliability complete.
- [B] Owner initialization, publishing, live payments, outbound marketing and unconfigured SSO remain prohibited without explicit permission.

## Overnight expansion — 2026-11-15

- [x] P0: Baseline 96 tests, 39 tenant RLS checks and 30 execution SQL checks passed; working execution preserved.
- [~] P1: Silent execution limits removed with scoped ID keysets, five indexes and 50-row list display; 3,507-row synthetic traversal tested. Server-filtered bounded queries and snapshot consistency remain next-stage performance work.
- [x] P1: Explicit selection of at most 12 authorized operational records for AI; refetched as caller, quoted as untrusted, denied/revoked reads fail closed.
- [x] P1: Central derived in-app notifications and device-local read state; supported asynchronous architecture documented, not activated.
- [x] P2: Four independent single-call specialist analyses, validated structured results, metering, private saved conversations, download and existing review-to-work action.
- [x] Signed-in Content, Strategy, Research, SEO and Growth Officer selected-context replies; notification read/reload; phone layouts; 119 automated tests. Report: docs/OVERNIGHT_EXPANSION.md.
- [B] Unattended scheduling depends on a verified reachable deployed callback; no publishing is authorized.
- [B] External integrations, outbound delivery, payments, owner setup and SSO activation remain deferred.
- [~] Future expansion outside this bounded delivery: dedicated versioned content library, measured SEO audits, CRM, automation, BI, integrations, agency and retrieval; not started here.

## Phase 1 — Business execution layer

- [x] Secure workspace-scoped projects, tasks, campaigns, assignments, dependencies, comments, files and immutable activity.
- [x] Shared work views and details: list, Kanban, calendar, timeline, filters and personal deadlines.
- [x] Editable, atomic and idempotent Growth Officer conversions with source relationships.
- [x] Real Home priorities, attention, active work, upcoming deadlines and notifications.
- [x] Vitest, rollback-only SQL/RLS checks, signed-in desktop/mobile journeys and factual delivery report.
- [~] Large-workspace pagination and full concurrent/multi-account browser matrix remain unverified; unattended agents, scheduling and external execution are not part of this internal release. Report: docs/PHASE_1_EXECUTION.md.

## Ultimate homescreen — delivered available-data experience 2026-11-15

- [x] Unified scoped activity stream/history, active AI work, attention, results and honest unavailable scheduling/performance states.
- [x] Global context/actions/attention access and user-scoped section order, visibility and density preferences.
- [x] Signed-in detail navigation, real AI question/result readback, org switching, preference reload and desktop/tablet/phone; 83 tests passed. Report: docs/HOMESCREEN.md.
- [~] Projects/tasks/campaign planning and calendars delivered in Phase 1; connected analytics and full concurrent/multi-account browser matrix remain unavailable or unverified.

## Complete product remake — delivered frontend, 2026-11-15

- [x] Replace tool-first navigation with six primary destinations, contextual tabs and shared search.
- [x] Rebuild Home around verified intelligence, priorities, scoped Growth Officer question and display preferences.
- [x] Redesign existing conversations/export, growth directories, knowledge, sources, activity, settings and onboarding presentation.
- [x] Verify real signed-in AI/result readback/export, organization draft reset, private document lifecycle and 13 phone pages; automated regressions passed.
- [x] Record actual changes, evidence and unfinished definition-of-done journeys in docs/PRODUCT_REMAKE.md.
- [~] Complete same-organization multi-workspace and multi-account/signup/approval/extraction browser matrix; structured editable results and specialist coordination are not implemented.
- [B] Owner setup, payments, publishing, external campaigns and unapproved SSO activation remain deferred.

## Foundation completion, workspace authorization and enterprise authentication — active 2026-11-15

- [~] Re-audit workspace authorization and complete the remaining customer journey, including invitations, roles and account lifecycle.
- [x] Add atomic AI credit reservation, settlement/refund and regression tests; rate/concurrency limits and hard cost pre-budgeting remain open.
- [~] Microsoft sign-in enabled and OIDC path added; external-account sign-in, organization-specific mapping and SAML/SCIM remain unverified or unconfigured.
- [~] Fold the final quality directive's customer, SAML, workflow, agent and integration requirements into the current foundation work.
- [x] Re-run 59 automated and 119 database checks plus signed-in browser verification; update handover with exact evidence and remaining limits.
- [B] Personal Platform Owner initialization, live payments, production publishing and real external marketing actions remain explicitly deferred.
- [B] Controlled SAML configuration was declined; no SAML provider was configured or activated, and no SAML success is claimed.

## Ultimate product completion — active 2026-11-15

- [x] Refine shell, collapsible navigation, global page search and evidence-based overview.
- [x] Explicit workspace access assignments, database/storage authorization and adversarial tests.
- [~] Atomic workspace creation and owner-managed access UI implemented; scoped approvals/activity improved. Multi-user assignment UI, invitations and full lifecycle verification remain.
- [x] Signed-in desktop/tablet/phone navigation, saved knowledge → real AI → history readback, regression suites and handover.
- [ ] Complete remaining customer, commercial, enterprise, connector and agent phases after core verification.
- [B] Personal owner initialization, payments, outbound communications and publishing are explicitly deferred.

Plan: .lovable/plan.md · Report: docs/HANDOVER.md · Status: [x] done+verified · [~] partial · [ ] open · [B] blocked

1. [x] Cloud, design tokens, public site + Pricing
2. [x] Auth (email + Google, verification, reset) + profiles
3. [x] Orgs/workspaces/members/invites + RLS helpers + audit
4. [x] RLS isolation suite (tests/sql/rls_isolation.sql) — 39/39 (2026-11-14)
5. [x] Plans/entitlements/credit ledger/metering — [x] idempotent lazy monthly grants; scheduled job not installed
6. [x] Onboarding wizard + business profile
7. [~] Documents + facts (DOCX/XLSX verified; PDF/TXT/MD/CSV existing, not retested this session)
8. [x] AI provider + Growth Officer (verified end-to-end)
9. [x] Approvals and enforced organization policies done; automatic external execution remains unavailable
10. [~] Registries + directories done; module toggles UI, connector OAuth open
11. [x] Executive overview
12. [~] Owner center (overview, plan change, credits); pricing editor UI open
13. [~] Billing profile/VAT fields done; PaymentProvider + Stripe stub open
14. [x] Docs + handover report

## Secure platform owner initialization

- [ ] Confirm the requesting user's authenticated account through preview sign-in before changing privileges.
- [ ] Add administration-only, one-time initialization with an immutable audit entry; enforce owner-only server access.
- [ ] Run initialization/permission tests and verify the confirmed user's owner-center access.

## Autonomous customer release

- [x] Shared design/navigation/themes/mobile verified; public homepage redesign remains in later polish.
- [x] Website-first discovery, editable sourced suggestions and atomic confirmation verified; draft persistence remains.
- [x] DOCX/XLSX processing and upload FileList fix verified.
- [x] Verified-only context, recommendation history and conversation boundaries implemented; real chat exercised.
- [~] Lazy monthly credits, reservation/settlement/refund and seat/workspace quotas verified; rate limits, hard cost pre-budgeting and add-ons remain.
- [x] PWA manifest/icons and private offline fallback verified; native install prompt not exercised.
- [x] Vitest 41/41, isolation 39/39, monthly 6/6; authenticated desktop/phone and docs completed.
- [B] Personal Platform Owner initialization explicitly deferred by the user.

## Blocked on you

- [B] Platform owner initialization (explicitly deferred) · [B] Real prices (D3) · [B] Stripe account (payments)

## Next customer tasks

Rate/concurrency limits and hard cost pre-budgeting; discovery draft persistence; full document-format/accessibility matrix; module toggles; connector OAuth; public homepage polish. Credit reservation/refund and approval policies are now implemented and verified.

## Later

MFA, SSO/SCIM, account deletion, agency client orgs, growth modules (SEO, social, ads, CRM, email, revenue)

## Critical context isolation and customer completion

- [x] Harden scoped AI readers, verified-only evidence, message/run/document/profile identity and local workspace remounts.
- [x] Adversarial tests: Vitest 50/50; SQL isolation 39/39, context 13/13, monthly 6/6.
- [~] Real website → confirmation → reload → real chat; TXT/CSV/PDF extraction and byte-identical downloads; existing DOCX/XLSX download/readback, Word re-extraction. Fresh Excel extraction and post-save inline edit still need verification.
- [x] Eight customer phone pages checked without horizontal overflow; document download, confirmation and loading/error/retry repaired.
- [x] Handover records root causes, exact changes/evidence, test fixture effects and limitations.
- [x] Explicit workspace membership/ACL model, restrictive content/storage authorization and owner-managed assignments implemented (2026-11-15).
- [~] Storage-policy read/upload authorization suite passed; successful Storage API deletion lifecycle, canonical fact conflict resolution, persistent discovery drafts and full document hostile-input checks remain.
- [~] Atomic credits/refunds, seat quotas and approval policies verified; server rate limits, account lifecycle and connector completion remain.
- [B] Owner initialization, live payments and deployment remain explicitly deferred.

- [x] Content quality review with source-checked claims and individually applied suggestions
- [ ] Multi-channel repurposing (derivative content linked to source)
- [ ] Editorial calendar and recurring plans
- [ ] Campaign content intelligence, relationship view, measurement foundation

## Growth OS directive (Nov 16)

- [x] Business goals + monthly marketing budget (manual spend, caps, alerts)
- [ ] Goal links on projects/campaigns
- [ ] Guided onboarding: products, audiences, existing marketing, resources
- [ ] AI growth strategy from a goal (explained costs, assumptions, risks)
- [ ] Budget reallocation proposals; social/SEO/ads/email operations (need integrations)

## Phase 7 — multi-business organization (Nov 20)

- [x] Editor role, reporting currency, brand links, specialist allocation (proposals 0067/0068, staging)
- [x] Organization overview: consolidated per-currency figures, comparison, coordination findings, next actions, specialist network
- [x] Official daily ECB exchange rates fetched automatically (user choice, replaces admin-typed rates)
- [x] Staging browser checks EN/NL/FR, desktop/phone
- [ ] Organization-level AI Growth Officer strategy (metered AI over several businesses)
- [B] Proposals 0067–0069 on the live database: needs separate approval

## Phase 8.3 sprint (2026-11-20)

- [x] Evidence freshness by source kind; outdated evidence downgraded and shown.
- [x] Fact conflicts: status, insert-only history, affected proposals, review/reopen/resolve (staging proposal 0075).
- [x] Remembered recommendation decisions (postpone/dismiss/restore), blockers and rank explanation.
- [x] Growth Officer: fifteen growth levers, structured recommendations, conflict rule; levers panel EN/NL/FR.
- [ ] Production rollout of proposals 0063–0075 — needs the owner's separate approval.
- [x] Facts are read completely in pages (ceiling 5,000, reported when reached).

## Phase 8.4 sprint (2026-11-20)

- [x] Complete paged fact reads on profile and business overview (old 200 cap removed).
- [x] Recorded business checks with change tracking, frequency and due state (staging proposal 0076); no AI credits.
- [x] Signals and checks see overdue tasks outside growth initiatives.
- [x] Campaign progress states and warnings on list and detail (EN/NL/FR).
- [ ] Automatic background checks: needs an unattended runner, which the autonomy rules exclude (admin-started only).
- [x] Per-campaign spend tracking with budget warnings (staging proposal 0077).
- [x] Task re-planning: reasons, options, dependency chain, editor decisions, history (staging proposals 0077–0078).
- [x] Business reports: weekly, monthly, financial, campaign, AI execution, experiments (with previous period and missing data).
- [x] Home signals and Growth Officer context include campaign budget overruns and waiting re-planning proposals.
- [x] Experiment management 2.0: full lifecycle, sample size, stop/guardrail, cumulative results, data-checked outcomes, follow-ups, Growth Officer drafts (staging 0079–0080).
- [x] Specialist quality control and second review (staging proposal 0081).
- [x] Report types: daily summary and specialist performance (runs, credits, second-review scores, decisions).
- [ ] Report types: initiative and organization growth — not started.
- [ ] Financial KPIs needing cost of goods and customer data (gross margin, CAC, CLV, ROAS) — need cost/customer records that do not exist yet.
- [x] AI-written re-planning analysis on top of the planning rules (staging proposal 0082).
- [ ] Production rollout of proposals 0063–0078 — needs the owner's separate approval.

## Phase 8.5 (overnight mission)

- [x] Experiment management 2.0 (0079–0080)
- [x] Specialist quality control with independent second review (0081): free checks, 10-dimension review by a different specialist, explainable score, editor decision
- [x] AI-written re-planning analysis on top of the planning rules (0082)
- [x] Daily summary and specialist performance reports
- [ ] Initiative and organization growth reports
- [ ] Campaign diagnostics 2.0 and financial KPIs where source data exists
- [ ] Command Center and end-to-end journeys across roles, languages and screens

## Phase 8.6 (unified growth department, 2026-11-21)

- [x] A Re-planning 2.0: Growth Officer analysis (cause, consequences, affected tasks, option assessment, recommendation, further ideas, risks, cost, approval, verification), stale detection, editor still decides (0082)
- [x] E/J Second-review credits in the specialist report; all reviews/decisions read page by page (no 500 cap); reviews bound to their own paid request (0082)
- [x] B Campaign Intelligence 2.0: figures with source (spend ledger, linked metrics, linear attribution), CPL/CPA/conversion/ROAS/ROI only when computable, 14 rule-based problems, advice → internal task (no credits)
- [ ] B AI-written campaign advice (metered) on top of the rule diagnosis
- [x] C Growth Situation Analysis: ten sections (health, potential, problems, financial, marketing, sales, customers, execution, resources, risks) with status, source, reliability, missing data and top-3 priorities on Intelligence (no credits)
- [ ] C Situation: include open fact conflicts (needs conflict events read), AI-written narrative on top of the rules
- [ ] C Growth Situation Analysis (sources, dates, reliability per section)
- [ ] D Strategy Engine 2.0: versions/statuses, strategy vs. reality
- [ ] F Experiment portfolio and learning from finished experiments
- [ ] G Financial KPIs where source data exists (purchase costs/customer data missing → shown as not computable)
- [ ] H Initiative health overview; J initiative, organization, campaign diagnostic, Growth Officer activity, specialist quality reports
- [ ] K Monitoring 2.0 (compare checks, resolved/recurring findings, unchecked areas)
- [ ] L Command Center 2.0; M evidence links on recommendations; N execution-state distinctions
- [ ] O Scalability review (task_runs read capped at 3000 in BI data); Q end-to-end scenarios 1–9; R regression/security sweep

## Phase 8.6 completion / 8.7 (master directive)

- [x] P1 One classification of campaign money (actual vs simulated, reservations, releases, missing ≠ zero) used by campaign page, diagnosis, situation, reports, signals and Growth Officer context; cross-component regression test
- [x] P1 Situation: conflicts, freshness, conflicting/outdated statuses, reasons, confidence, next step
- [x] P1 AI-written situation explanation (metered, cites findings, fact downgrade, stale marker)
- [x] P1 Priorities with impact/urgency/confidence/effort/time/owner/measure/dependency/next action (goal link not yet in records)
- [x] P2 AI campaign advisory (metered, cites diagnosis findings, approval stated, nothing changed)
- [x] P2 Campaign ↔ strategy/initiative links, lifecycle and structure (staging proposal 0083)

## Four-hour deep development (campaign OS, budgets, goals)

- [x] A Walkthrough of all 31 app pages: admin NL phone + viewer FR desktop, no errors/overflow
- [x] B Campaign links to goal/strategy/initiative (must match goal), KPI and hypothesis; 14-status lifecycle with role checks, reasons and insert-only history; completion needs result + outcome; filters and phase board
- [x] C Hard daily/weekly/monthly/lifetime limits, reserve, emergency stop, audited refusals, forecast from actual spend only, limit signals and AI context
- [x] D Goals measurable only with metric + measured baseline + target; gap, days left, pace; editors fill missing values
- [ ] C Channel allocation across campaigns; a shared business budget split over campaigns (no duplicate allocation check yet)
- [ ] D Measurement periods per KPI and business-specific KPI catalogue
- [ ] E Specialist assignment per campaign; campaign-level credit totals
- [ ] F Outcome measurement and learning cycle per accepted recommendation
- [ ] Production rollout of proposals 0063–0083 (needs separate approval)
- [ ] P3–P9 budgets/goals, strategy versions, initiative/org reporting, financial data (COGS, customers), commercial foundations, security/scale regression

- [x] Refunds count in the period of their sale everywhere (user decision 21 Nov): reports and situation analysis use the same rule as economics/Home.

## Security hardening (proposal 0088, staging)

- [x] Server-side document plan limits; SEO checks limited to registered sites
- [x] Platform Owner needs authenticator code (aal2); TOTP setup, challenge, removal, sign out other devices
- [x] Hash-chained audit log + owner verification; trigger-based admin audit; refused-access signals
- [x] Organization and platform emergency stops (independent tiers)
- [x] Minimal grants; dependency updates (seroval, js-yaml, source-map-js)
- [x] Security docs in docs/security/
- [x] Rate limits — built on staging (0090) after owner changed the decision
- [x] Nested build-tool zod advisory — tooling now on zod 4.6.6
- [ ] Re-run deep scan after these changes are saved; live rollout of 0063–0088 needs approval

## Phase 9 — growth lifecycle, reports, canonical financials (staging)

- [x] Initiative, strategy and recommendation-learning reports on the canonical economics rollup (counted once, classes and currencies apart)
- [x] Strategy version comparison (previous vs current/draft), read-only for viewers
- [x] Reports count approved task re-plans per period (was always 0)
- [x] Home: figures converted to the reporting currency at monthly ECB closing rates when several currencies occur
- [x] Growth Officer context: same converted totals, labelled as a reporting view
- [ ] Organization report type in the report selector (organization page has the figures; report type not yet added)
- [x] KPI catalogue: formula, better direction and counting rule per KPI (EN/NL/FR), tested against the calculation; Growth Officer reads the same indicators
- [x] KPI starting points and targets (staging proposal 0089): from a recorded result or entered with source, insert-only history, editors only; progress/change/missing months on the KPI page and in the Growth Officer
- [ ] Reports and BI still compute revenue/spend separately; consolidate on econ/read + econ/summary
- [ ] Campaign status sets differ between database and app code; align in a reviewed proposal
- [ ] Task completion date: reports use the last update time; needs a recorded completion time (schema proposal)
- [ ] Live rollout of staging proposals 0063–0088 needs separate approval

## Additional master mission (staging only)

- [x] Request body limit (1 MB) on server calls; static security boundary tests
- [x] CI: full-history secret scan and production dependency audit
- [x] Dependency fixes within allowed versions (19 advisories); Zod 3 advisory mitigated by the body limit, documented
- [x] KPI definitions shown per KPI and shared with the Growth Officer
- [x] Blocked work: Growth Officer sees tasks waiting on unfinished tasks; business check counts them (was always 0)
- [x] Zod 4 upgrade (major) — done 2026-11-22 (4.6.6)

## Master development mission (staging only)

- [x] KPI starting points, targets, progress, trend and missing months (0089), EN/NL/FR, browser-verified
- [x] Real staging Growth Officer conversation using blocked work and KPI progress (6 credits)
- [x] Blocked-task detail: cause, downstream tasks, campaign risk and suggested steps in the task panel (EN/NL/FR, browser-verified)
- [x] Command Center warnings: what happened, why it matters, what to do, if nothing is done (all 37 warning types, EN/NL/FR) + new blocked-work warning
- [x] Rate limiting on staging (0090): AI, uploads, website checks, connections, failed-attempt pause; EN/NL/FR messages; browser-verified AI + upload
- [x] Zod 4 — upgraded 2026-11-22

## AI Growth Engine 2.0 execution (26 Nov 2026)

- [x] Verified branch, staging identity and 1,001-test baseline (all green).
- [x] Stream B: approved campaign proposal becomes internal campaign tasks, once per approved version.
- [ ] Signed-in staging browser check of stream B (blocked: no staging QA credentials in this sandbox).
- [ ] Streams C-F remain open for following rounds.

- [ ] Test-mode subscriptions: built and staged (0095). Waiting on approval to add 0095 to the live Cloud database so preview checkouts are recorded; then a full card test in the preview.

- Environments (2026-12-01): development sandbox and the preview both use the Lovable Cloud database (treated as production; the published app would too). Staging is the separate isolated project, used only via scripts/staging. Missing on the Cloud database: proposals 0093 (lead storage), 0094 (active-plan gate) and 0095 (subscription storage). Payments are now verified without touching it: `scripts/staging/payment-e2e.ts` runs a real Stripe test subscription, upgrade and cancellation through the app's signature check and sync logic on staging, 8/8 PASS (rolled back). Still open: Stripe delivering to a preview URL needs 0095 on the Cloud database (owner approval).

## Delivery checklist — round 2026-12-01 (afternoon)

- [x] GitHub sync verified: b06537d, e195348, 589935f on branch; CI Secret scan failed on the publishable payments test token in `.env.development` (public by design) → allowlisted that file only; full-history gitleaks clean locally.
- [x] Environment separation investigated → `docs/ops/ENVIRONMENTS.md` (recommendation: separate production project before real customers).
- [x] Lead → customer → sale: staging SQL suite now covers public enquiry → CRM contact → qualification → follow-up task → deal won, plus viewer/outsider isolation (24/24; 60/60 suites).
- [x] Competitor checks now count against the website-check limit (guard test added). The three website/competitor warnings stay open: reading editor/member-chosen public sites is the intended feature; remaining risk is DNS rebinding without outbound network isolation.
- [x] 1 Dec 15:45: DNS guard on every website hop (`dns-guard.ts`, DNS-over-HTTPS, refuses private/loopback/link-local/IPv6-ULA/mapped addresses, re-checked after redirects); 9 tests; live check: `localtest.me` (→127.0.0.1) refused, example.com allowed. Residual: a record flipping between lookup and fetch (needs egress isolation); warnings stay open until a rescan confirms. GitHub CI on 030a8dc: all 5 checks green; secret-scan exception is limited to `.env`/`.env.development` paths.
- [ ] Signed-in industry journeys (restaurant, fitness, B2B SaaS), full marketing chain, reporting, full security re-audit, production-project plan: open.
- [ ] Signed-in browser walk-through of lead → deal on staging app.
- [ ] Industry journeys (restaurant, fitness, B2B SaaS) signed in on staging.
- [ ] Campaigns/content/tasks/budget/reporting completion; real integrations (Mailchimp, WordPress, Meta/Google Ads write) need accounts.
- [ ] Full deep security audit re-run; desktop/mobile UX pass.
- [ ] Owner approval: 0093/0094/0095 on Lovable Cloud database; real prices; legal texts.

## Live database catch-up (approved 1 Dec 2026)

- Applied live: 0057, 0058. STOPPED at 0059: the platform migration tool refuses SQL that touches the secrets vault ("Agent access to secrets is not allowed"). Later proposals depend on 0059, so the chain is paused. (0059 split applied live without vault; key storage off)

- Referentiearchitectuur goedgekeurd: `docs/product-architecture/UPNOVA_ARCHITECTURE.md`; bouw per fase A–H.

- [ ] Volledig overzicht: functies (werkt/niet), te bouwen, integraties, commercieel, klantreis, campagnes

- [x] Order 2 Bedrijfsbrein: overzicht van 11 kennisonderdelen met herkomst (bevestigd / bronnen / AI) op /app/profile. Open: ingelogde praktijkcontrole (QA-toegang).
- [x] Naam "Clever Sprout Growth Platform" overal vervangen door Upnova (projectnaam + voorbeeldweergave van de aanmeldmails).
