# A–Z-testronde — 21 december 2026

## Wat is getest (bewijs)
| Controle | Resultaat |
| --- | --- |
| Automatische tests | 234 bestanden / 1.523 tests groen; typecontrole, opmaak, build OK; lint 0 fouten |
| Publieke pagina's | 13 adressen × 3 talen × desktop/telefoon: 78/78 zonder fout of overloop |
| Ingelogde schermen (eigenaar) | 36 schermen × NL desktop, NL telefoon, FR desktop, EN telefoon: 144 geladen, geen paginafouten of overloop |
| Tabbladen, filters, weergaven | 138 kliks op 35 schermen, desktop en telefoon: 0 fouten |
| Schrijfreizen (eigenaar, eigen testrijen, daarna gearchiveerd) | Doel, taak (incl. opmerking en geschiedenis), concurrent, content: maken → wijzigen → herladen → archiveren: geslaagd |
| Weigeringen | Nova zonder abonnement, upload zonder abonnement, fout wachtwoord, ongeldig webadres: duidelijke Nederlandse melding |
| Rollen en vijf sectoren (staging, teruggedraaid) | 21/21 suites; 147 tabellen ongewijzigd, geen accountwijzigingen |
| Testbetaling | Het testbetaalvenster opent lokaal zonder fout; er is niets betaald |

## Hersteld (40)
Uitvoering: dode "Vraag klaarzetten"-knop op de Nova-pagina; tabvelden die in elkaar overliepen; ruwe Engelse validatie bij plannen; "niet bewaard"-venster bij zoeken in content; technische fouten bij AI-werk en uploads; Engelse Nova-opdracht; "vandaag" in UTC op vijf plekken; ruwe linknaam in de testgids; interne sleutels in rapporten; stille Enter bij publiek onderzoek; melding bij 100 beslissingen; smalle contextkolom; half bewaarde uitvoeringsinstellingen; "Volgende keer aanmaken" zonder deadline; rapportfout zonder opnieuw proberen; download in Firefox/Safari; nieuwe content opende geen editor; taakgeschiedenis en wijzigingsgeschiedenis onvertaald; feitnamen in het Engels; activiteitsteksten in het Engels.
Server en account: uitnodigingsfouten per oorzaak; websiteanalyse controleert of feiten bewaard zijn; document opnieuw lezen maakt geen dubbele feiten; inkomende koppeling stuurt de sleutel correct; eigenaars- en creditcijfers volledig geteld; teaminstellingen melden geweigerde wijzigingen en loggen ze niet; dubbele abonnementsstart bij leesfout voorkomen; testklant niet hergebruikt in live; abonnementsfout bij reserveren verduidelijkt; betalingscontrole zonder Node-only code; verkeerd ingestelde betaalmelding geeft fout 400; ongeldig webadres bij concurrenten geweigerd; browserwaarschuwing over rechtenbeleid weg.
Database (0107 → drizzle 0108): maandcredits niet dubbel; uploads en uitnodigingen vereisen een actief abonnement.

## Niet getest
- AI-antwoorden, documentanalyse, uploads en uitnodigingen mét actief abonnement: de proefperiode van de eigenaar is afgelopen en echte betalingen staan uit.
- Aanmelden als beheerder, bewerker, lid of lezer in de browser: geen test-login; die rollen zijn alleen via de databasesuites gecontroleerd.
- Echte betaling, verzendende e-mail, wachtwoordherstel per mail, gekoppelde gegevensbronnen (opslaan van sleutels is nog niet beschikbaar).
- De gepubliceerde site zelf: nog niet gepubliceerd.

## Open
- Koppelen van Stripe/HubSpot/Google faalt altijd bij de laatste stap (sleutelopslag niet beschikbaar); de knoppen staan er nog.
- Aanvraagformulieren op de live site: eigenaarsbeslissing over limiet per bezoeker.
