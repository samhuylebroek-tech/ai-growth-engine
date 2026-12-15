# Routes en redesignbeslissing

Legenda beslissing: **H** opnieuw ontwerpen · **S** samenvoegen · **E** expertzone · **B** behouden (inhoud herzien) · **U** uit het zicht, adres blijft werken.
Doelstructuur: Vandaag · Groeiplan · Klanten · Resultaten · Instellingen · Help.

## Publiek
| Route | Doel | Beslissing | Bewijs |
| --- | --- | --- | --- |
| `/` | Website/landingspagina | H — commerciële site met waarde, voorbeelden per branche, vertrouwen | screenshots home-* |
| `/pricing` | Prijzen (placeholderprijzen) | H — echte plannen na jouw prijskeuze | pricing-* |
| `/auth` | Inloggen/registreren | H | auth-* |
| `/reset-password` | Wachtwoordherstel | H; hydratatiefout gezien bij eerste desktopbezoek | reset-password-* |
| `/enquire/$formKey` | Publiek aanvraagformulier | H — werkt live niet (0093 ontbreekt live) | enquire_demo-* |
| `/invite/$token` | Uitnodiging accepteren | H (Instellingen › Team) | code |
| `/api/public/payments/webhook` | Stripe-webhook (ondertekend) | B | code |

## Ingelogd
| Route | Beslissing | Doelplek |
| --- | --- | --- |
| `/app` (campagnestart) | S | Vandaag |
| `/app/overview` | H | Vandaag |
| `/app/approvals` | S | Vandaag (goedkeuringen) |
| `/app/notifications` | S | Vandaag + Instellingen › Meldingen |
| `/app/growth-officer` | H | Nova (overal + Vandaag) |
| `/app/onboarding` | H | Eerste bezoek, 3 minuten |
| `/app/goals` | S | Groeiplan › Strategie |
| `/app/opportunities` | S | Groeiplan › Strategie |
| `/app/campaigns` | H | Groeiplan › Campagnes + tijdlijn |
| `/app/content` | H | Groeiplan › Content |
| `/app/tasks` | S | Groeiplan › Taken |
| `/app/projects` | E | Expertzone |
| `/app/seo` | S | Groeiplan › Vindbaarheid |
| `/app/competitors` | S | Groeiplan › Strategie (concurrentie) |
| `/app/experiments` | E | Expertzone |
| `/app/leads` | H | Klanten › Aanvragen |
| `/app/pipeline` | H | Klanten › Verkopen |
| `/app/performance`, `/app/performance/$metricId` | S | Resultaten |
| `/app/revenue` | S | Resultaten |
| `/app/economics` | S | Resultaten (rendement) |
| `/app/costs` | S | Resultaten (kosten) |
| `/app/reports` | S | Resultaten (rapporten) |
| `/app/intelligence` | S | Resultaten › Inzichten |
| `/app/business` | H | Instellingen › Bedrijf |
| `/app/documents` | S | Instellingen › Bedrijf (bronnen) |
| `/app/profile` | H | Instellingen › Mijn account |
| `/app/integrations`, `/app/integrations/google` | H | Instellingen › Koppelingen |
| `/app/organization` | H | Instellingen › Team en bedrijven |
| `/app/billing` | H | Instellingen › Abonnement en facturatie |
| `/app/settings` | H | Instellingen (privacy, taal, meldingen) |
| `/app/test-guide` | U | Alleen intern/testers |
| `/app/agents`, `/app/modules`, `/app/actions`, `/app/activity`, `/app/improvements` | E | Expertzone |
| `/admin` | B | Platformbeheer (alleen eigenaar) |

Ingelogde schermafbeeldingen: geblokkeerd (zie 01 en 09). Ongeautoriseerd bezoek aan `/app/overview` stuurt correct door naar `/auth?redirect=…` (getest op 3 formaten).
