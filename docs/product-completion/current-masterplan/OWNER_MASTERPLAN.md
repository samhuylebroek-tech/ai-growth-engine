# UPNOVA — MASTERPLAN VOOR VOLLEDIGE PRODUCTAFBOUW EN LANCERING

**Product:** Upnova  
**Domein:** upnova.be  
**AI-assistent:** Nova  
**Juridische aanbieder:** Mona  
**Repository:** Bestaande repository  
**Startpunt:** Actuele repositorystatus, met als laatst gerapporteerde ontwikkelcommits 1ef9cde, a96a0c6 en 435b114.  
**Taal:** Nederlands, Frans en Engels.  
**Doel:** Een volledig functionerend, veilig, toegankelijk en commercieel verkoopbaar SaaS-platform.

---

# DEEL 1 — DE OPDRACHT

## 1.1 Wat we willen realiseren

Upnova moet een intelligent digitaal groeiplatform worden waarmee ondernemers hun volledige commerciële groeiproces kunnen beheren.

Een klant moet met Upnova kunnen:

1. Zijn bedrijf registreren.
2. Zijn bedrijfsprofiel opbouwen.
3. Zijn website laten analyseren.
4. Zijn markt en concurrenten onderzoeken.
5. Zijn doelgroep begrijpen.
6. Groeikansen identificeren.
7. Met Nova een strategie ontwikkelen.
8. Een 90- en 180-dagenplan maken.
9. Marketingcampagnes voorbereiden.
10. Content ontwikkelen.
11. Content laten goedkeuren en plannen.
12. Leads verzamelen.
13. Leads beheren in het CRM.
14. Klanten opvolgen.
15. Verkoopkansen beheren.
16. Automatiseringen gebruiken.
17. Integraties verbinden.
18. Resultaten meten.
19. Rapporten genereren.
20. De groeistrategie continu verbeteren.

Nova moet dit volledige proces intelligent ondersteunen.

Upnova mag niet aanvoelen als een verzameling losse tools. Het moet één samenhangend bedrijfsplatform zijn.

## 1.2 Het belangrijkste commerciële doel

De eerste belangrijke oplevering is een volledig functionerend platform waarmee vijf echte testondernemingen hun volledige klantreis kunnen doorlopen.

De verplichte E2E-scenario's:

1. Restaurant.
2. Fitnessbedrijf.
3. B2B-softwarebedrijf.
4. Webshop.
5. Lokale dienstverlener.

De overige sectoren, waaronder kappers en schoonheid, moeten eveneens volwaardig ondersteund worden.

De publieke sectorpagina moet aansluiten op de werkelijke functionaliteiten van het product.

Geen fictieve klanten, resultaten, integraties of testimonials.

## 1.3 Wat geldt als een afgewerkt productonderdeel?

Gebruik consequent deze statussen:

- Geanalyseerd.
- Ontworpen.
- Geïmplementeerd.
- Unit getest.
- Integratietest geslaagd.
- Browser getest.
- End-to-end bewezen.
- Extern verbonden.
- Commercieel gevalideerd.

Een onderdeel mag pas als voltooid worden gerapporteerd wanneer het bijbehorende acceptatiecriterium is bewezen.

Een groene build betekent niet dat een feature werkt.

Een mock betekent niet dat een integratie bestaat.

Een bestaande pagina betekent niet dat de UX goed is.

---

# DEEL 2 — FASE 0: TECHNISCHE NULMETING

## Doel

Eerst de werkelijke actuele toestand vaststellen zonder bestaande functionaliteit te beschadigen.

## Uit te voeren werkzaamheden

Controleer:

### GitHub en codebasis
- Actuele branch.
- Actuele HEAD.
- Aanwezige commits.
- PR #1.
- GitHub CI.
- Openstaande wijzigingen.
- Buildstatus.
- TypeScript.
- Lint.
- Testdekking.
- Afhankelijkheden.
- Technische documentatie.

### Database
- Supabase-architectuur.
- Multi-tenancy.
- RLS.
- Authenticatie.
- Migratiehistoriek.
- Datamodellen.
- Relaties.
- Indexen.
- Triggers.
- Databasefuncties.
- Auditlogs.

### Applicatie
- Alle publieke routes.
- Alle ingelogde routes.
- Alle navigatieonderdelen.
- Alle bestaande features.
- Alle integraties.
- Alle Nova-functionaliteiten.
- Alle automatiseringen.
- Alle formulieren.
- Alle gebruikersflows.

### Testomgeving
- Beschikbare QA-accounts.
- Authenticatieconfiguratie.
- E-mailverificatie.
- Beschikbare geïsoleerde omgevingen.
- Beschikbare browserautomatisering.
- Mogelijkheid om desktop- en mobiele flows te testen.

## Verplicht resultaat

Maak een technisch productinventaris met:

| Onderdeel | Status | Bewijs | Volgende actie |
|---|---|---|---|
| Registratie | Vast te stellen | Browser/E2E | Herstellen indien nodig |
| Onboarding | Vast te stellen | E2E | Afwerken |
| Nova | Vast te stellen | Integratie/E2E | Afwerken |
| Content Studio | Gedeeltelijk gerapporteerd | Tests | Volledige acceptatie |
| CRM | Gedeeltelijk gerapporteerd | Tests | Volledige acceptatie |
| Automatiseringen | Vast te stellen | E2E | Afwerken |
| Integraties | Per provider vaststellen | API-tests | Afwerken |
| Rapportering | Vast te stellen | Data- en E2E-tests | Afwerken |

Geen fictieve status invullen.

Na deze nulmeting onmiddellijk doorgaan naar de volgende uitvoerbare fase.

---

# DEEL 3 — FASE 1: TOEGANG, AUTHENTICATIE EN VEILIGHEIDSFUNDAMENT

## Doel

Een nieuwe gebruiker moet zelfstandig toegang kunnen krijgen tot Upnova.

## 3.1 Registratie en authenticatie

Controleer en bouw volledig af:

- Registratie.
- E-mailbevestiging.
- Login.
- Uitloggen.
- Wachtwoord vergeten.
- Wachtwoord herstellen.
- Sessieherstel.
- Sessie-expiratie.
- Tweestapsverificatie.
- Accountbeveiliging.
- Gebruikersprofiel.
- Accountverwijdering.
- Toegangsrechten.

Test alle relevante foutscenario's.

## 3.2 QA-accounts

Onderzoek de acht bestaande stagingaccounts.

Probeer toegang te herstellen via bestaande ondersteunde authenticatieprocedures.

Voorkom:
- Handmatige databaseaanpassingen.
- Ongecontroleerde wachtwoordwijzigingen.
- Omzeilen van verificatie.
- Wijzigen van bestaande accounts zonder toestemming.

Onderzoek ook veilige alternatieven voor testaccounts.

## 3.3 E-mailinfrastructuur

Bereid de volledige transactie-e-mailarchitectuur voor.

Gewenste adressen:
- info@upnova.be.
- noreply@upnova.be.
- support@upnova.be.

Ondersteun:
- Registratiebevestigingen.
- Wachtwoordherstel.
- Beveiligingsmeldingen.
- Uitnodigingen.
- Teammeldingen.
- Goedkeuringsmeldingen.
- Systeemmeldingen.

Onderzoek ondersteuning voor Resend of Postmark.

Bereid:
- SMTP/API-configuratie.
- Veilige secrets.
- SPF.
- DKIM.
- DMARC.
- E-mailtemplates.
- Logging.
- Foutafhandeling.

**Geen DNS-, mailbox-, SMTP- of externe providerwijzigingen zonder afzonderlijke toestemming.**

## 3.4 Domein

Bereid de documentatie voor de koppeling van upnova.be bij one.com en Lovable voor.

Documenteer:
- Benodigde A-records.
- TXT-verificatie.
- www-configuratie.
- SSL.
- DNS-controle.
- E-mailauthenticatie.

Voer geen DNS-wijzigingen uit.

## 3.5 Databasevoorstellen 0099–0103

Onderzoek alle vijf voorstellen afzonderlijk.

Controleer:
- SQL.
- Afhankelijkheden.
- Impact.
- Rollback.
- Stagingvalidatie.
- Migratiehistoriek.
- Bestaande mitigaties.
- Resterende risico's.

Maak een afzonderlijk technisch beslissingsrapport.

**VERBOD:** voer geen migraties 0099–0103 uit zonder afzonderlijke expliciete toestemming van de opdrachtgever.

Ook geen andere wijzigingen aan gedeelde databases, productie of beschermde previewomgevingen.

---

# DEEL 4 — FASE 2: VOLLEDIGE ONBOARDING EN BEDRIJFSINTELLIGENTIE

## Doel

Upnova moet ieder bedrijf op een begrijpelijke en gestructureerde manier leren kennen.

## 4.1 Onboarding

Bouw een begeleide onboarding met:

- Bedrijfsnaam.
- Website.
- Sector.
- Locaties.
- Producten en diensten.
- Prijzen.
- Doelgroep.
- Bedrijfsdoelen.
- Huidige marketingkanalen.
- Concurrenten.
- Huidige uitdagingen.
- Beschikbaar marketingbudget.
- Gewenste resultaten.

Maak de onboarding:
- Stapsgewijs.
- Responsief.
- Begrijpelijk.
- Onderbreekbaar.
- Hervatbaar.
- Meertalig.

Vraag geen onnodige gegevens.

Geef contextuele uitleg bij technische begrippen.

## 4.2 Bedrijfsprofiel

Bouw een centraal bedrijfsprofiel met:

- Bedrijfsgegevens.
- Merkidentiteit.
- Tone of voice.
- Doelgroepen.
- Diensten.
- Producten.
- Prijzen.
- Locaties.
- Bedrijfsdoelen.
- Marketingkanalen.
- Concurrenten.
- Historische informatie.
- Documenten.
- Teamgegevens.

Ondersteun meerdere workspaces en meerdere locaties waar de bestaande architectuur dit toelaat.

## 4.3 Bedrijfskennis

Maak onderscheid tussen:

- Door gebruiker ingevoerde gegevens.
- Extern verzamelde gegevens.
- Gevalideerde gegevens.
- Historische gegevens.
- Geschatte gegevens.
- Ontbrekende gegevens.

Bewaar waar mogelijk:
- Bron.
- Datum.
- Actualiteit.
- Validatiestatus.
- Workspace.
- Eigenaar.

Verouderde gegevens mogen niet automatisch als actueel worden weergegeven.

---

# DEEL 5 — FASE 3: WEBSITE-, MARKT- EN CONCURRENTIEANALYSE

## 5.1 Websiteanalyse

Bouw een volledige analysefunctie.

Ondersteun:
- URL-invoer.
- Website ophalen.
- Pagina's ontdekken.
- Structuur analyseren.
- Content analyseren.
- SEO-signalen.
- Metadata.
- Interne links.
- Calls-to-action.
- Conversieproblemen.
- Mobiele bruikbaarheid.
- Technische problemen.
- Groeikansen.

Beveilig tegen:
- SSRF.
- DNS-rebinding.
- Private IP-adressen.
- Interne netwerktoegang.
- Redirectmisbruik.
- Onveilige URL's.
- Excessief resourcegebruik.

## 5.2 Marktanalyse

Onderzoek:
- Marktpositionering.
- Doelgroep.
- Marktontwikkelingen.
- Aanbod.
- Prijspositionering.
- Publiek beschikbare informatie.

Vermeld bronnen en actualiteit.

## 5.3 Concurrentieanalyse

Ondersteun:
- Concurrenten toevoegen.
- Concurrenten beheren.
- Positionering vergelijken.
- Diensten vergelijken.
- Prijzen vergelijken indien betrouwbaar beschikbaar.
- Online aanwezigheid vergelijken.
- Groeikansen identificeren.

Maak duidelijk onderscheid tussen feiten, vermoedens en hypotheses.

Een gewone gebruiker mag een concurrentieclaim niet rechtstreeks als geverifieerd feit kunnen vastleggen.

---

# DEEL 6 — FASE 4: NOVA ALS VOLLEDIGE AI GROWTH OFFICER

## Doel

Nova moet het centrale intelligente systeem van Upnova worden.

Geen gewone chatbot.

## 6.1 Contextarchitectuur

Nova moet relevante context kunnen gebruiken uit:

- Bedrijfsprofiel.
- Workspace.
- Bedrijfsdoelen.
- Producten en diensten.
- Doelgroepen.
- Websiteanalyse.
- Concurrentieanalyse.
- Marktanalyse.
- Strategie.
- Groeiplannen.
- Campagnes.
- Content.
- CRM.
- Leads.
- Klanten.
- Verkoop.
- Resultaten.
- Integraties.
- Teamactiviteiten.
- Taken.
- Eerdere gesprekken.

Gebruik alleen informatie waartoe de gebruiker en workspace toegang hebben.

Houd rekening met actualiteit en herkomst.

## 6.2 Nova-functionaliteiten

Nova moet kunnen:

1. Bedrijfsanalyses interpreteren.
2. Groeikansen identificeren.
3. Marketingproblemen herkennen.
4. Doelgroepen analyseren.
5. Concurrentiepositionering interpreteren.
6. Strategieën ontwikkelen.
7. 90-dagenplannen maken.
8. 180-dagenplannen maken.
9. Budgetscenario's ontwikkelen.
10. Campagnes voorstellen.
11. Content maken.
12. Taken voorstellen.
13. Leads analyseren.
14. CRM-inzichten geven.
15. Resultaten interpreteren.
16. Optimalisaties voorstellen.

## 6.3 Acties

Nova moet voorstellen kunnen omzetten in echte interne platformacties.

Voorbeelden:
- Maak een taak.
- Maak een campagneconcept.
- Maak een contentvoorstel.
- Plan een opvolging.
- Maak een rapport.
- Werk een strategievoorstel bij.

Iedere actie moet:
- Geautoriseerd zijn.
- Gevalideerd worden.
- Correct worden opgeslagen.
- Een duidelijke status hebben.
- Herleidbaar zijn.

Externe acties vereisen de toepasselijke goedkeuring.

## 6.4 UX van Nova

Ontwikkel:
- Overzichtelijke gespreksinterface.
- Contextuele suggesties.
- Snelle acties.
- Duidelijke voortgang.
- Herbruikbare resultaten.
- Bewerkbare voorstellen.
- Goede foutmeldingen.
- Gespreksgeschiedenis.
- Mobiele UX.

Onderzoek streaming antwoorden, spraakinvoer en snelle actieknoppen.

Implementeer deze alleen wanneer ze betrouwbaar binnen de bestaande architectuur passen.

## 6.5 Eerlijkheid

Nova moet onderscheid maken tussen:
- Feit.
- Gemeten gegeven.
- Berekening.
- Schatting.
- Hypothese.
- Aanbeveling.
- Ontbrekende informatie.

Geen verzonnen bronnen, cijfers of uitgevoerde acties.

---

# DEEL 7 — FASE 5: STRATEGIE EN GROEIPLANNEN

## 7.1 Strategie

Bouw een centrale strategiemodule.

Ondersteun:
- Bedrijfsdoelen.
- Groeidoelen.
- Doelgroepen.
- Positionering.
- Waardepropositie.
- Marketingkanalen.
- Concurrentievoordelen.
- Budgetten.
- KPI's.
- Prioriteiten.

## 7.2 Groeiplannen

Ondersteun:
- 90-dagenplan.
- 180-dagenplan.
- Maandelijkse doelstellingen.
- Wekelijkse acties.
- Verantwoordelijkheden.
- Deadlines.
- Budgetten.
- Meetmethoden.

Iedere voorgestelde actie moet uitvoerbaar zijn.

## 7.3 Strategie-uitvoering

Een strategie moet verbonden zijn met:
- Taken.
- Campagnes.
- Content.
- CRM.
- Resultaten.

Een plan mag geen statisch document blijven.

---

# DEEL 8 — FASE 6: TAKEN EN PROJECTMANAGEMENT

Bouw een volwaardig taakbeheersysteem.

Ondersteun:
- Taken.
- Subtaken.
- Prioriteiten.
- Deadlines.
- Verantwoordelijken.
- Statussen.
- Notities.
- Bijlagen.
- Herinneringen.
- Terugkerende taken.
- Activiteitenhistoriek.

Taken moeten gekoppeld kunnen worden aan:
- Strategie.
- Groeiplannen.
- Campagnes.
- Leads.
- Klanten.
- Automatiseringen.

Zorg voor correcte taakstatussen en veilige wijzigingen bij gelijktijdige bewerkingen.

---

# DEEL 9 — FASE 7: CONTENT STUDIO EN CONTENTKALENDER

## 9.1 Contentcreatie

Ondersteun:
- Socialmediaberichten.
- Advertentieteksten.
- E-mails.
- Nieuwsbrieven.
- Blogartikelen.
- SEO-content.
- Landingspaginateksten.
- Contentideeën.
- Variaties.
- Tone of voice.

## 9.2 Bewerking

Bouw:
- Bewerken.
- Opslaan.
- Dupliceren.
- Versievergelijking.
- Versieherstel.
- Goedkeuring.
- Afwijzing.
- Archiveren.
- Feedback.
- Historiek.

Bescherm tegen:
- Stilzwijgend overschrijven.
- Dubbele acties.
- Verlies van recente tekst.
- Conflicten bij gelijktijdige bewerkingen.

## 9.3 Contentkalender

De bestaande dag-, week- en maandweergave moet verder worden gevalideerd.

Ondersteun:
- Vandaag.
- Dag.
- Week.
- Maand.
- Statusfilters.
- Kanaalfilters.
- Campagnefilters.
- Verantwoordelijken.
- Contentdetails.
- Planning.
- Herplanning.

Onderzoek drag-and-drop als veilige verbetering.

## 9.4 Publicatiestatussen

Gebruik:
- Concept.
- Ter goedkeuring.
- Goedgekeurd.
- Gepland.
- Gepubliceerd.
- Mislukt.
- Geannuleerd.

Een concept is nooit gepubliceerd.

Een geplande publicatie is nooit automatisch succesvol gepubliceerd.

## 9.5 Publicatie

Bereid publicatie via officiële integraties voor.

Publiceer niets extern zonder de toepasselijke toestemming.

---

# DEEL 10 — FASE 8: CAMPAGNES EN MARKETINGUITVOERING

Bouw een volledige campagnemodule.

Ondersteun:
- Campagnedoelen.
- Doelgroepen.
- Kanalen.
- Budgetten.
- Tijdlijnen.
- Content.
- Calls-to-action.
- Landingspagina's.
- Verantwoordelijken.
- Goedkeuring.
- Uitvoering.
- Resultaten.

Maak onderscheid tussen:
- Concept.
- Goedgekeurd.
- Gepland.
- Actief.
- Gepauzeerd.
- Afgerond.
- Mislukt.
- Geannuleerd.

Onderzoek visuele campagnetijdlijnen en marketingfunnels.

Advertentiebudgetten mogen nooit zonder expliciete toestemming worden uitgegeven.

---

# DEEL 11 — FASE 9: CRM, LEADS EN SALES

## 11.1 CRM

Ondersteun:
- Contactpersonen.
- Bedrijven.
- Leads.
- Klanten.
- Tags.
- Contactgegevens.
- Bronnen.
- Statussen.
- Notities.
- Activiteiten.
- Historiek.
- Zoekfunctie.
- Filters.
- Import.
- Export.
- Duplicaatdetectie.

## 11.2 Leadgeneratie

Ondersteun:
- Contactformulieren.
- Leadformulieren.
- Aanvraagformulieren.
- Boekingsaanvragen waar passend.
- Webhooks.
- Websiteleadregistratie.

Beveilig tegen:
- Spam.
- Misbruik.
- Dubbele inzendingen.
- Onveilige payloads.

## 11.3 Leadopvolging

Nieuwe leads moeten waar geconfigureerd:
- In CRM terechtkomen.
- Een leadbron krijgen.
- Een status krijgen.
- Een verantwoordelijke krijgen.
- Een opvolgtaak krijgen.

## 11.4 Sales

Ondersteun:
- Verkoopkansen.
- Verkoopfasen.
- Dealwaarde.
- Verwachte afsluitdatum.
- Volgende actie.
- Opvolging.
- Gewonnen deals.
- Verloren deals.

Onderzoek een visuele Kanban-weergave.

## 11.5 Privacy

Respecteer GDPR, dataminimalisatie en toegangsrechten.

Voorkom onbedoelde overschrijving van bestaande klantgegevens.

---

# DEEL 12 — FASE 10: AUTOMATISERINGEN

Bouw een echte workflow-engine.

Niet uitsluitend een visuele configuratie-interface.

## Functionaliteit

- Triggers.
- Conditions.
- Actions.
- Delays.
- Sequenties.
- Goedkeuringen.
- Uitvoeringsstatus.
- Foutafhandeling.
- Retry.
- Idempotentie.
- Logging.
- Pauzeren.
- Hervatten.
- Stoppen.

## Voorbeelden

Nieuwe lead → CRM → opvolgtaak.

Nieuwe aanvraag → melding → verantwoordelijke.

Gewonnen verkoop → klantstatus bijwerken.

Nieuwe meetgegevens → Nova-analyse.

Inactieve lead → opvolgvoorstel.

## Veiligheid

Bescherm tegen:
- Workflowloops.
- Dubbele uitvoering.
- Onbedoelde verzendingen.
- Ongewenste externe acties.
- Onjuiste statusovergangen.
- Onbeperkte retries.

Bouw een duidelijke uitvoeringshistoriek.

Een workflow mag nooit succesvol worden genoemd als een actie mislukt is.

---

# DEEL 13 — FASE 11: INTEGRATIES

Bouw een echte integratielaag.

## 13.1 Google Search Console

- OAuth.
- Properties ophalen.
- Propertyselectie.
- Rechten.
- Zoekprestaties.
- Klikken.
- Vertoningen.
- CTR.
- Posities.
- Zoekopdrachten.
- Pagina's.
- Landen.
- Apparaten.
- Periodes.
- Synchronisatie.
- Rate limits.

Onderzoek de bestaande geverifieerde alleen-lezen API-toegang.

Die is niet hetzelfde als een volledige klant-OAuth-integratie.

## 13.2 Google Analytics 4

- OAuth.
- Accounts.
- Properties.
- Propertyselectie.
- Rapportgegevens.
- Sessies.
- Gebruikers.
- Conversies.
- Periodes.
- Synchronisatie.

## 13.3 Google Ads

- OAuth.
- Accounts.
- Campagnes.
- Advertentiegroepen.
- Kosten.
- Vertoningen.
- Klikken.
- Conversies.
- Rapportering.
- Campagnebeheer waar officieel toegestaan.

## 13.4 Meta

- Facebook.
- Instagram.
- OAuth.
- Pagina's.
- Accounts.
- Rechten.
- Organische prestaties waar ondersteund.
- Advertentieprestaties.
- Contentvoorbereiding.
- Publicatie waar toegestaan.

## 13.5 LinkedIn

- OAuth.
- Organisatieaccounts.
- Pagina-informatie.
- Campagnegegevens.
- Advertentieprestaties.
- Contentvoorbereiding.
- Publicatie waar toegestaan.

## 13.6 HubSpot

- OAuth.
- Contacten.
- Bedrijven.
- Deals.
- Leadgegevens.
- Eigenschappen.
- Dealstatussen.
- Import.
- Synchronisatie.
- Duplicaatdetectie.

## 13.7 Stripe als klantintegratie

Onderscheid strikt tussen:
- Upnova's eigen Stripe-billing.
- Stripe als databron van een klant.

Ondersteun waar beschikbaar:
- Betalingen.
- Omzet.
- Terugbetalingen.
- Klanten.
- Producten.
- Abonnementen.
- Facturen.
- Webhooks.

Behoud de bestaande Stripe-idempotencylogica.

Geen live-configuratiewijzigingen.

## 13.8 E-mailmarketing

Ondersteun:
- Mailchimp.
- Brevo.
- Klaviyo.
- ActiveCampaign.

Waar toegestaan:
- Contacten.
- Lijsten.
- Segmenten.
- Campagnes.
- Resultaten.
- Openingen.
- Klikken.
- Bounces.
- Afmeldingen.

Respecteer opt-in, uitschrijvingen en suppression lists.

## 13.9 WordPress

- Authenticatie.
- Pagina's.
- Berichten.
- Media.
- SEO-metadata.
- Concepten.
- Contentvoorbereiding.
- Publicatie na goedkeuring.

## 13.10 Zapier, Make en n8n

- Inkomende webhooks.
- Uitgaande events.
- Authenticatie.
- Handtekeningcontrole.
- Validatie.
- Retry.
- Idempotentie.
- Logging.
- Testfunctionaliteit.

Maak duidelijk onderscheid tussen native integraties en algemene webhookondersteuning.

## 13.11 Integratiestatussen

Gebruik:
- Niet geconfigureerd.
- Klaar om te verbinden.
- Verbinden.
- Verbonden.
- Synchroniseren.
- Synchronisatie voltooid.
- Beperkte toegang.
- Verlopen.
- Opnieuw verbinden vereist.
- Fout.
- Ontkoppeld.

Toon nooit een fictieve verbinding.

## 13.12 Ontbrekende credentials

Werk de volledige interne implementatie af waar mogelijk.

Documenteer per provider:
- Benodigde API-credentials.
- OAuth-scopes.
- Developer-account.
- App-review.
- Testaccount.
- Externe toestemming.

Gebruik mocks uitsluitend voor gecontroleerde tests.

---

# DEEL 14 — FASE 12: RESULTATEN EN RAPPORTERING

## 14.1 Analytics

Ondersteun:
- Websitebezoekers.
- Leads.
- Aanvragen.
- Boekingen.
- Conversies.
- Verkoop.
- Omzet.
- Kosten.
- Campagneresultaten.
- Retentie.
- Herhaalaankopen.
- Gemiddelde bestelwaarde.

## 14.2 Rapportering

Bouw:
- Overzichtsrapporten.
- Campagnerapporten.
- Groeirapporten.
- Leadrapporten.
- Verkooprapporten.
- Periodevergelijkingen.
- Exportmogelijkheden.

## 14.3 Databetrouwbaarheid

Maak onderscheid tussen:
- Gemeten.
- Berekend.
- Geschat.
- Ontbrekend.

Geen fictieve ROI.

Geen verzonnen omzetattributie.

Behoud het bestaande vaste data-exportformaat.

## 14.4 Rapportage-UX

Ondersteun:
- Duidelijke filters.
- Periodes.
- Grafieken.
- Datatabellen.
- Downloadmogelijkheden.
- Mobiele weergave.

---

# DEEL 15 — FASE 13: TEAM, RECHTEN EN MELDINGEN

Bouw af:

- Gebruikersbeheer.
- Uitnodigingen.
- Rollen.
- Rechten.
- Workspace-toegang.
- Teamactiviteiten.
- In-app meldingen.
- Goedkeuringsmeldingen.
- Taakmeldingen.
- Integratiefouten.
- Notificatievoorkeuren.

Controleer multi-tenancy en workspace-isolatie.

Een gebruiker mag nooit gegevens van een andere workspace kunnen bekijken of wijzigen.

---

# DEEL 16 — FASE 14: ABONNEMENTEN EN FACTURATIE

Controleer de bestaande Stripe-testmodus.

Werk af:
- Abonnementsoverzicht.
- Checkout.
- Facturatie.
- Factuurhistoriek.
- Betalingsstatus.
- Customer portal.
- Opzegging.
- Heractivering.
- Webhooks.
- Idempotentie.
- Foutafhandeling.
- Credits.
- Gebruiksbeperkingen waar het bestaande model dat vereist.

Test uitsluitend in de bestaande testmodus en veilige geïsoleerde omgevingen.

Geen live betalingen.

Geen wijzigingen aan live producten of prijzen.

---

# DEEL 17 — FASE 15: VOLLEDIGE UX-TRANSFORMATIE

De volledige applicatie moet één premium designervaring worden.

## 17.1 Designsystem

Bouw en onderhoud één samenhangend systeem voor:

- Kleuren.
- Typografie.
- Spatiëring.
- Knoppen.
- Formulieren.
- Navigatie.
- Kaarten.
- Tabellen.
- Grafieken.
- Iconen.
- Modals.
- Statusmeldingen.
- Tooltips.
- Micro-interacties.
- Animaties.
- Responsieve varianten.
- Lichte modus.
- Donkere modus.

Behoud de nieuwe Upnova-huisstijl.

## 17.2 Gebruikerservaring

Optimaliseer voor:
- Jongere ondernemers.
- Oudere ondernemers.
- Digitale beginners.
- Technisch onderlegde gebruikers.
- Niet-technische ondernemers.
- Ervaren marketeers.
- Mobiele gebruikers.

Prioriteiten:
- Leesbaarheid.
- Duidelijke navigatie.
- Grote bedieningselementen.
- Eenvoudige formulieren.
- Contextuele uitleg.
- Begrijpelijke foutmeldingen.
- Logische workflows.
- Consistente terminologie.

## 17.3 Toegankelijkheid

Streef naar WCAG 2.2 AA.

Controleer:
- Toetsenbordnavigatie.
- Focusmanagement.
- Screenreaders.
- Contrast.
- Formulieren.
- Modals.
- Dropdowns.
- Datumkiezers.
- Tabellen.
- Grafieken.
- Mobiele bediening.

Gebruik geautomatiseerde tests en waar mogelijk echte NVDA- en VoiceOver-tests.

Claim geen volledige WCAG-conformiteit zonder voldoende bewijs.

## 17.4 Performance

Controleer:
- Laadtijden.
- Code splitting.
- Caching.
- Databasetoegang.
- Trage queries.
- Grote componenten.
- Mobiele performance.
- Foutafhandeling bij netwerkverlies.

Voeg waar zinvol loading states en offlinefeedback toe.

---

# DEEL 18 — FASE 16: JURIDISCH, GDPR EN PRIVACY

Werk af:
- Privacybeleid.
- Cookiebeleid.
- Algemene voorwaarden.
- Cookiebeheer.
- Google Consent Mode v2.
- Verwerkersovereenkomsten.
- Gegevensinzage.
- Gegevenswissing.
- Gegevensportabiliteit.
- Privacyverzoeken.
- Auditlogs.
- Retentiebeleid.
- Verwijderingsprocedures.

Ondersteun een machineleesbare JSON-export van persoonsgegevens bij formele privacyverzoeken.

Bereid een downloadbare DPA voor zakelijke klanten voor.

Laat juridische teksten niet automatisch als juridisch gevalideerd beschouwen.

Mona blijft de juridische aanbieder.

---

# DEEL 19 — FASE 17: DE VIJF VERPLICHTE COMMERCIËLE END-TO-ENDTESTS

Dit is de belangrijkste productvalidatie.

Voer voor elk scenario de volledige klantreis uit.

## Scenario 1 — Restaurant

Een restaurant:
1. Registreert.
2. Doorloopt onboarding.
3. Voert website en bedrijfsgegevens in.
4. Krijgt een analyse.
5. Ontvangt Nova-advies.
6. Maakt een groeiplan.
7. Ontwikkelt een lokale campagne.
8. Maakt content.
9. Plant content.
10. Ontvangt een testlead.
11. Beheert de lead in CRM.
12. Plant opvolging.
13. Bekijkt resultaten.

## Scenario 2 — Fitness

Een fitnessbedrijf:
1. Registreert.
2. Voert zijn bedrijfsprofiel in.
3. Definieert doelgroep en groeidoelen.
4. Ontwikkelt een ledenwervingsstrategie.
5. Maakt een retentiecampagne.
6. Ontwikkelt content.
7. Plant acties.
8. Beheert aanvragen.
9. Volgt leads op.
10. Meet resultaten.

## Scenario 3 — B2B-software

Een B2B-softwarebedrijf:
1. Registreert.
2. Voert product en doelgroep in.
3. Analyseert concurrenten.
4. Ontwikkelt positionering.
5. Maakt een leadgeneratiestrategie.
6. Ontwikkelt campagnes.
7. Maakt content.
8. Beheert leads.
9. Beheert verkoopkansen.
10. Meet de salesfunnel.

## Scenario 4 — Webshop

Een webshop:
1. Registreert.
2. Voert producten en prijzen in.
3. Analyseert website.
4. Analyseert doelgroep.
5. Ontwikkelt groeistrategie.
6. Maakt promotiecampagnes.
7. Ontwikkelt content.
8. Beheert leads en klanten.
9. Meet verkopen.
10. Analyseert omzet en gemiddelde bestelwaarde indien gegevens beschikbaar zijn.

## Scenario 5 — Lokale dienstverlening

Een lokale dienstverlener:
1. Registreert.
2. Voert diensten en locaties in.
3. Analyseert website.
4. Identificeert lokale groeikansen.
5. Maakt een aanvraagcampagne.
6. Ontwikkelt content.
7. Verzamelt testaanvragen.
8. Beheert leads.
9. Plant opvolging.
10. Analyseert resultaten.

## Acceptatiecriteria

Voor alle vijf:
- Geen handmatige databasecorrecties.
- Geen verloren gegevens.
- Geen fictieve resultaten.
- Correcte statussen.
- Werkende navigatie.
- Correcte workspace-isolatie.
- Werkende foutafhandeling.
- Correcte mobiele UX.
- Correcte NL/FR/EN-weergave.
- Herhaalbare testresultaten.

Mocks mogen uitsluitend worden gebruikt voor afzonderlijke technische tests, nooit als bewijs van een echte commerciële klantreis.

---

# DEEL 20 — FASE 18: SECURITY, LOADTESTS EN PRODUCTIEVOORBEREIDING

## Security

Voer een volledige audit uit van:
- Multi-tenancy.
- RLS.
- Authenticatie.
- Rollen en rechten.
- API-beveiliging.
- AI-security.
- Prompt injection.
- SSRF.
- DNS-rebinding.
- Bestandstoegang.
- Tokenbeheer.
- Rate limits.
- Auditlogs.
- Privacy.
- Back-ups.
- Herstel.
- Gegevensverwijdering.

## Loadtests

Onderzoek:
- Gelijktijdige gebruikers.
- Gelijktijdige Nova-aanvragen.
- Rapportgeneratie.
- Databaseconnecties.
- Rate limits.
- AI-kosten.
- Wachtrijen.
- Workflowverwerking.

Test gecontroleerd, met beperkte belasting op geïsoleerde omgevingen.

Gebruik geen echte klantgegevens.

## Monitoring

Bereid:
- Foutmonitoring.
- API-monitoring.
- Database-alerts.
- Trage queries.
- AI-gebruik.
- Workflowfouten.
- Integratiefouten.

## Productievrijgave

Maak een volledige go-livechecklist.

De daadwerkelijke productiepublicatie, DNS-wijzigingen, live betalingen en PR-merge vereisen een afzonderlijke expliciete goedkeuring.

---

# DEEL 21 — UITVOERINGSMETHODE

Dit masterplan is een concrete bouwopdracht.

Het is geen verzoek om alleen een analyse, presentatie of nieuw plan te produceren.

## 21.1 Autonome uitvoering

Werk zelfstandig binnen de goedgekeurde scope.

Na iedere afgeronde taak:
1. Controleer de bestaande implementatie.
2. Selecteer de volgende prioriteit.
3. Bouw de functionaliteit.
4. Test.
5. Los problemen op.
6. Leg wijzigingen vast.
7. Ga door.

Vraag geen bevestiging voor gewone technische beslissingen.

Wacht niet op mij wanneer een ander onderdeel veilig kan worden afgewerkt.

## 21.2 Prioriteiten

Werk in deze volgorde:

1. Technische nulmeting.
2. Toegang en QA.
3. Onboarding.
4. Bedrijfsprofiel.
5. Websiteanalyse.
6. Nova.
7. Strategie.
8. Content Studio.
9. CRM.
10. Leadopvolging.
11. Automatiseringen.
12. Rapportering.
13. Integraties.
14. Team en facturatie.
15. UX en toegankelijkheid.
16. Vijf E2E-sectorreizen.
17. Security en schaalbaarheid.
18. Productievrijgavevoorbereiding.

Pas de volgorde aan wanneer technische afhankelijkheden dat vereisen.

## 21.3 Geen onnodige stilstand

Wanneer een externe accounttoegang ontbreekt:
- Werk de interne architectuur af.
- Bouw de UI.
- Bouw de validatie.
- Bouw de foutafhandeling.
- Schrijf tests.
- Documenteer de ontbrekende toegang.
- Ga door naar het volgende onderdeel.

Wanneer een databasewijziging verboden is:
- Zoek een veilige oplossing zonder die wijziging.
- Bereid indien nodig een afzonderlijk migratievoorstel voor.
- Voer niets uit op de beschermde database.
- Ga door met andere werkzaamheden.

## 21.4 Kwaliteitsregels

Behoud:
- Bestaande code.
- Bestaande repository.
- Technische identifiers.
- Stripe-idempotency.
- Vast data-exportformaat.
- Upnova-merkidentiteit.
- Nova als AI-assistent.
- Mona als juridische aanbieder.

Geen onnodige herschrijvingen.

Geen generieke mocks in productie.

Geen fictieve statusmeldingen.

Geen schijnfunctionaliteit.

Geen verzonnen testresultaten.

---

# DEEL 22 — EXPLICIETE VEILIGHEIDSGRENZEN

Zonder afzonderlijke expliciete toestemming mag je nooit:

- Migraties 0099–0103 uitvoeren.
- De gedeelde database wijzigen.
- De productie- of beschermde previewdatabase wijzigen.
- Productie publiceren.
- Pull requests mergen.
- Live Stripe-producten of prijzen wijzigen.
- Live betalingen activeren.
- Advertentiebudgetten uitgeven.
- Echte marketingmails versturen.
- Externe campagnes publiceren.
- Klantgegevens in externe systemen aanpassen.
- DNS aanpassen.
- Mailboxen aanmaken.
- SMTP aanpassen.
- OAuth-callbacks wijzigen.
- Externe accountrechten aanpassen.
- Onomkeerbare externe acties uitvoeren.

Mijn afwezigheid betekent nooit aanvullende toestemming.

---

# DEEL 23 — FASEAFRONDING EN RAPPORTERING

Elke formele fase eindigt met een geconsolideerd rapport.

Vermeld:

1. Doel van de fase.
2. Werkelijk gerealiseerde functionaliteit.
3. Gewijzigde bestanden.
4. Nieuwe commits.
5. Uitgevoerde tests.
6. Mislukte tests.
7. Browserresultaten.
8. E2E-resultaten.
9. Securitybevindingen.
10. Openstaande problemen.
11. Geblokkeerde onderdelen.
12. Benodigde externe toegang.
13. Aanbeveling voor de volgende fase.

Maak onderscheid tussen:
- Gebouwd.
- Geïmplementeerd.
- Getest.
- End-to-end bewezen.
- Extern verbonden.
- Commercieel gevalideerd.

Na iedere formele fase wacht je op mijn expliciete toestemming voor de volgende fase.

Binnen een goedgekeurde fase mag je autonoom alle normale ontwikkeltaken uitvoeren.

Een fase is pas voltooid wanneer de acceptatiecriteria zijn bewezen.

---

# DEEL 24 — DEFINITIEVE OPDRACHT AAN LOVABLE

Je hebt nu de volledige productvisie, technische vereisten, functionaliteiten, veiligheidsgrenzen en commerciële doelstellingen.

Ik verwacht dat je deze opdracht omzet in daadwerkelijk werkende software.

Begin onmiddellijk met Fase 0.

Voer de technische nulmeting uit, controleer de actuele repository en stel de feitelijke status vast.

Begin daarna met de eerste uitvoerbare werkzaamheden binnen Fase 1.

Blijf binnen iedere goedgekeurde fase zelfstandig bouwen, testen, verbeteren en documenteren.

Gebruik de beschikbare ontwikkelcapaciteit maximaal.

Besteed je tijd niet aan het telkens opnieuw beschrijven van dezelfde plannen.

De prioriteit is werkende functionaliteit, niet documentatie over toekomstige functionaliteit.

Het uiteindelijke resultaat moet een premium, veilig, toegankelijk en commercieel bruikbaar SaaS-platform zijn dat ondernemers zelfstandig kunnen gebruiken.

**UPNOVA MOET WORDEN AFGEBOUWD.**

Niet alleen ontworpen.

Niet alleen getest met mocks.

Niet alleen voorbereid.

Daadwerkelijk gebouwd, geïntegreerd, getest en bewezen.

Start nu met de uitvoering van dit masterplan.