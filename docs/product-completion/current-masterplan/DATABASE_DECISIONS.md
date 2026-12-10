# Afzonderlijke databasebesluiten — gelezen, niet uitgevoerd

De nieuwe masterplanopdracht geeft geen toestemming voor uitvoering van 0099–0103, ook niet voor een heruitvoering op staging. Dit dossier verandert geen SQL. Alle bestaande afzonderlijke rollbacks blijven behouden.

| Voorstel | Gelezen werking en afhankelijkheden | Impact / verificatie na toestemming | Rollback en restrisico |
|---|---|---|---|
| 0099 | Vervangt submit_public_lead; leadform/session/contact/submission/audit-tabellen moeten bestaan. Publiek resultaat blijft boolean; bestaande contactdetails worden niet meer gevuld/gewijzigd. Advisory lock per workspace + genormaliseerde e-mail, plus form-rowlock. Nieuwe contacten krijgen wel de ingevoerde telefoon; aanvraag bewaart eigen snapshot. | Controleer gevuld én leeg bestaand telefoonveld, nieuwe/archived/duplicate contacten, meerdere formulieren gelijktijdig, identieke/gevarieerde request key, toestemming en scope. Bestaande SQL-test aanwezig; deze ronde niet uitgevoerd. | `rollback/0099_rollback.sql` herstelt de vorige functie en heropent het telefoonrisico; geen opgeslagen aanvraaghistoriek corrigeren zonder apart besluit. |
| 0100 | Verwijdert letterlijk-true leespolicy en directe privileges van publieke/anonieme/aangemelde rollen op rate_limit_policies; SECURITY DEFINER-lezers houden hun eigenaarstoegang. | Controleer weigering directe SELECT én werkende interne limietfuncties/triggers; geen onverwachte appselecties. Bestaande SQL-test aanwezig. Actuele Cloud-policy nog true. | `rollback/0100_rollback.sql` herstelt brede aangemelde leesrechten en heropent bevinding. |
| 0101 | Vervangt storage.objects DELETE-policy voor execution-files: uploader óf werkruimteadmin, altijd met document_path_access. Verandert geen download/SELECT-recht. | Test eigen/buitenlandse uploader, admin/member/viewer, andere workspace/bucket, verwijderen nota én bestand, download na intrekking/verwijdering. Bestaande SQL-test aanwezig; volledige fotobrowserflow niet bewezen. | `rollback/0101_rollback.sql` herstelt uploader-only; reeds verwijderde bestanden worden NIET hersteld. Eerst afzonderlijk backup-/herstelbesluit voor daadwerkelijke verwijdering. |
| 0102 | Voegt private verwijderverzoeken en gebeurtenissen toe, rolgecontroleerde request/cancel/review-functies en de bevestigde 90-dagenretentie. Review vraagt Platform Owner + MFA. | Test eigenaar/sole-owner/weigeringen, scope, idempotentie, annuleren, exacte 90-dagendatum en audit. Dit sluit geen account en verwijdert geen klantdata. Status completed is geen hier geïmplementeerde uitvoerprocedure. | `rollback/0102_rollback.sql` DROPT verzoeken/geschiedenis; historiek gaat verloren tenzij eerst apart veilig geëxporteerd. Geen veilige routine-rollback na gebruik zonder dit besluit. |
| 0103 | Trigger weigert wijzigingen aan bestaande verified-fact-kernvelden en vereist snapshot bij dezelfde concurrent/workspace. | Test snapshot ontbreekt/vreemd, immutable inhoud en reviewwijziging, oude records en code-mitigatie. Snapshotbestaan bewijst op zichzelf niet dat de uitspraak inhoudelijk door die pagina wordt ondersteund: semantische/evidentiecontrole blijft apart. | `rollback/0103_rollback.sql` verwijdert trigger/functie en heropent handmatige verified-facts. |

## Procedure — uitsluitend na een afzonderlijk besluit

1. Bevestig doelomgeving, aanwezige schema-afhankelijkheden en het exact goedgekeurde SQL-bestand.
2. Controleer de huidige definitie/policies/records zonder klantgegevens te exporteren. Leg objectdefinities en hashes vast.
3. Laat alleen toegestane geïsoleerde tests draaien, met bestaande gemarkeerde QA-fixtures, geen auth-mutaties. Geen nieuwe uitvoering nu.
4. Test functioneel, privileges, org/workspace-isolatie, concurrency en failure/retry; een SQL-suite vervangt geen browser-/provideracceptatie.
5. Pas uitsluitend het individueel goedgekeurde voorstel toe via de toegestane doelprocedure. Gebruik nooit de live-migratietool voor staging.
6. Controleer resultaat en beslis expliciet over eventuele rollback. Bij 0101 niet omkeerbare bestandsverwijdering; bij 0102 verlies verzoekhistoriek voorkomen. Een rollback kan een beveiligingslek heropenen.

Historische stagingresultaten staan in eerdere rapporten. Deze ronde zijn alleen SQL/rollbackbron, testbestanden en de aanwezigheid van het stagingvoorstellogboek gelezen; geen nieuwe migratie of SQL-regressie.
