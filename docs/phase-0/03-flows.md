# Gebruikersflows — bewezen status

Status: **E2E** ingelogd in browser getest · **DB** via SQL op staging getest · **Unit** alleen unit/mock · **Live nee** werkt niet op de gedeelde database.

| Flow | Status | Bewijs / gat |
| --- | --- | --- |
| Registreren → bevestigen → inloggen | Unit; UI-registratie op staging gaf HTTP 429 (e-maillimiet) | Ingelogde E2E ontbreekt |
| Eerste bezoek → onboarding → doel → 90/180-dagenplan | Unit + restaurantreis E2E (staging, eerdere ronde) | Fitness/SaaS/webshop/lokaal niet |
| Groeiplan → campagne → content → taken → goedkeuring | Unit/mock; atomaire RPC's DB-getest | Ingelogde persistentie niet geverifieerd |
| Campagnetijdlijn: stap toevoegen/verplaatsen, feedback | Unit | Planning only; geen publicatie |
| Content preview, feedback, upload (≤10 MB) | Unit | Upload alleen campagnegekoppeld |
| Publieke aanvraag → CRM → deal → verkoop | DB 24/24 (staging) | **Live nee** (0093); browser-E2E ontbreekt |
| Resultaten: handmatige CSV-metingen | Unit + DB | Geen echte bronkoppeling live |
| Abonnement Stripe test: inschrijven, upgrade, opzeggen | DB/Stripe-test 8/8 (staging) | **Live nee** (0095); downgrade, mislukte betaling, heractivering niet getest |
| Team uitnodigen / rollen | Unit + RLS-tests | Ingelogde E2E ontbreekt |
| Koppeling GA4/Search Console/HubSpot | Code + staging | **Live nee** (sleutelkluis uit) |
| Externe publicatie/advertentie | Bestaat niet (simulatie) | — |
