# Fase 6 — eindrapport (8 dec 2026)

## GitHub en CI
Commit `819574c` staat op GitHub (PR #1). Alle vijf controles groen op exact die commit: secret scan, dependency audit, ESLint, productiebuild, unit tests. Codecontrole afgerond.

## Gerichte praktijktest fotogalerij
Niet uitvoerbaar in de browser: de galerij staat achter inloggen en veilige QA-toegang ontbreekt. Geen nieuwe testcyclus gestart.
Wel aangetoond: toegang per verzoek (galerij gebruikt de kijkersdownload, geen deelbare link), unit- en buildcontroles groen, proef 0101 6/6 (structureel: beleid op de bucket, uploader of beheerder, beperkende werkruimtebewaking aanwezig).
Niet aangetoond: gedrag van intrekking/verwijdering in de browser en een gedragsproef dat een beheerder geen bestand van een andere werkruimte kan verwijderen (rust op de bestaande beperkende werkruimtebewaking).

## Voorstellen (geen uitgevoerd)
| | Wijziging | Gevolgen | Risico | Verificatie | Rollback |
|---|---|---|---|---|---|
| 0099 | publieke aanvraag vult geen telefoon meer in bij bestaand CRM-contact | geen tabel-/rijwijziging; nieuw nummer blijft bij de aanvraag | lek blijft live tot goedkeuring | 13/13 | `rollback/0099_rollback.sql` (brengt lek terug) |
| 0100 | leesrechten op limietenregels weg voor ingelogde gebruikers | limieten werken via afgeschermde functies | geen app-code leest de tabel | 7/7 | `rollback/0100_rollback.sql` |
| 0101 | beheerder mag opgeslagen bijlagebestand verwijderen | alleen nieuwe verwijderingen | cross-werkruimte niet gedragsmatig getest | 6/6 | `rollback/0101_rollback.sql` |
SQL: `docs/proposals/0099…`, `0100…`, `0101…`. Details: `proposals-and-risks.md`.

## Restrisico's
CRM-lek en brede limietenleesrechten live tot 0099/0100; kiesbare AI-reviewer (geaccepteerd restrisico).

## Blokkades
Ingelogde klantreizen, Nova-tests per sector en fotogalerij-browsertest: veilige QA-toegang/testmailbox ontbreekt. Externe integratietests: geautoriseerde testaccounts ontbreken.

## Conclusie
Technisch gereed binnen de beschikbare testmogelijkheden; open: drie migratiebesluiten en de geblokkeerde praktijktests.
