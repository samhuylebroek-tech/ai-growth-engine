# Nova-functiekaart

Nova bestaat vandaag niet als persona: er is geen centrale persona-module en de UI zegt "groeiassistent". De onderliggende AI-functies bestaan wel (alle via `meteredGenerate` in `src/lib/ai.functions.ts`, labels via `CLAIM_RULE`).

| Cyclusstap | Bestaat | Verbeteren | Nieuw |
| --- | --- | --- | --- |
| 1 Bedrijf begrijpen | Websiteontdekking (`discoverBusiness`), documentextractie, onboardingvragen, bevestigde feiten | Eén samenvatting "wat Nova over je bedrijf weet" | Proactief vragen naar ontbrekende feiten |
| 2 Situatie analyseren | Signalen (`src/lib/signals.ts`), bedrijfschecks | Uitleg in ondernemerstaal | — |
| 3 Kansen | Opportunities, concurrentieanalyse (rate-limited), SEO | Prioritering op impact | — |
| 4 Strategie | Strategie met sector-/kanaalreferenties, specialistanalyses | Bronnen/aannames zichtbaar | — |
| 5 Groeiplan | 90/180-dagenplan, doelen | Eén leesbaar plan | — |
| 6 Voorbereiden | Campagnevoorstellen, Studio-concepten, taken, budgetscenario's | Pakket per campagne | Kanaalklare advertentie-assets |
| 7 Goedkeuren | Goedkeuringen, versiegebonden besluiten | Eén goedkeuringsinbox op Vandaag | Intrekbare autorisatie (kanaal/bedrag/periode) |
| 8 Uitvoeren | Taakuitvoering intern (task_runs) | — | Echte publicatie via koppelingen (geen enkele bestaat) |
| 9 Meten | Handmatige metingen, BI-ledger, attributie | — | Automatische import uit koppelingen (live) |
| 10 Optimaliseren | Herplanning, experimenten (deels gesimuleerd bewijs) | Simulaties duidelijk scheiden | Leerlus na echte resultaten |
| Persona | — | — | Gezicht, naam, toon, plaats in app, persona-module |
