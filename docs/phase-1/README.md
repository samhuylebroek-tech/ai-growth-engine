# Fase 1 — Wijzigingsvoorstellen databasestappen 0061–0095

Status: dossiers klaar; **niets toegepast op de gedeelde database** (die staat gepauzeerd en is beschermd).
Gegenereerd uit de SQL zelf met `bun scripts/staging/proposal-dossier.ts` (leest alleen bestanden).

## Bewijs
- 36 dossiers in `stappen/` (0061–0095 plus deelstap 0088a), elk met doel, wijzigingen, risico's, controles en terugdraaiplan.
- Staging (`ops_staging.applied_proposals`, alleen gelezen): 0057–0095 staan er al op; 0088a niet (is een deelverzameling van 0088). Staging-SQL-tests fase 0: 60/60 geslaagd.

## Overzicht
Zie [stappen/_index.md](stappen/_index.md). Samengevat: 9× laag, 26× middel, 1× hoog (0088: verwijdert/wijzigt rijen en opslagregels).
Geen enkele stap gebruikt de sleutelkluis of plant terugkerende taken; geen stap verwijdert tabellen of kolommen.

## Aanbevolen volgorde in pakketten (elk pakket = aparte goedkeuring)
1. **Veiligheid eerst:** 0090 (limieten), 0094 (actief abonnement) — sluit de 3 ernstige en 3 waarschuwingen uit de scan. 0088a kan los als 0088 nog niet mag.
2. **Uitvoering:** 0061–0066 in volgorde.
3. **Meerdere bedrijven:** 0067 (apart committen: enumwaarde) → 0068 → 0069 → 0070 → 0087.
4. **Sturing en bewijs:** 0071–0086, 0089 in nummervolgorde.
5. **Hardening:** 0088 (hoog risico: eerst export van geraakte rijen).
6. **Commercieel:** 0091, 0092, 0093 (opent een smalle ingang voor bezoekers), 0095 (Stripe testmodus).

## Algemeen terugdraaiprincipe
Terugdraaien gebeurt altijd als nieuwe migratie, nooit door bestanden te verwijderen. Vervangen functies krijgen hun vorige tekst terug uit de genoemde eerdere migratie of het eerdere voorstel. Data in nieuwe tabellen eerst exporteren. Enumwaarden (0067) blijven staan.

## Beperkingen
- Risiconiveaus komen uit vaste regels over de SQL; geen proefdraai op een kopie van de gedeelde data mogelijk zolang die gepauzeerd is.
- Terugdraaiscripts zijn niet uitgevoerd; ze moeten per pakket eerst op staging getest worden.
