# Afronding huidige fase — beveiliging en eindstand (9 dec 2026)

## Opgelost in code (geen databasewijziging)
| Bevinding | Oplossing | Bewijs |
|---|---|---|
| Officiële koersimport door elk lid (2x) | serverzijdige beheerderscontrole op beide importacties | typecheck, unit-suite |
| Websiteanalyse naar elk domein | alleen geregistreerde site + subdomeinen | `website-scope.test.ts` |
| Concurrentiecontrole naar elke site | alleen editors en hoger | typecheck, unit-suite |
| SEO-controle naar elke site | alleen editors en hoger | typecheck, unit-suite |
| Nagemaakte Nova-antwoorden | eerdere berichten worden als geciteerde context gestuurd, nooit als Nova-beurten | unit-suite |
| Valse concurrentiefeiten (deel 1) | strategie leest alleen feiten met een paginasnapshot | unit-suite |

Restrisico concurrentie/SEO: editors kunnen nog steeds een publieke website laten ophalen (bedoelde functie; host-, DNS- en redirectcontroles blijven actief).

## Wacht op goedkeuring (gedeelde database, niet uitgevoerd)
| Voorstel | Doel | Staging (teruggedraaid) | Rollback |
|---|---|---|---|
| 0099 | CRM-telefoon niet overschrijven via publiek formulier (kritiek) | 13/13 | `rollback/0099_rollback.sql` |
| 0100 | leesrechten limietenregels beperken (kritiek) | 7/7 | `rollback/0100_rollback.sql` |
| 0101 | beheerder verwijdert opgeslagen bijlagebestand | 6/6 | `rollback/0101_rollback.sql` |
| 0102 | privacyverzoeken met 90 dagen bewaring | 16/16 | `rollback/0102_rollback.sql` |
| 0103 | geverifieerde concurrentiefeiten alleen uit snapshot, onwijzigbaar (deel 2) | 6/6 | `rollback/0103_rollback.sql` |

## Geaccepteerd restrisico
Kiesbare AI-reviewer: keuze uit een vaste lijst specialisten, alleen advies binnen de eigen werkruimte.

## Geblokkeerde praktijktests
Ingelogde klantreizen, Nova per sector, fotogalerij in de browser (geen veilige QA-inlog, geen afgeschermde testmailbox); externe integraties (geen geautoriseerde testaccounts); schermlezers en echte toestellen.
