# Nulmeting kwaliteit — 7 dec 2026

| Controle | Resultaat vóór fase 0 | Na fase 0-correcties |
| --- | --- | --- |
| GitHub | Branch `product/operating-system-experience-blueprint`, HEAD 22a7362 gesynchroniseerd, PR #1 open → main | Nieuwe commit; CI opnieuw te controleren na sync |
| CI (22a7362) | Secret scan ✓, build ✓, unit tests ✓, **Dependency audit ✗**, **ESLint ✗** | Beide lokaal opgelost (zie onder) |
| Unit-/integratietests | 1.192/1.192 geslaagd, 160 bestanden (7 min) | 170/170 in de 19 betrokken bestanden na pakketupdates |
| ESLint | 1 fout (opmaak `src/test/channels.test.ts`), 59 waarschuwingen | 0 fouten |
| Productie-audit (`--audit-level=high`) | 1 hoog (`ws` < 8.23) | Schoon (`ws` 8.23.1 via override) |
| Volledige audit | 7 (1 kritiek, 3 hoog dev-only) | `fast-xml-parser` (direct) bijgewerkt; rest dev-tooling |
| Staging SQL-suites | 60/60, teruggedraaid | — |
| Staging-schema | RLS overal, search_path op alle definer-functies | — |
| Browser publiek | 6 routes × 3 formaten: status 200, geen overloop; 1 hydratatiefout `/reset-password` eerste desktopbezoek | Niet reproduceerbaar bij herhaling (koude compilatie); wordt in fase 3 opnieuw bekeken |
| Browser ingelogd | **Geblokkeerd** | zie blokkades |

## Blokkades
1. Gedeelde database gepauzeerd → ingelogde preview niet te tonen. Hervatten = wijziging aan beschermde omgeving; jouw beslissing.
2. Staging-testaccounts bestaan (8), maar hun wachtwoorden stonden in een tijdelijk bestand dat gewist is. Nieuwe wachtwoorden zetten vereist rechtstreeks accountrecords wijzigen; dat doe ik niet zonder jouw akkoord. Alternatief: jij maakt via het scherm een staging-testaccount, of geeft akkoord om de testwachtwoorden op staging te vernieuwen.
