# Masterplan AI Growth System (herzien, definitief ter goedkeuring)

Doel: een volledig herontworpen product waarin Nova een ondernemer zonder technische kennis begeleidt door de hele groeicyclus: bedrijf begrijpen → kansen → strategie → plan → voorbereiden → goedkeuren → uitvoeren → meten → optimaliseren. Eindresultaat: één samenhangend, professioneel en verkoopbaar SaaS-product, geen verzameling losse modules.

## Werkwijze per fase
- Binnen een goedgekeurde fase werk ik volledig autonoom: onderzoeken, beslissen, bouwen, testen, fouten oplossen, herhalen tot de acceptatiecriteria gehaald zijn. Geen vragen over gewone technische, ontwerp- of tekstkeuzes.
- Vragen en blokkades worden gebundeld en alleen gesteld bij: aparte toestemming nodig, ontbrekend account/sleutel/gegeven, een fundamentele productbeslissing, of een niet veilig oplosbaar risico. Intussen werk ik door aan wat niet geblokkeerd is.
- Een fase is pas klaar als de hele fase klaar is: volledige ervaring, samenhang tussen modules, belangrijkste flows, desktop en mobiel. Wat echt geblokkeerd is, staat met reden, afhankelijkheid, impact en resterende stappen in het rapport; de fase heet dan niet "afgerond".
- Bestaande waarde blijft: architectuur, logica, database, beveiliging, AI en werkende koppelingen worden behouden. Niets wordt vervangen of verwijderd zonder inventaris, motivering en behoudplan. Dit is een product- en UX-transformatie, geen technische herbouw.
- Eén oplevermoment per fase: één rapport met wat gerealiseerd is, wat verbeterd/vervangen is, wat behouden is, testen en resultaten, bewijs van ingelogde flows op desktop en mobiel, blokkades, risico's en voorgestelde volgende fase. Daarna stop ik en wacht op jouw goedkeuring voor de volgende fase.
- Goedkeuring van een fase is nooit toestemming voor gedeelde database, productie, live betalingen, externe publicaties of advertentie-uitgaven.

## Commerciële toets (bij elke fase)
Elke keuze wordt getoetst op: begrijpt een ondernemer dit onmiddellijk, vertrouwt hij het, gebruikt hij het graag, en wil hij ervoor betalen? Elke fase-rapport bevat een korte beoordeling op ervaren waarde, gebruiksgemak, vertrouwen, conversie (bezoeker → proef → betalend), klantbehoud en onderscheidend vermogen, met wat daarvoor is aangepast.

## Grenzen (gelden voor elke fase)
- Geen wijzigingen aan de gedeelde database, productie, live betalingen, externe publicaties of advertentie-uitgaven zonder aparte, expliciete toestemming per voorstel.
- Databasestappen 0061–0095 worden niet automatisch toegepast (zie fase 1).
- Tests met gevolgen draaien alleen op aantoonbaar geïsoleerde staging.
- Externe acties: altijd expliciete goedkeuring, of een vooraf ingestelde, beperkte autorisatie (kanaal, bedrag, periode) die je zelf instelt en kunt intrekken.

## Definitie van "klaar"
Elke taak in de centrale checklist heeft: gewenst resultaat · huidige status · implementatie · afhankelijkheden · testmethode · acceptatiecriteria · bewijs (testrun, ingelogde browsertest met schermafbeelding, SQL-test of scanresultaat). Code die bestaat of een scherm dat er goed uitziet is niet klaar; een losse unit test is nooit voldoende bewijs voor een gebruikersstap.

## Fase 0 — Inventaris en nulmeting
- Elke route, pagina en workflow (publiek en ingelogd, desktop en mobiel) krijgt een regel met een redesignbeslissing: opnieuw ontwerpen, samenvoegen, naar expertzone, of verwijderen uit het zicht (adres blijft werken).
- Nova-functiekaart: per stap van de groeicyclus wat bestaat, wat verbeterd moet worden en wat nieuw is.
- Integratiematrix (zie fase 5) en stand van GitHub/CI per check.
- Bewijs: checklist met één regel per route/flow, gekoppeld aan schermafbeeldingen van de huidige stand.

## Fase 1 — Databasevoorstel (geen uitvoering)
- Inventaris van 0061–0095: wat elke stap doet, afhankelijkheden, risico's, terugdraaiplan, en wat in de app stuk blijft zonder.
- Afzonderlijk wijzigingsvoorstel aan jou; toepassen pas na jouw expliciete akkoord, in kleine pakketten met isolatietest en volledige testsuite na elk pakket.
- Tot dan: ontwikkelen en testen op staging.

## Fase 2 — Nieuw ontwerpsysteem (niet vanuit de huidige interface)
- Opnieuw vanaf nul: informatiearchitectuur, componenten, typografie, kleur, iconen, lege staten, fout- en hersteltoestanden, mobiel-eerst.
- Eén taalbron met NL/EN/FR; automatische controle blokkeert ontbrekende of Engelse resten in NL/FR; ondernemerstaal, geen technische woorden.
- Structuur:
```text
Vandaag      Nova, goed te keuren, één volgende stap
Groeiplan    strategie, campagnes, tijdlijn, content, budget
Klanten      aanvragen, opvolging, verkopen
Resultaten   één pagina: omzet, kosten, rapporten, metingen
Instellingen bedrijf, koppelingen, team, abonnement, facturatie, meldingen, privacy
Help         uitleg, Nova vragen, contact
```

## Fase 3 — Alles opnieuw ontwerpen en bouwen
Elk onderdeel volledig, geen cosmetische uitzonderingen: publieke website, registratie, login, wachtwoordherstel, onboarding (±3 min, 4 vragen, branchevoorstellen), Vandaag, Groeiplan, campagnes en tijdlijn, content met preview/feedback/upload, Klanten/CRM, goedkeuringen, koppelingen, resultaten, instellingen, teambeheer en uitnodigingen, abonnementen, facturatie, meldingen, help en ondersteuning, alle mobiele pagina's. Testdata is onzichtbaar voor gewone gebruikers. Expertpagina's alleen in een expertzone.

## Fase 4 — Nova als functionele groeipartner
- Per cyclusstap een concrete Nova-functie: bedrijf samenvatten uit bevestigde feiten; kansen uit regels en metingen; strategie en 90/180-dagenplan; campagnes en content voorbereiden; goedkeuringsvoorstellen; uitvoering via goedgekeurde koppelingen; meten; optimalisatievoorstellen na resultaten.
- Betrouwbaarheid: elke uitspraak gelabeld (feit, berekend, schatting, hypothese, aanbeveling, ontbreekt); bij ontbrekende info vraagt Nova eerst; bronnen zichtbaar; nooit verzonnen cijfers.
- Budget en ROI altijd als bandbreedte met aannames, nooit als garantie; uitgaven alleen binnen goedgekeurde grenzen.
- Gezicht en plaats: vaste illustratie met enkele uitdrukkingen, welkom op Vandaag, Nova-knop op elke pagina, "Nova heeft dit voorbereid — jij beslist".

## Fase 5 — Integraties die echt werken
Matrix per kanaal: authenticatie · lezen · synchroniseren · analyseren · voorbereiden · uitvoeren · foutafhandeling · teststatus, met status bestaand / gedeeltelijk / simulatie / toekomstig. In de app staat een simulatie nooit als "verbonden".
- Leesverbindingen (Google Analytics, Search Console, HubSpot, Stripe) live na toestemming voor de sleutelkluis.
- Eerste echte publicatiekoppeling (voorstel Meta) na ontwikkelaarsaccount en Meta-goedkeuring; daarna LinkedIn, Google Ads, e-mail.
- Eigen koppelingen (webhooks, Zapier/Make/n8n) met ondertekende verzoeken en logboek.

## Fase 6 — Commerciële levenscyclus end-to-end
Elke stap getest in een ingelogde browser op staging, desktop en mobiel, voor restaurant, fitness, B2B-software, webshop en lokale dienstverlening. Acceptatiecriteria:
- Registratie en login: nieuw account, bevestiging, herstel werken zonder hulp.
- Onboarding → bedrijfsprofiel → strategie: groeiplan binnen 5 minuten, in één taal.
- Campagnes en budget: plan met tijdlijn en bandbreedte, aanpasbaar.
- Goedkeuring → uitvoering: niets gaat extern zonder goedkeuring; afgewezen = niets verstuurd.
- Aanvraag via publiek formulier → Klanten → deal → verkoop, zonder fouten of dubbels.
- Resultaten: cijfers herleidbaar tot bron, handmatig ingevoerd duidelijk gemarkeerd.
- Abonnement, betaling, wijziging, opzegging en factuur werken in testmodus.

## Fase 7 — Kwaliteit, veiligheid en vrijgave
Verplichte oplevercriteria:
- Toegankelijkheid WCAG 2.2 AA (toetsenbord, contrast, schermlezer).
- Performance: snelle eerste weergave op mobiel, geen verspringende pagina's.
- Responsief op telefoon, tablet en desktop.
- Foutafhandeling en herstel op elke pagina; geen lege of vastgelopen schermen.
- Privacy: privacyverklaring, verwerkersinfo, export en verwijdering van gegevens (juridische tekst door jou te bevestigen).
- Auditlog van goedkeuringen, uitvoeringen, rolwijzigingen en betalingen.
- AI-beveiliging: onbetrouwbare inhoud afgeschermd, AI kan alleen voorstellen.
- Multi-tenancy: isolatietests tussen bedrijven en werkruimtes slagen.
- Securityscan zonder fouten; websitescan-restrisico benoemd; externe pentest geadviseerd.
- Eindrapport: per checklistregel het bewijs. Publiceren pas na jouw akkoord.

## Wat jouw aparte toestemming of input vraagt
- Wijzigingsvoorstel gedeelde database (0061–0095).
- Gebruik van de sleutelkluis.
- Ontwikkelaarsaccounts Meta, LinkedIn, Google.
- Juridische teksten en bedrijfsgegevens.
- Publiceren, live betalingen, advertentie-uitgaven.
Ontbreekt iets, dan noteer ik het en werk ik verder aan alles wat ervan los staat.

## Technische details
- Checklist in `roadmap.md`, één regel per taak met de zeven velden.
- Ingelogde E2E met Playwright tegen staging-accounts per branche; isolatie aangetoond via `tests/sql/rls_isolation.sql`; `bunx vitest run` en formatcontrole voor elke commit.
- Vertaalcontrole als test over NL/FR-sleutels; navigatie bewaakt door `src/test/navigation.test.ts`.
- Nova-teksten via één persona-module; AI-aanroepen blijven via `meteredGenerate` en de labels via `CLAIM_RULE`.
- Toegankelijkheid via automatische axe-controles in de E2E-tests.
