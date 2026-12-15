| Stap | Onderwerp | Risico | Afhankelijk van | Tabellen/functies | Belangrijkste risico's |
|---|---|---|---|---|---|
| [0061](stappen/0061.md) | accept uncertain ai outcome | Laag | — | 0/1 | alleen toevoegingen |
| [0062](stappen/0062.md) | growth plan decisions | Middel | — | 1/2 | Trekt tabelrechten in; Geeft de serverrol rechten |
| [0063](stappen/0063.md) | task execution engine | Middel | 0061, 0062 | 3/15 | Trekt tabelrechten in; Geeft de serverrol rechten |
| [0064](stappen/0064.md) | execution scheduler and governance | Middel | 0063 | 2/15 | Trekt tabelrechten in; Geeft de serverrol rechten; Vervangt 4 bestaande functie(s) |
| [0065](stappen/0065.md) | integration hub and external actions | Middel | 0057, 0059, 0063, 0064 | 2/21 | Trekt tabelrechten in; Geeft de serverrol rechten |
| [0066](stappen/0066.md) | business performance intelligence | Middel | 0056, 0059, 0063, 0065 | 5/16 | Trekt tabelrechten in; Geeft de serverrol rechten; Vervangt 1 bestaande functie(s) |
| [0067](stappen/0067.md) | org role editor | Middel | — | 0/1 | Voegt een enumwaarde toe; Vervangt 1 bestaande functie(s) |
| [0068](stappen/0068.md) | multi business organization | Middel | 0067, 0066 | 2/9 | Trekt tabelrechten in; Geeft de serverrol rechten; Vervangt 5 bestaande functie(s) |
| [0069](stappen/0069.md) | official exchange rates | Laag | 0068 | 0/1 | alleen toevoegingen |
| [0070](stappen/0070.md) | organization growth intelligence | Middel | 0063, 0069 | 5/12 | Trekt tabelrechten in; Geeft de serverrol rechten |
| [0071](stappen/0071.md) | organization credit overview | Laag | — | 0/1 | alleen toevoegingen |
| [0072](stappen/0072.md) | atomic budget move | Laag | — | 0/1 | alleen toevoegingen |
| [0073](stappen/0073.md) | evidence governance | Middel | — | 3/13 | Trekt tabelrechten in; Geeft de serverrol rechten; Vervangt 2 bestaande functie(s) |
| [0074](stappen/0074.md) | fact conflict resolution | Laag | — | 0/2 | alleen toevoegingen |
| [0075](stappen/0075.md) | decision memory | Middel | — | 2/5 | Trekt tabelrechten in; Geeft de serverrol rechten; Vervangt 1 bestaande functie(s) |
| [0076](stappen/0076.md) | business checks | Middel | — | 2/2 | Trekt tabelrechten in; Geeft de serverrol rechten |
| [0077](stappen/0077.md) | task replanning and campaign spend | Middel | — | 3/3 | Trekt tabelrechten in; Geeft de serverrol rechten |
| [0078](stappen/0078.md) | replan chain order | Middel | 0077 | 0/2 | Vervangt 2 bestaande functie(s) |
| [0079](stappen/0079.md) | experiment management | Middel | 0066 | 2/7 | Trekt tabelrechten in; Geeft de serverrol rechten; Vervangt 1 bestaande functie(s) |
| [0080](stappen/0080.md) | simulated experiment evidence | Middel | 0079 | 0/2 | Vervangt 2 bestaande functie(s) |
| [0081](stappen/0081.md) | specialist quality control | Middel | 0063 | 2/3 | Trekt tabelrechten in; Geeft de serverrol rechten |
| [0082](stappen/0082.md) | replan analysis and review costs | Middel | 0081, 0077 | 1/2 | Trekt tabelrechten in; Geeft de serverrol rechten; Vervangt 1 bestaande functie(s) |
| [0083](stappen/0083.md) | campaign operating system | Middel | — | 3/7 | Trekt tabelrechten in; Geeft de serverrol rechten; Vervangt 1 bestaande functie(s) |
| [0084](stappen/0084.md) | unified budget allocation | Middel | — | 3/9 | Trekt tabelrechten in; Geeft de serverrol rechten; Vervangt 1 bestaande functie(s) |
| [0085](stappen/0085.md) | growth economics foundation | Middel | — | 4/7 | Trekt tabelrechten in; Geeft de serverrol rechten; Vervangt 2 bestaande functie(s) |
| [0086](stappen/0086.md) | credit price visibility | Laag | — | 0/1 | alleen toevoegingen |
| [0087](stappen/0087.md) | official rate history | Middel | 0069 | 0/1 | Vervangt 1 bestaande functie(s) |
| [0088](stappen/0088.md) | security hardening | Hoog | 0058, 0064, 0065, 0086 | 2/18 | Verwijdert rijen; Wijzigt bestaande rijen (backfill); Trekt tabelrechten in; Geeft de serverrol rechten; Wijzigt regels voor bestandsopslag; Vervangt 6 bestaande functie(s) |
| [0088a](stappen/0088a.md) | document plan limits live | Middel | 0088 | 0/3 | Wijzigt regels voor bestandsopslag; Vervangt 3 bestaande functie(s) |
| [0089](stappen/0089.md) | metric baselines targets | Middel | — | 2/3 | Trekt tabelrechten in; Geeft de serverrol rechten |
| [0090](stappen/0090.md) | rate limits | Middel | — | 2/6 | Trekt tabelrechten in; Geeft de serverrol rechten; Wijzigt regels voor bestandsopslag |
| [0091](stappen/0091.md) | business answers | Laag | — | 0/1 | alleen toevoegingen |
| [0092](stappen/0092.md) | campaign proposal decisions | Laag | — | 0/1 | alleen toevoegingen |
| [0093](stappen/0093.md) | public lead intake | Middel | — | 5/9 | Trekt tabelrechten in; Geeft de serverrol rechten; Opent iets voor niet-ingelogde bezoekers |
| [0094](stappen/0094.md) | active plan required | Middel | — | 0/4 | Wijzigt regels voor bestandsopslag; Vervangt 3 bestaande functie(s) |
| [0095](stappen/0095.md) | stripe test subscriptions | Middel | — | 1/1 | Trekt tabelrechten in; Geeft de serverrol rechten |
