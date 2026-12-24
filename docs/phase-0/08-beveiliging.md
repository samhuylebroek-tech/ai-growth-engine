# Beveiliging — nulmeting

## Open scanbevindingen (deep scan)
| Niveau | ID | Bevinding | Oplossing |
| --- | --- | --- | --- |
| Fout | lov_finding_36461129a891bb1c | Uploaden zonder actief abonnement | Voorstel 0094 (alleen staging) |
| Fout | lov_finding_5cd133c62db0ab67 | Genodigden nemen betaalde plaatsen na proef | 0094 |
| Fout | lov_finding_a0700737714bf145 | Documenten na einde abonnement | 0094 |
| Waarschuwing | lov_finding_0a14c568007ebadc, lov_finding_cdf68050d5960ae8 | Websitescan op gekozen adressen | Beperkt door DNS-adrescontrole + rate limits; restrisico DNS-rebinding |
| Waarschuwing | lov_finding_31e07cbbefd73d59 | Concurrentie-URL laat server ophalen | idem |

## Bewijs deze ronde
- Staging: 60/60 SQL-suites geslaagd, alles teruggedraaid (rijen voor/na gelijk: 8 gebruikers, 3 organisaties, 4 werkruimtes).
- Staging-schema: RLS op elke tabel, geen SECURITY DEFINER zonder search_path; één auth-trigger (`on_auth_user_created`).
- Afhankelijkheden (productie): 1 hoge kwetsbaarheid (`ws`) → opgelost met pakketoverschrijving naar ≥8.23; `bun audit --production --audit-level=high` nu schoon. Overige (dev-only) meldingen: cross-spawn, esbuild, fast-xml-parser (direct, moderate), minimatch.
- Niet uitgevoerd: externe pentest, live RLS-test (database gepauzeerd).
