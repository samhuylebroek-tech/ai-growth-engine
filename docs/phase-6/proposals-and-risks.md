# Fase 6 — voorstellen databasewijzigingen en restrisico's (8 dec 2026)

Niets hieronder is uitgevoerd op de gedeelde database. Proefruns gebeurden op staging in één transactie die altijd terugdraait (`scripts/staging/try-proposal.ts`); migratieregister bleef 57.

## CI op exact commit b86f119
GitHub HEAD = lokaal HEAD = `b86f1196a69f`, PR #1. Workflow "Validate pull request": success — Secret scan ✔, Dependency audit ✔, Production build ✔, Unit tests ✔, ESLint ✔.

## Voorstel 0099 — CRM-telefoonnummer (kritiek)
- Migratie: `docs/proposals/0099_lead_contact_phone_protection.sql` (vervangt alleen `submit_public_lead`; tak die een leeg telefoonnummer van een bestaand contact vulde is geschrapt).
- Impact: geen tabel-, rij- of rechtwijziging. Nieuwe contacten krijgen nog steeds het opgegeven nummer; bestaande contacten worden nooit meer door een anonieme aanvraag gewijzigd. Elke aanvraag bewaart haar eigen nummer in `lead_submissions`. Eigenaars zien nieuwe nummers dus in de aanvraag, niet automatisch op de contactkaart. Functiehandtekening en rechten (anon/authenticated EXECUTE) ongewijzigd, app-code hoeft niet mee.
- Verificatie: `bun scripts/staging/try-proposal.ts docs/proposals/0099_lead_contact_phone_protection.sql tests/proposals/0099_lead_contact_phone_protection.test.sql` → PASS 13/13 (leeg blijft leeg, gevuld blijft ongewijzigd, burst van 3, geen duplicaat, eigen snapshot). Na live goedkeuring: zelfde assertions, plus een handmatige aanvraag via een testformulier op staging.
- Rollback: `docs/proposals/rollback/0099_rollback.sql` — de functie uit 0069 herinstalleren; herstelt ook de kwetsbaarheid, dus alleen bij een storing in aanvraagverwerking. Geen data te herstellen.

## Voorstel 0100 — leesrechten rate_limit_policies
- Migratie: `docs/proposals/0100_rate_limit_policies_least_privilege.sql` — policy `USING (true)` weg, SELECT van anon/authenticated ingetrokken, RLS aan.
- Impact: de app leest de tabel nergens (alleen gegenereerde types); de limietfuncties zijn SECURITY DEFINER en lezen als eigenaar. Gebruikers merken niets.
- Verificatie: proefrun PASS 7/7 (geen SELECT voor anon/authenticated, geen policy, RLS aan, directe lezing geweigerd, 14 regels intact, `consume_rate_limit` blijft uitvoerbaar).
- Rollback: `docs/proposals/rollback/0100_rollback.sql`.

## Restrisico websiteanalyse
Bestaand: ingelogde editor, actief abonnement, limiet vóór ophalen, `fetchPublicPage` met DNS-controle tegen interne adressen, redirects alleen op dezelfde host, geen https→http, maximale grootte; inhoud gaat via `quoteUntrusted` en feiten zijn onbevestigd.
Rest: een editor kan elke publieke site laten ophalen (verkeer vanaf onze servers, ongewenste derden-inhoud in onbevestigde feiten).
Oplossing (code, geen database): (1) alleen het geregistreerde websitedomein van de werkruimte of subdomeinen ervan toestaan, andere domeinen pas na expliciete bevestiging dat het de eigen site is; (2) per werkruimte max. één nieuw domein per dag; (3) bron-URL tonen bij elk feit (bestaat al).
Regressietests: same-site toegestaan (`www.`/subdomein), ander domein geweigerd, look-alike (`voorbeeld.be.evil.com`) geweigerd, IP-adres/localhost blijft geweigerd (bestaand in `public-fetch.test.ts`), redirect naar ander domein geweigerd (bestaand), weigering verbruikt geen credits.

## Restrisico gedeelde fotolinks
`preview-gallery` maakt ondertekende links met 3600 s geldigheid. Na intrekken van toegang of verwijderen blijft een gekopieerde link tot ~1 uur werken; ondertekende links zijn niet intrekbaar.
Oplossing: (1) geldigheid naar 300 s en verversen bij weergave; (2) bij verwijderen het object echt uit opslag halen (link werkt dan direct niet meer); (3) voor gevoelige bestanden een server-functie die per verzoek de toegang via RLS controleert en het bestand doorstreamt (geen herbruikbare link).
Regressietests: gevraagde geldigheid ≤ 300 s; na verwijderen geeft de link 4xx; een gebruiker zonder werkruimtetoegang krijgt geen link (bestaande opslag-RLS); doorstreamfunctie weigert na intrekken.

## Restrisico kiesbare AI-reviewer
De aanvrager kiest welke specialist een resultaat beoordeelt. Gevolg: minder onafhankelijke beoordeling, mogelijk "zelfbevestiging". Beperkt doordat de beoordeling alleen advies is, binnen de eigen werkruimte, gemeterd, als privéresultaat opgeslagen, en niets zonder menselijke goedkeuring extern uitvoert. Geen cross-tenant- of kostenomzeiling. Mogelijke latere maatregel: reviewer vast laten bepalen per specialist (niet dezelfde als de auteur). Status: geaccepteerd restrisico, bevinding blijft zichtbaar.

## Geblokkeerde praktijktests
- Volledige ingelogde klantreizen en interactieve Nova-tests (vijf sectoren): geen bruikbare QA-inloggegevens; herstel vereist een afgeschermde testmailbox (bevestigd: nog niet aanwezig). Geen herstelmails, geen directe accountwijzigingen.
- Externe integratietests: geen geautoriseerde testaccounts bij klantdiensten.
