# Fase 7 — geconsolideerd eindrapport

9 december 2026 — AI Growth Engine, aanbieder Mona.

## 1. Eindbeoordeling

De onderdelen die zonder ontbrekende toegang, verboden externe acties of live wijzigingen konden worden gebouwd en gecontroleerd, zijn technisch uitgewerkt. **Dit is geen volledige praktijkvrijgave, productieoplevering, juridische goedkeuring of WCAG-certificering.**

De fase omvat toegankelijkheid, privacy/juridisch, gebruikersrechten, accountbeveiliging en operationele voorbereiding. De volgende fase wordt niet automatisch gestart. Er is geen merge, publicatie, gedeelde migratie, echte betaling of echte e-mail uitgevoerd.

## 2. Gebouwde onderdelen

| Onderdeel | Wat beschikbaar is | Beperking |
| --- | --- | --- |
| Privacy, cookies en voorwaarden | Drie publieke pagina's in Nederlands, Engels en Frans; Mona als aanbieder; info@mona.be als e-maillink | Geen juridische vorm, adres of bedrijfsnummer verzonnen; juridische beoordeling niet uitgevoerd |
| Bewaartermijn | 90 dagen in privacytekst en voorstel 0102 | Geen automatische verwijdering; registratie van een termijn is geen bewijs van accountsluiting |
| Toestemming | Gelijke acceptatie-/weigerknoppen, instellingen, GPC, blijvende toegang tot instellingen, leesbaar beleid vóór keuze | Basisbezoekstatistieken blijven actief; Canada/Quebec-uitzondering hieronder |
| Gedeelde toestemmingsregels | Eén decoder, signalenkaart en vervalregels voor eerste script en interactieve banner | Geen nieuwe trackingdienst toegevoegd |
| Persoonlijke export | Eigen profiel, lidmaatschappen, gesprekken/berichten en verzoeken; expliciete velden, geverifieerde gebruiker, private/no-store | Geen volledige inzage in alle gedeelde bedrijfsrecords of externe kopieën |
| Volledigheid export | Exacte toegankelijke aantallen worden met ontvangen rijen vergeleken; ontbrekende of afgekapt gelezen secties maken bestand en scherm onvolledig | Veiligheidsgrenzen blijven; volledige aanvullende inzage vraagt beoordeling via Mona |
| Privacyverzoeken | Persoonlijk verzoek, klantaccountverzoek voor eigenaar, intrekken, statusuitleg en herladen na fout | Verzoekopslag vraagt afzonderlijke toepassing van 0102; geen accountsluiting of daadwerkelijke verwijdering |
| Veilige schermtoestand | Bevestigingen/downloadvoorbereiding remounten bij gebruiker-, organisatie- of werkruimtewisseling; querycache per gebruiker | Geen echte ingelogde wisselproef met QA-account |
| Toegankelijkheid | Springlinks, hoofdinhoud, focusringen, grotere sluitknoppen, tabnavigatie en toegankelijke juridische pagina's | Volledige ingelogde toetsing, schermlezers en echte apparaten ontbreken |
| Operatie | Rollen, incidenttriage, geïsoleerde herstelproefprocedure, privacyinventaris en voorbereidend verwerkersoverzicht | Geen actieve monitor, automatische melding, geoefend herstel of gevalideerd volledig register |

### Toestemming: expliciete grenzen

- Acceptatie blijft maximaal 365 dagen geldig; na 183 dagen kan een weigering opnieuw worden gevraagd zonder tracking vanzelf aan te zetten.
- Verlopen acceptatie wordt niet opnieuw als acceptatie hersteld. Ongeldige of toekomstige tijdstempels worden niet vertrouwd.
- GPC wint van een opgeslagen acceptatie en zet optionele switches uit.
- De banner vraagt in heel Canada een keuze. Consent Mode gebruikt het fijnere Quebec-regiogebied: een uitsluitend via Consent Mode bestuurde tag kan buiten Quebec vóór een keuze actief zijn; via `canTrack` bewaakte tools wachten in heel Canada. Dit bestaande onderscheid is expliciet behouden, niet verborgen.
- Lovable telt basisbezoeken zoals beschreven in de privacytekst. Deze ronde claimt geen volledige uitschakeling van alle meting vóór een keuze.

### Privacy: registratie is geen uitvoering

Een ingediend verzoek bewijst alleen ontvangst/opslag. De beoordeling uit 0102 registreert een bewaartermijn en auditgebeurtenis, maar sluit geen account. De uiteindelijke verwijdering van accounts, gedeelde gegevens, opslag en externe kopieën is niet gebouwd of uitgevoerd. Het door Mona gekozen 90-dagenbeleid vraagt bij latere uitvoering een aantoonbaar werkelijk beëindigingsmoment; een datum op een verzoek bewijst dat niet.

## 3. Testbewijs en bewijsniveau

### Deze afrondingsronde

| Controle | Resultaat | Bewijsniveau |
| --- | --- | --- |
| Bestaande volledige suite | 171 bestanden / 1.254 tests geslaagd, 6m38s | Intern; startte vóór toevoeging van de laatste tests |
| Laatste gerichte regressies | 6 bestanden / 42 tests geslaagd | Intern/synthetisch op de gewijzigde code |
| Volledige eindcode-suite | 173 bestanden / 1.274 tests geslaagd, 4m23s | Intern op de laatste technische code, inclusief nieuwe scherm- en toestemmingsregressies |
| Codecontrole | Laatste gecontroleerde melding: build OK | Type-/codecontrole, geen productiepublicatie |
| Publieke Chromium-stromen | 30 aanvullende controles geslaagd, geen geregistreerde paginafouten | Echte browser op lokale codepreview; EU-locatie nagebootst |
| GitHub/CI-basis | Exact 54f54af, vijf groene controles | Extern gelezen GitHub-resultaat; niet automatisch bewijs voor latere commits |

De 30 browsercontroles toetsen de cookiedialoog met Tab/Shift+Tab, het openen van leesbaar beleid zonder modaliteit, terugkeer naar de modaliteit, weigeren en herladen, verlopen acceptatie/weigering, geldige opgeslagen acceptatie en GPC met/zonder opgeslagen keuze. Zes publieke pagina's zijn op 1280, 640 en 320 px gecontroleerd op één hoofdinhoud en geen horizontale overloop. De juridische paginatitels en contactlinks zijn ook in Nederlands en Frans gecontroleerd. **Deze smalle viewportproeven zijn geen echte 200%/400% browserzoomproeven.**

De 42 gerichte controles toetsen onder meer ontbrekende verzoekhistorie, werkelijke rijaantallen onder een serverlimiet bij minder dan 500 gesprekken, begrensde lidmaatschappen, afgekapt verzoekoverzicht, fout-/herlaadgedrag en overeenstemming tussen exportbestand en waarschuwing. De schermtests gebruiken nagebootste sessie- en serverantwoorden; ze tonen geen echte ingelogde gebruikersreis. De downloadtest inspecteert de doorgegeven JSON-inhoud, niet een echte browserdownload.

Bewijs staat onder `docs/phase-7/evidence/`: browser-final.json, tests-baseline.txt, tests-final-targeted.txt, tests-final-complete.txt, github-final-read.txt en security-recorded.json. Het eerdere browserbewijs blijft apart behouden.

### Eerdere fase-7-bewijzen — niet opnieuw uitgevoerd

- De publieke bannerstromen, zes publieke routes op desktop/mobiel, reduced motion en forced colors zijn eerder browsergetest.
- Voorstel 0102 is eerder uitsluitend op geïsoleerde staging proefgedraaid: 16/16, volledig teruggedraaid.
- De accountvoorzieningen voor MFA/sessies zijn behouden; deze ronde oefent ze niet met echte QA-identiteiten.

## 4. GitHub, commits en CI

De read-only statuscontrole op 9 december bevestigde:

- GitHub en lokale basis: `54f54af4ba8dc1ce128c601aa6d5478b08c1bac9`.
- PR #1 is open richting main; geen merge uitgevoerd.
- Op exact die basis: Secret scan, Dependency audit, ESLint, Production build en Unit tests alle vijf geslaagd.
- De fase-7-basis `762786e` en contactadreswijziging `54f54af` maken deel uit van de huidige featuretak.

De technische afronding staat lokaal in `79628150a0180ecd2993a46da9afc1438d994b47` (`7962815`). De daaropvolgende read-only controle meldde GitHub nog op `54f54af`, PR #1 open en geen CI-run voor de nieuwe lokale HEAD. De platform-synchronisatie van een nieuwe commit gebeurt na de beurt; daarom is een eerdere groene CI-run geen bewijs dat die nieuwe commit al groen is. De actuele eindcommit-CI blijft expliciet open zolang geen exacte run is gelezen. Dit eindrapport wordt in een afzonderlijke documentatiecommit vastgelegd; diens CI is eveneens nog niet bevestigd.

## 5. Afzonderlijke databasevoorstellen — geen uitgevoerd

| Voorstel | Doel en impact | Eerder bewijs | Rollback en restrisico |
| --- | --- | --- | --- |
| 0099 | Publieke leadaanvraag mag bestaand CRM-telefoonveld niet aanpassen; nummer blijft op de aanvraag | 13/13 staging; geen echte gelijktijdige verbindingen bewezen | Eigen rollback; die brengt het telefoonlek terug. Toepassing blijft niet toegestaan |
| 0100 | Leesrechten op rate_limit_policies tot minimaal noodzakelijk beperken; bestaande beschermde functies blijven lezen | 7/7 staging | Eigen rollback herstelt eerdere grants/beleid. Geen uitvoering |
| 0101 | Werkruimtebeheerder kan bij verwijderen ook opgeslagen bijlagebestand verwijderen | 6/6 structurele stagingcontroles | Eigen rollback. Cross-werkruimteverwijdering en intrekking in de browser niet gedragsmatig bewezen |
| 0102 | Persoonlijke/klantverzoeken, eigen zichtbaarheid, bevoegd beoordeelde termijn en audit | 16/16 staging | Eigen rollback verwijdert verzoekhistorie; eerst geautoriseerd exporteren indien die behouden moet blijven. Geen automatische gegevensverwijdering |

Definitieve voorstelbestanden en afzonderlijke rollbackbestanden zijn behouden onder `docs/proposals/` en `docs/proposals/rollback/`. In deze afrondingsronde zijn geen SQL-proeven, migraties of datawijzigingen uitgevoerd, ook niet tijdelijk op de gedeelde database.

## 6. Resterende beveiligingsbevindingen

Op 9 december zijn de bestaande opgeslagen scanresultaten opnieuw gelezen: **twee kritieke bevindingen en acht waarschuwingen**. Dit is geen nieuwe scan van de eindcode. Geen bevinding is in deze ronde verborgen, gesloten of automatisch als opgelost aangemerkt.

| Bevinding | Ernst | Impact | Status en resterend risico |
| --- | --- | --- | --- |
| Publiek leadformulier kan leeg CRM-telefoonveld wijzigen | Kritiek | Een buitenstaander kan bij een bestaande e-mailidentiteit een nummer invullen | 0099 voorbereid en eerder synthetisch getest, niet toegepast; lek blijft volgens opgeslagen scan open |
| Te brede leesrechten rate_limit_policies | Kritiek | Regels zijn breder leesbaar dan nodig | 0100 voorbereid, niet toegepast; open |
| Vervalste assistant-berichten | Waarschuwing | Eigen gesprekken kunnen kunstmatige AI-antwoorden bevatten die latere antwoorden sturen | Open; geen aangetoonde cross-tenant of bevoorrechte uitvoering in het opgeslagen rapport |
| Kiesbare AI-reviewer | Waarschuwing | Specialistkeuze kan review beïnvloeden in plaats van onafhankelijk te zijn | Zichtbaar restrisico; review blijft adviserend, geen onafhankelijke garantie |
| Concurrentiechecks naar gekozen openbare site | Waarschuwing | Een externe site kan ongevraagd verkeer ontvangen | Open; geen nieuwe externe checks in deze ronde |
| Valse concurrentiefeiten als bevestigd | Waarschuwing | Advies kan op misleidende marktgegevens steunen | Open; geen algemene betrouwbaarheidsclaim |
| Websiteanalyse naar gekozen site | Waarschuwing | Ongevraagd verkeer naar externe site | Websitescope bestaat in code, maar externe toestemming is niet hetzelfde als domeineigendom; opgeslagen bevinding blijft open zonder nieuwe scan/praktijktest |
| Officiële tariefimport starten | Waarschuwing | Financiële updates niet uitsluitend door beheerder gestart | Open; geen tariefimport of grantwijziging uitgevoerd |
| SEO-checks naar gekozen openbare site | Waarschuwing | Ongevraagd verkeer naar externe site | Open; geen externe uitvoering in deze ronde |
| Officiële wisselkoersen importeren | Waarschuwing | Rapportkoersen kunnen veranderen zonder financieel beheerdersbesluit | Open; geen tarief-/rechtenwijziging uitgevoerd |

De eerdere linterrapportage bevat 208 beoordelingstaken in overlappende categorieën: RLS zonder beleid, instelbare search_path, uitvoerbare SECURITY DEFINER-functies, niet-geïndexeerde foreign keys en meerdere permissieve policies. Niet elke melding is een bewezen lek; geen complete beoordeling of nieuwe linterrun is uitgevoerd. Er wordt niet beweerd dat het project beveiligingsvrij of productieklaar is.

De bestaande fotogalerij gebruikt een opvraging als de kijker in plaats van een deelbare ondertekende link. Dit bewijst niet dat al eerder uitgegeven links zijn ingetrokken of dat al gedownloade kopieën kunnen worden teruggenomen. Toegang wordt bij een nieuw verzoek gecontroleerd; de volledige intrekkings-/verwijderingsreis blijft geblokkeerd.

## 7. Niet getest, geblokkeerd en nog niet operationeel

| Onderdeel | Status | Wat ontbreekt |
| --- | --- | --- |
| Volledige ingelogde klantreizen in vijf sectoren | Geblokkeerd | Veilige QA-accounttoegang |
| Interactieve Nova-tests restaurant, fitness, B2B-software, webshop, lokale diensten | Geblokkeerd | Veilige toegang; geen nagebootste AI-antwoorden als echt bewijs |
| Externe integraties | Geblokkeerd | Geautoriseerde externe testaccounts |
| Ingelogd privacypaneel met echte opslag/download/verzoeken/intrekken | Geblokkeerd | Veilige QA-toegang en apart besluit over 0102 |
| Fotogalerij intrekken/verwijderen en beheerder over werkruimtegrens | Geblokkeerd / niet gedragsmatig getest | Veilige QA-toegang en apart besluit over 0101 |
| Herstelmail | Geblokkeerd | Afgeschermde testmailopvang; info@mona.be is geen dergelijke opvang |
| Mailboxontvangst en supportantwoord | Niet getest | Geautoriseerde mailboxproef; geen echte mail verstuurd |
| Werkelijke accountsluiting en automatische verwijdering | Niet gebouwd / uitvoering geblokkeerd | Afzonderlijke opdracht, gegevensinventaris, bevoegd proces en controle van werkelijk beëindigingsmoment |
| Back-up- en herstelproef | Niet getest | Bevoegde eigenaar, geïsoleerd hersteldoel en afzonderlijke toestemming |
| Continu toezicht/automatische incidentmelding | Niet geactiveerd | Goedgekeurde dienst en aantoonbare operationele inrichting |
| Schermlezer, echte iOS/Android, echte browserzoom | Niet getest | Geschikte hulpmiddelen/apparaten |
| Juridische beoordeling en compleet verwerkersregister | Niet gevalideerd | Professionele beoordeling en bevestigde dienstafspraken |
| Eindcommit-CI | Wacht op platform-synchronisatie | Exacte GitHub-run op de nieuwe commit |

## 8. Wijzigingen aan omgevingen en externe diensten

- Alleen appcode, interne tests en documentatie gewijzigd; publieke browsercontroles op localhost.
- Geen gedeelde of productiegegevens, configuratie, accounts, secrets of rechten gewijzigd.
- Geen QA-accountherstel of directe auth-wijzigingen.
- Geen echte e-mails, herstelmails, betalingen, advertenties of publicaties.
- Geen merge naar main; PR #1 blijft open.
- Geen nieuwe beveiligingsscan gestart; bestaande bevindingen alleen gelezen en gedocumenteerd.
- Geen verzonnen bedrijfsdata, integratieresultaten of testuitkomsten gebruikt als echt bewijs.

## 9. Conclusie en stopmoment

Fase 7 is technisch uitgewerkt binnen de beschikbare en toegestane mogelijkheden. De bewezen publieke browserstromen en interne regressies ondersteunen deze beperkte oplevering. De expliciete blokkades verhinderen volledige praktische en operationele vrijgave.

Na dit rapport stopt het werk. Er wordt geen volgende fase, migratie, merge, productie-uitrol of externe actie zelfstandig gestart.