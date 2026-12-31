# Plan: de drie open punten sluiten

## 1. Gegevensbronnen echt laten koppelen (Stripe, HubSpot, Google)

Wat je merkt: een beheerder kan een bron koppelen, de status wordt "Gekoppeld", en gegevens kunnen worden ingelezen. Ontkoppelen wist de sleutel definitief.

Stappen:
1. Databasewijziging ter goedkeuring voorleggen: de sleutelopslag die nu bewust uitstaat, wordt aangezet. Sleutels worden versleuteld bewaard en zijn nooit leesbaar vanuit de browser.
2. Na goedkeuring toepassen en controleren dat alleen de app-server sleutels kan bewaren of lezen, en alleen voor een beheerder van dat bedrijf.
3. Stripe en HubSpot testen met een alleen-lezen testsleutel: koppelen, status, inlezen, ontkoppelen, en een foute sleutel die netjes wordt geweigerd.
4. Google (Analytics en Search Console): hiervoor zijn eenmalig Google-inloggegevens van jou nodig. Ik vraag ze via het veilige invoerformulier en geef vooraf de exacte stappen. Tot die er zijn toont Google "Niet geconfigureerd" in plaats van een knop die mislukt.
5. De schermtekst en foutmeldingen in NL/EN/FR nalopen.

## 2. Aanvraagformulieren aanzetten met 5 aanvragen per bezoeker per uur

Wat je merkt: een bedrijf kan een aanvraagformulier aanzetten en delen; een bezoeker die meer dan 5 keer per uur verstuurt, krijgt een duidelijke melding om later terug te komen.

Stappen:
1. Databasewijziging ter goedkeuring voorleggen: limiet van 5 per bezoeker per uur, naast de bestaande limiet per formulier (30 per uur, 100 per dag).
2. De formulieren alleen via de app-server laten lopen, zodat niemand de limiet kan omzeilen door de app over te slaan.
3. Een bezoeker herkennen zonder zijn adres te bewaren: alleen een onomkeerbare afdruk, die na een dag vervalt.
4. De blokkade "alleen in de testomgeving" opheffen, zodat het op de live site werkt.
5. Testen: 5 aanvragen slagen, de 6e wordt geweigerd, een andere bezoeker kan nog wel, en na een uur kan het opnieuw.
6. De privacyverklaring aanvullen met één zin over deze afdruk (NL/EN/FR).

## 3. Wijzigingen op GitHub en de automatische controle

1. Dit plan goedkeuren neemt de wijzigingen over in het project; daarna gaan ze vanzelf naar GitHub.
2. Ik controleer de synchronisatie en elke controle afzonderlijk.
3. Wat faalt, herstel ik meteen en ik controleer opnieuw tot alles groen is.

## Wat ik niet doe

Niet publiceren, geen echte betalingen aanzetten, geen e-mails versturen, geen echte klantgegevens inlezen.

## Technische details

- Punt 1: nieuw voorstel `0108_connector_vault.sql` (+rollback) herstelt `store_/read_/disconnect_connector_credential_verified` uit voorstel 0059 met `vault.create_secret` / `vault.decrypted_secrets`; `supabase_vault` is al geïnstalleerd en de tabellen `connector_connections` / `connector_credentials` bestaan al. Functies blijven SECURITY DEFINER met vast zoekpad, serverbewijs (`verify_ai_accounting`) en rolcontrole; EXECUTE alleen voor `authenticated`. Geen wijziging aan `src/lib/integrations.functions.ts` nodig behalve de Google-status; secrets `GOOGLE_OAUTH_CLIENT_ID` / `GOOGLE_OAUTH_CLIENT_SECRET` ontbreken vandaag.
- Punt 2: nieuw voorstel `0109_lead_visitor_limit.sql` (+rollback): kolom `visitor_hash` op `lead_sessions`, index `(visitor_hash, created_at)`, `open_lead_session` en `submit_public_lead` krijgen `_visitor` en `_proof`, weigeren zonder geldig serverbewijs en bij ≥5 sessies per afdruk per uur met `lead_limited`. De afdruk is een HMAC van het bezoekersadres met een serversleutel en de datum. `leadRuntimeAllowed` laat ook productie toe wanneer de omgeving geen problemen meldt. Tests in `lead-functions.test.ts`, `lead-contract.test.ts` en een SQL-suite.
- Punt 3: `bun scripts/ci/github-status.ts` leest de status; de huidige bewerkingstak bestaat niet op GitHub, PR #1 staat op `product/operating-system-experience-blueprint`.
- Daarna: `bunx vitest run`, `tests/sql/rls_isolation.sql`, formatter, lint en bouwcontrole.
