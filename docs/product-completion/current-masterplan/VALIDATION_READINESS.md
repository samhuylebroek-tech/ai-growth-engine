# Voorbereiding echte productvalidatie — 10 dec 2026

Niets uitgevoerd aan database, DNS, mailbox, provider, productie of PR. Bijlagen: `MIGRATION_REVIEW.md` (volledige SQL + rollback), `DATABASE_DECISIONS.md`, `MAIL_AND_DOMAIN.md`, `scripts/staging/e2e/commercial_journeys.py`.

## 1. GitHub
Commit 60ab43e: gesynchroniseerd, vijf controles groen. Huidige kop bf99bd7 (alleen takenlijst): secret scan, ESLint, dependency audit, unit tests, production build = success. PR #1 open naar main, niet gemerged.

## 2. Acht QA-accounts toegankelijk maken (onderzoek)
Bestaan op geïsoleerde staging (8 gemarkeerd, 8 bevestigd); wachtwoorden zijn na sandboxherstart verloren. `seed-users.ts` zou wachtwoorden direct in `auth.users` herschrijven → **verboden, niet gebruiken**.

| Optie | Wijzigt auth-gegevens direct? | Mail nodig? | Oordeel |
|---|---|---|---|
| A. Herstellink via de officiële auth-beheer-API van **staging** (link genereren zonder verzending), wachtwoord daarna zelf instellen via `/reset-password` | Nee — standaard herstelflow, auditspoor van de provider | Nee | **Aanbevolen**, veiligste |
| B. Normale "wachtwoord vergeten" + afgeschermde testmailbox op staging | Nee | Ja (opvang, zie §3) | Goed, na §3 |
| C. Nieuwe QA-accounts via normale registratie + bevestigingsmail | Nee | Ja | Alleen als A/B niet kan |
| D. Wachtwoord-hash zetten / autoconfirm / sessie aanmaken | Ja | — | Afgewezen |

Optie A vereist de beheersleutel van het **staging**-project, door de eigenaar tijdelijk aangeleverd als omgevingsvariabele (nooit in chat of repo); wachtwoorden blijven alleen in een lokale `.env` buiten git.

## 3. Geïsoleerde mailopvang staging
Aanbevolen: staging-auth SMTP naar een vangmailbox (Mailtrap Sandbox, of Mailpit op een eigen afgeschermde host). Vangt bevestiging én herstel, verstuurt niets naar echte ontvangers. Eerdere Ethereal-poging leverde niets af; niet opnieuw gebruiken. Nodig van eigenaar: SMTP-host/poort/gebruiker/wachtwoord van de vangbox, ingesteld op **staging** (`tvfbvzytjpizqwixkecx`) alleen.

## 4. upnova.be en transactionele mail (voorbereid, niet uitgevoerd)
Huidige status e-maildomein: `not_started`; webdomein niet gekoppeld.
1. Website: Project Settings → Domains → Connect `upnova.be` en `www.upnova.be`; Lovable toont de exacte A/TXT-waarden — die bij one.com invullen (geen waarden uit het hoofd).
2. Transactionele mail: Lovable managed mail via subdomein `notify.upnova.be` (NS-delegatie; waarden verschijnen in More → Emails). Afzender `noreply@upnova.be`-stijl; antwoordadres `support@upnova.be`.
3. Mailboxen info@/support@ (ontvangen) zijn los daarvan: mailhosting bij one.com op het hoofddomein (MX), geen conflict met `notify.`.
4. Daarna: auth-templates (bevestiging, herstel, uitnodiging) in Upnova-huisstijl, NL/FR/EN.
Controleer dat one.com NS-records op een subdomein toestaat; anders DNS naar een provider die dat wel doet.

## 5. Migraties 0099–0103
Volledig in `MIGRATION_REVIEW.md`. Alle vijf staging-groen, geen uitgevoerd. Ernst: 0099 en 0100 **kritiek** (open scanbevindingen), 0101/0103 middel, 0102 vereist voor privacyrechten. Onomkeerbaar: 0101 (verwijderde bestanden), 0102-rollback (verliest verzoekhistoriek).

## 6. Benodigde externe testaccounts per integratie
| Integratie | Exact nodig | Status |
|---|---|---|
| Google Search Console | Al gekoppeld (alleen lezen, `sc-domain:foodloapp.com`); voor in-app: eigen Google OAuth-client (client-ID/secret, redirect `https://upnova.be/...` + staging-URL) | Accounttoegang bewezen |
| GA4 | Test-property-ID + Google-account met Viewer-rol; zelfde OAuth-client | Ontbreekt |
| Stripe | Sandbox aanwezig; voor live: live keys + webhook-secret (aparte toestemming) | Test OK |
| HubSpot | Developer-testportaal + private-app-token (scopes contacts/deals read) | Ontbreekt |
| Google Ads | Testmanageraccount + developer token + klant-ID | Ontbreekt |
| Meta (FB/IG) | Business-testaccount, app-ID/secret, test-pagina | Ontbreekt |
| LinkedIn | Developer-app + testpagina | Ontbreekt |
| E-mailmarketing (bv. Mailchimp/Brevo) | Keuze dienst + test-API-sleutel + testlijst | Ontbreekt, keuze nodig |
| WordPress | Test-URL + applicatiewachtwoord van een testgebruiker | Ontbreekt |
Alle sleutels via Project Settings → Secrets, nooit in chat.

## 7. Vijf commerciële E2E-tests (klaar om te starten)
`scripts/staging/e2e/commercial_journeys.py`: horeca, fitness, schoonheid, B2B, webshop; desktop 1280 + mobiel 390; aanmelden, vijf kernschermen per sector, geen paginafouten/overflow. Weigert live/preview-host, leest credentials alleen uit omgevingsvariabelen, blokkeert Stripe, schrijft niets. Configcheck nu: **GEBLOKKEERD** (geen staging-URL/QA-toegang). Nog **niet** uitgevoerd; uitbreiding met opslaan/teruglezen volgt pas na eerste geslaagde run.

## 8. Beslissingen nodig van de opdrachtgever
1. Optie A (herstellink via staging-beheer-API) goedkeuren en de staging-beheersleutel tijdelijk aanleveren — of optie B kiezen.
2. Vangmailbox kiezen (Mailtrap of Mailpit) en SMTP-gegevens voor staging aanleveren.
3. Domein `upnova.be` koppelen en `notify.upnova.be` voor managed mail goedkeuren; bevestigen dat one.com NS-records ondersteunt.
4. Per migratie 0099–0103 afzonderlijk: uitvoeren ja/nee (aanbevolen eerst 0099 en 0100).
5. Extern bereikbare staging-URL voor de E2E-tests vrijgeven.
6. Welke integraties eerst (aanbevolen: GA4, HubSpot, WordPress) en welke e-mailmarketingdienst.
7. Merge van PR #1 en publicatie: blijven geblokkeerd tot na geslaagde E2E.
