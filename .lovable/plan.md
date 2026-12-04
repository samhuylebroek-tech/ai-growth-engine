# Masterplan AI Growth System — van onderzoek naar verkoopbaar product

Doel: een ondernemer zonder technische kennis heeft binnen 5 minuten een groeiplan, begeleid door Nova, in één taal, en kan aanvragen tot verkoop opvolgen en betalen voor een abonnement. Productie, publiceren, sleutelkluis en externe accounts blijven elk aparte toestemming.

## Fase 1 — Fundament live zetten
- Databasestappen 0061–0095 op de gedeelde database toepassen, in vaste volgorde en in kleine pakketten; stoppen bij de eerste fout en melden.
- Na elk pakket: beveiligingstest per bedrijf (isolatie) en de volledige testsuite.
- Daarmee werken live: aanvragen, abonnementen, actief-abonnement-controle en de drie beveiligingsfouten (uploads, genodigden, documenten) zijn opgelost.
- Securityscan opnieuw draaien; de drie fouten pas als opgelost markeren na een schone scan.
- Stand van GitHub en automatische controles vastleggen per check.

## Fase 2 — Schoon en in één taal
- Testdata (zoals "QA first goal 390") verbergen voor gewone gebruikers.
- Taalkeuze bij eerste bezoek en in het profiel; elke tekst uit één vertaalbron; automatische controle die ontbrekende of Engelse teksten in NL/FR blokkeert.
- Technische woorden vervangen door ondernemerstaal in alle 39 pagina's.

## Fase 3 — Nova, de groeicollega
- Gezicht: één vaste illustratie met enkele uitdrukkingen (welkom, denkt na, klaar, let op).
- Plaats: welkom op Vandaag, kleine Nova-knop rechtsonder op elke pagina, Nova-zin bij elk voorstel ("Nova heeft dit voorbereid — jij beslist").
- Werkwijze: Nova stelt voor, de ondernemer keurt goed; Nova toont altijd waarop een advies gebaseerd is en wat ontbreekt; nooit verzonnen cijfers.
- "groeiassistent" wordt overal Nova.

## Fase 4 — Nieuwe structuur en schermen
```text
Vandaag      Nova, goed te keuren, één volgende stap
Groeiplan    strategie, campagnes, tijdlijn, content
Klanten      aanvragen, opvolging, verkopen
Resultaten   één pagina (omzet, kosten, rapporten, metingen)
Instellingen bedrijf, koppelingen, team, abonnement
```
- Onboarding in 4 vragen (±3 minuten) met voorstellen per branche, eindigt op een groeiplan.
- Vandaag, Klanten en Resultaten opnieuw ontworpen; Koppelingen, Abonnement en Instellingen cosmetisch.
- Expertpagina's (agents, modules, acties, activiteit, verbeteringen) alleen voor experts; alle oude adressen blijven werken.
- Lege schermen leggen uit wat je moet doen, met één knop.

## Fase 5 — Koppelingen eerlijk en bruikbaar
- Per kanaal duidelijk: verbonden, test, nog niet beschikbaar.
- Leesverbindingen (Google Analytics, Search Console, HubSpot, Stripe) live zodra de sleutelkluis gebruikt mag worden.
- Eén echte publicatiekoppeling als bewijs (voorstel: Meta), pas na ontwikkelaarsaccount en goedkeuring door Meta.
- Eigen koppelingen blijven als aanvraag, zonder sleutels op te slaan.

## Fase 6 — Grote test
- Ingelogde end-to-endtests voor restaurant, fitness, B2B-software, webshop en lokale dienstverlening, op desktop en mobiel.
- Publiek aanvraagformulier → Klanten → verkoop, en testabonnement, beide live in testmodus.
- Gevonden fouten meteen oplossen; resultaten in één centrale checklist.

## Fase 7 — Veiligheid en vrijgave
- Volledige beveiligingsaudit; websitescan-waarschuwingen afzonderlijk behandelen (adrescontrole blijft, restrisico benoemd).
- Basis privacy: privacyverklaring, verwerkersinfo en dataverwijderingsverzoek (tekst door jou of je jurist te bevestigen).
- Advies externe pentest vóór verkoop.
- Eindrapport met wat gebouwd en getest is; publiceren pas na jouw akkoord.

## Acceptatiecriteria
- Nieuwe ondernemer: groeiplan binnen 5 minuten, geen Engelse woorden in NL.
- Aanvraag via formulier verschijnt in Klanten en is tot verkoop te volgen.
- Testabonnement werkt live.
- Securityscan zonder fouten.
- End-to-endtests slagen voor 5 branches op desktop en mobiel.

## Wat aparte toestemming of input van jou vraagt
- Gebruik van de sleutelkluis (voor echte leesverbindingen).
- Ontwikkelaarsaccounts bij Meta, LinkedIn, Google.
- Juridische teksten en bedrijfsgegevens.
- Publiceren en live betalingen.

## Technische details
- Migraties via de migratietool per voorstel, met `tests/sql/rls_isolation.sql` en `bunx vitest run` na elk pakket; migratiebestandsnamen rechttrekken naar voorstelnummers in de journal-documentatie.
- Vertalingen: lint-test die NL/FR-sleutels vergelijkt en Engelse restteksten detecteert.
- Navigatie blijft bewaakt door `src/test/navigation.test.ts` (≤7 tabs per groep); Nova-teksten via één persona-module, AI-aanroepen blijven via `meteredGenerate`.
- E2E met Playwright tegen staging-accounts per branche.
