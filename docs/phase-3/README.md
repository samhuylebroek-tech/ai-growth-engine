# Fase 3 — Volledige website- en applicatieredesign

**Status: afgerond op 8 december 2026.** De bestaande bedrijfslogica, beveiliging, credits, goedkeuringen en koppelingen zijn behouden. Er zijn geen databaseschema-, betalings-, publicatie- of productiewijzigingen uitgevoerd; alleen de beschreven testonboarding is op staging opgeslagen.

## 1. Gewenst resultaat

Eén samenhangend, professioneel en verkoopbaar SaaS-product voor ondernemers: van publieke website en toegang tot onboarding, dagelijks werk, groeiplan, klanten, resultaten en instellingen, in het Nederlands, Engels en Frans en op desktop en mobiel.

## 2. Publieke website

- De openingspagina vertelt nu eerst de ondernemersbelofte in plaats van alleen de productnaam.
- Een gelabelde productillustratie laat Nova, een concreet doel en de beoordelingsstappen zien; er worden geen fictieve metingen of live resultaten getoond.
- Activiteiten, campagneverloop, sectoren, controle, prijzen, veelgestelde vragen en afsluitende actie gebruiken dezelfde rustige typografie, kleur en componenten.
- De prijspagina heeft leesbare kaarten met ruimte per abonnement. Indicatieve prijzen en niet-beschikbare online checkout blijven expliciet vermeld.

## 3. Registratie, login en herstel

- Een gedeelde toegangslay-out verbindt merk, Nova, controlebelofte, taalkeuze en formulier.
- Aanmelden, account maken, wachtwoord vergeten en een ongeldige herstellijnk gebruiken dezelfde ervaring op desktop en mobiel.
- Bestaande Google-, Microsoft- en organisatie-aanmelding en alle beveiligde omleidingen zijn ongewijzigd.

## 4. Applicatie en alle secties

- Eén nieuw merkcomponent vervangt de uiteenlopende logo's op de publieke site, toegang en applicatie.
- Gedeelde knoppen, velden, kaarten, panelen, tabbladen, lege staten en Nova-blokken vormen nu één visueel systeem.
- Vandaag, Groeiplan, campagnes/tijdlijn, Content Studio, CRM/leads, goedkeuringen, koppelingen, resultaten, instellingen, team, abonnement, meldingen en expertfuncties behouden hun bestaande routes en werking.
- De vier dagelijkse bestemmingen blijven leidend. De testgids staat uit het zicht en experimenten blijven in de expertzone. De testomgeving blijft zichtbaar als zodanig gemarkeerd; er is geen onbetrouwbare testrecordfilter op namen toegevoegd.

## 5. Onboarding en eerste waarde

- De bestaande drie stappen hebben nu een duidelijke voortgangsbalk, stapnummering en een tijdsindicatie van ongeveer drie minuten.
- De ondernemer kan handmatig starten zonder betaalde websiteanalyse.
- De volledige handmatige flow is in de browser doorlopen: gegevens bevestigd, doel opgeslagen, planvoorbereiding geopend en vervolgens het Vandaag-overzicht met dezelfde gegevens teruggelezen.

## 6. Behouden investering

Geen vervanging of verwijdering van tenantisolatie, rollen, RLS, `meteredGenerate`, CLAIM-labels, campagne- en contentversies, goedkeuringen, taken, CRM, metingen, abonnementen, credits of integratiecontracten. Interne agent- en routesleutels blijven ongewijzigd; de zichtbare assistent heet Nova.

## 7. Automatische technische controles

- `oj typecheck -b --noEmit`: geslaagd.
- `scripts/ci/format-changed.sh`: geslaagd.
- `bunx vitest run --maxWorkers=2`: **161 testbestanden en 1.194 tests geslaagd**.
- Laatste previewbouw: **build OK**.

## 8. Browsercontrole en mobiel

- **32 applicatieschermen** geopend als eigenaar op 1280 px en als kijker op 390 px; daarnaast het eigenaarsbeheer geopend.
- Vijf publieke routes op 390 px gecontroleerd: website, prijzen, toegang, wachtwoordherstel en publiek aanvraagformulier.
- Geen paginafouten, oude Growth Officer-/groeiassistentnamen of horizontale overloop in de eindcontrole.
- Vandaag na het afronden van onboarding afzonderlijk opnieuw geopend en visueel gecontroleerd.
- Donkere modus op Vandaag visueel gecontroleerd na volledige hydratatie.

## 9. Interactie en talen

- Nederlandse website: campagnetabbladen en veelgestelde vragen bediend.
- Franse prijspagina: taal en inhoud gecontroleerd.
- Franse registratie- en herstelmodi: schakelen en velden gecontroleerd; geen e-mails verstuurd.
- Handmatige onboarding: echte stagingpersistentie en read-back gecontroleerd.
- Niet elke bestaande knop van elk geavanceerd expertproces is opnieuw end-to-end uitgevoerd; daarvoor gelden de bestaande gespecialiseerde tests en latere fase 6-trajecten.

## 10. Schermbewijs

- [Website desktop](screenshots/website-desktop.png) · [Website mobiel](screenshots/website-mobile.png)
- [Toegang desktop](screenshots/access-desktop.png) · [Toegang mobiel](screenshots/access-mobile.png)
- [Prijzen desktop](screenshots/pricing-desktop.png)
- [Onboarding desktop](screenshots/onboarding-desktop.png)
- [Vandaag desktop](screenshots/today-desktop.png) · [Vandaag mobiel](screenshots/today-mobile.png) · [Vandaag donker](screenshots/today-dark.png)
- [Content Studio mobiel](screenshots/content-mobile.png)

## 11. Commerciële toets

- **Begrijpen:** de website begint bij zichtbaarheid, aanvragen en verkopen; de app behoudt vier duidelijke dagelijkse bestemmingen.
- **Vertrouwen:** illustraties zijn gelabeld, ontbrekende koppelingen blijven eerlijk, indicatieve prijzen zijn geen verkoopaanbod en Nova beslist niet zelfstandig.
- **Graag gebruiken:** rustige hiërarchie, consistente formulieren en kaarten, mobiele navigatie en zichtbare voortgang verlagen de bedieningslast.
- **Betalen:** de waarde van één verbonden groeipartner is duidelijker zonder gegarandeerde resultaten of verborgen externe kosten te suggereren.
- **Behoud en onderscheiding:** Nova, bevestigde bedrijfskennis en menselijke goedkeuring vormen één herkenbare ervaring in plaats van losse technische modules.

## 12. Grenzen en vervolg

Fase 3 is volledig afgerond binnen het goedgekeurde ontwerpmandaat. Er zijn geen geblokkeerde essentiële ontwerp-onderdelen. Echte externe koppelingen horen bij fase 5; de vijf volledige branchetrajecten en Stripe-testlevenscyclus horen bij fase 6; formele WCAG-, privacy- en securityvrijgave hoort bij fase 7. Deze ronde activeert geen externe acties en publiceert niets.
