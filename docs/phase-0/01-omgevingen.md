# Omgevingen — aangetoond op 7 dec 2026

| Omgeving | Database | Bewijs | Status |
| --- | --- | --- | --- |
| Development (sandbox, localhost:8080) | Gedeelde Lovable Cloud-database `tbngginnzutpprzvovvc` | `.env`: `VITE_SUPABASE_PROJECT_ID` = deze ref | Database **gepauzeerd** (cloud-status: paused) |
| Preview | Dezelfde gedeelde database | Project-facts: één instantie voor preview én gepubliceerde app | Gepauzeerd |
| Productie (toekomstig gepubliceerd) | Dezelfde gedeelde database | Niet gepubliceerd | — |
| Staging | Apart project `tvfbvzytjpizqwixkecx` (EU West) | `scripts/staging/preflight.ts`: marker `ops_staging.identity` = true, 115 publieke tabellen, 8 testaccounts, 2 buckets | Bereikbaar, geïsoleerd |

Conclusie: development, preview en toekomstige productie delen één database. Die is beschermd en werd niet gewijzigd of hervat. Alleen staging is geïsoleerd; scripts weigeren de live ref (`scripts/staging/target.ts`, getest in `src/test/staging-target.test.ts`) en de staging-app weigert te starten als de sleutel ook live werkt (`scripts/staging/app.ts`).

Live database: migraties t/m 0060 toegepast (57 tabellen bij laatste meting). Staging: t/m 0095 via voorstellen.

Blokkade: de gedeelde database is gepauzeerd. Hervatten is een wijziging aan een beschermde omgeving en is niet gedaan; ingelogde schermen in preview zijn daardoor nu niet te tonen.
