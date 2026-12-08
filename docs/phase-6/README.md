# Fase 6 — Commerciële end-to-endtests

**8 december 2026 — gedeeltelijk getest; niet volledig afgerond en niet commercieel gevalideerd.**

Fase 5 is goedgekeurd binnen haar beperkingen. Alle uitvoerbare fase-6-controles in deze ronde zijn uitgevoerd.
De volledige vijf klantreizen van registratie tot een nieuw Nova-advies blijven geblokkeerd door ontbrekende
staging-aanmeldgegevens en geautoriseerde externe testaccounts. Er is geen toestemming voor fase 7 gebruikt.

## 1. Samenvatting en bewijsniveaus

| Begrip | Betekenis in dit rapport |
| --- | --- |
| Gebouwd | De functionaliteit bestaat in de code; geen bewijs dat elke klantreis werkt |
| Werkend en getest | De genoemde concrete controle slaagt op de aangegeven omgeving |
| Synthetische ketentest | Echte stagingopslag/RPC’s met verzonnen, expliciet als QA benoemde input; geen echt AI-antwoord, klant of marktresultaat |
| Browsergetest | De genoemde schermactie is echt in Chromium uitgevoerd |
| Commercieel gevalideerd | Echte klanten, gebruikswaarde, betalingsbereidheid en uitkomsten onderzocht; **niet bereikt** |
| Geblokkeerd | Ontbrekende toegang of toestemming; niet als geslaagd meegeteld |

**Resultaat:** vijf synthetische interne sectorreizen, 95 geslaagde ketencontroles; daarnaast 13 gerichte
regressiesuites op staging. Alle 14 suites slagen. De tellingen van **145 public/auth-tabellen** zijn voor en na
identiek. Geen account is aangemaakt, bevestigd, gewijzigd of verwijderd door deze regressie.

De nieuwe testadapter vervangt alleen eenvoudige gebruikersfixtures door reeds bestaande, expliciet als QA
gemarkeerde gebruikers. Overblijvende accountschrijfacties worden geweigerd. Dit voorkomt de oude seeder als
aanmeldomweg; de seeder is in deze ronde **niet uitgevoerd**.

## 2. Laatste technische controle van fase 5

Definitieve fase-5-commit: **dd12617f3a538b032c11eef7116b7b75f84509e1**.

| Controle | Resultaat op deze commit |
| --- | --- |
| GitHub-sync | Gesynchroniseerd; pull request #1 naar main open, niet samengevoegd |
| GitHub ESLint | Geslaagd |
| GitHub Unit tests | Geslaagd |
| GitHub Production build | Geslaagd |
| GitHub Secret scan | Geslaagd |
| GitHub Dependency audit | Geslaagd |
| Verse volledige lokale testsuite | 164 bestanden / 1.212 tests geslaagd, 0 mislukt |
| Verse volledige build | Geslaagd |
| Verse typecontrole | Geslaagd |
| Opmaakcontrole | Geslaagd |

Bewijs: `evidence/github-fase5.txt`, `evidence/typecheck-fase5.txt`. De eerste GitHub-controle gebeurde vóór
fase-6-codewijzigingen; de bewaarde hercontrole vermeldt terecht dat er inmiddels onopgeslagen wijzigingen waren.
De groene CI geldt uitsluitend voor de bovenstaande fase-5-commit, niet automatisch voor fase 6.

## 3. Vijf bedrijfsscenario’s

Alle vijf gevallen gebruiken **synthetische QA-bedrijfsgegevens**, geen marktbenchmarks en geen echte omzet.
Elke keten wordt binnen één teruggedraaide transactie uitgevoerd, met dezelfde echte functies als de app.

| Bedrijfstype | Gevolgde maatstaf | QA-origineel → correctie | QA-plan | Afwijking van plan | Interne keten |
| --- | --- | --- | --- | --- | --- |
| Restaurant | Reserveringen | 10 → 12 | 20 | −8 | 19/19 geslaagd |
| Fitness | Nieuwe leden | 5 → 7 | 10 | −3 | 19/19 geslaagd |
| B2B-software | Gekwalificeerde demoaanvragen | 2 → 3 | 6 | −3 | 19/19 geslaagd |
| Webshop | Bestellingen | 20 → 25 | 40 | −15 | 19/19 geslaagd |
| Lokale dienstverlening | Offerteaanvragen | 4 → 5 | 8 | −3 | 19/19 geslaagd |

**Per bedrijf echt getest:**

1. Organisatie en werkruimte via de gewone rolgecontroleerde functie, als bestaand QA-account.
2. Bedrijfsprofiel en sectorfeit expliciet bevestigd; doelgroep via de onboarding-antwoordenfunctie bewaard en teruggelezen.
3. Doel en een bewust synthetische opgeslagen strategie; conceptplan aangemaakt en goedgekeurd.
4. Campagnestap omgezet naar project, één taak en één conceptcampagne met dezelfde doel-, strategie- en initiatiefkoppeling.
5. Herhaling van de omzetting maakt geen tweede campagne.
6. Campagnevoorstel afgewezen, aangepast, opnieuw ingediend, goedgekeurd en terug naar concept gebracht (intrekken van de actuele beslissing).
7. Contentversie 1 afgewezen; aangepaste versie 2 apart opgeslagen en goedgekeurd. De beslissingen blijven versiegebonden.
8. Planwaarde apart opgeslagen, eigen webhook aangemaakt, ondertekende levering verwerkt en herhaling genegeerd.
9. Nieuwe levering wordt correctie; oorspronkelijke meetwaarde blijft in de historiek.
10. Andere organisatie ziet geen bedrijfsfeiten, resultaten of content.
11. Webhook ingetrokken; volgende levering wordt geweigerd als onbekende webhook (de publieke route vertaalt dit naar 404).

**Niet meegerekend als geslaagd:** daadwerkelijke accountregistratie/e-mailbevestiging, een nieuwe door Nova gemaakte
strategie voor elk van de vijf bedrijven, alle ingelogde schermovergangen, AI-optimalisatie en echt extern bereik.

De pure meet-/bron-/versiehelpers zijn aanvullend per sector getest: correctie boven origineel, plan versus resultaat,
afwijking, bron “eigen webhook”, niet onafhankelijk geverifieerd, geen resultaat zonder meting en geen overgenomen
goedkeuring na een wijziging. Dit bewijst berekeningen en contextlabels, **geen subjectieve AI-kwaliteit**.

## 4. Volledige gebruikersflow en Nova

Gewenste klantreis:

```text
Registratie → e-mailbevestiging → bedrijfskennis bevestigen → doel
→ Nova-analyse → strategie → plan → interne campagne/content/taken
→ menselijke versiegebonden besluiten → meting met herkomst
→ interpretatie → optimalisatie → nieuwe gecontroleerde iteratie
```

| Stap | Stand in deze ronde |
| --- | --- |
| Registratiescherm en ongeldige invoer | Desktop/mobiel getest; geen aanvraag verzonden |
| Registratie en bevestigingsmail | Niet uitgevoerd; geen e-mail of accountmutatie als omweg |
| Ingelogde onboarding | RPC-opslag en isolatie getest; volledige schermreis geblokkeerd |
| Nova begrijpt sector en juiste feiten | Nieuwe vijfsector-AI-test geblokkeerd; sectorfeiten/antwoorden wel teruggelezen |
| Geen andere organisaties raadplegen | RLS/context-isolatie en vijfsector-foreign-read-proeven geslaagd; geen nieuwe vijfsector-strikvragen |
| Realistische strategie en groeiplan | Planopslag/goedkeuring getest met synthetische strategie; AI-kwaliteit niet opnieuw beoordeeld |
| Feiten, schattingen en onbekende ROI onderscheiden | Bestaande volledige testsuite en nieuwe bron-/metingshelpers geslaagd; geen nieuw echt vijfsector-AI-antwoord |
| Voorstellen en goedkeuringen | Rol-, versie-, afwijzing-, wijziging-, herindiening- en terug-naar-conceptregels getest |
| Resultaten interpreteren | Gedeelde berekeningen, bron en correcties getest; echte Nova-interpretatie per sector geblokkeerd |
| Zinvolle verbetering voorstellen | Metingsafwijking getest; geen vijf nieuwe door Nova beoordeelde optimalisaties |

De eerdere fase-4/5-antwoorden voor restaurant, fitness en B2B-software blijven **historisch bewijs** in die rapporten,
geen vervanging voor de verlangde vijf volledige fase-6-herhalingen. Deze ronde las aanwezige strategieën terug:
restaurant 2, fitness 1, B2B-software 1. Er is geen AI-oproep buiten het metered pad gestart en geen AI-antwoord verzonnen.

**Aanmeldblokkade:** `/tmp/staging/users.json` bestaat na de sandboxherstart niet meer. Staging is bereikbaar en de
doel-/identiteitscontrole slaagt, maar de huidige QA-wachtwoorden zijn niet beschikbaar. De platformaanmelding hoort
bij de gedeelde appomgeving, niet bij deze aparte staging; die is niet als vervangende sessie gebruikt. Voor afronding
is een geldige staging-QA-sessie of een via de normale aanmeldprocedure beheerde QA-aanmelding nodig.

## 5. Desktop- en mobiele bewijzen

Chromium, 1280×1800 en 390×844, uitsluitend de stagingapp:

- Aanmelden → “Maak een account” werkte nadat de test expliciet wachtte op interactieve knoppen.
- Lege naam en ongeldige e-mail werden door de invoervalidatie tegengehouden.
- Geen registratie-/authenticatieaanvraag verstuurd; de test blokkeerde preventief alle auth-POST’s.
- Zes routes per formaat sturen een afgemelde bezoeker naar aanmelden: onboarding, Nova, campagnes,
  goedkeuringen, resultaten en koppelingen.
- Geen horizontale overloop, paginafout of consolefout in de geslaagde run.
- Geen screenshots van ingelogde vijfsectorflows: **geblokkeerd**, niet vervangen door losse of nagebootste schermen.

Bewijs: `evidence/browser.json` en `screenshots/registratie-1280.png`, `registratie-390.png`,
`toegang-1280.png`, `toegang-390.png`. Beide registratiebeelden zijn visueel nagekeken.

## 6. Integratiestatus

| Integratie | Gebouwd | Echte aansluiting/test | Mock/simulatie | Blokkade of beperking |
| --- | --- | --- | --- | --- |
| Eigen inkomende webhooks | Ja | Echte HMAC + stagingdatabase in vijf ketens; eerdere fase 5 echte HTTP-E2E | Nee voor genoemde proeven | Nieuwe vijfsectorproeven zijn SQL/RPC, niet een echte klant-Zap |
| Zapier/Make/n8n | Webhookontvangst ja | Eerdere echte HTTP-leveringen; deze ronde hardening via Make-fixture | Geen echte providerworkflow aangemaakt | Geschikte klant-testscenario’s ontbreken |
| Stripe-abonnementen | Ja, testmodus | **8/8 echte Stripe-sandboxkaart/events**, signature/mapping en stagingopslag | Nee voor deze cyclus | Geen browsercheckout; geen live betaling |
| Stripe-klantcijfers | Alleen-lezen import ja | Niet met geschikte restricted key getest | Providerantwoorden in tests | Alleen-lezen restricted key van geautoriseerd testaccount ontbreekt |
| Google Analytics 4 | Lezen/mapping/fouten ja | Geen klantproperty aangesloten | API-antwoorden in tests | Eigen geautoriseerde klant-OAuth/testproperty ontbreekt |
| Search Console | Lezen/mapping/fouten ja | Workspacekoppeling van eigenaar beschikbaar, niet projectgekoppeld; geen klantimporttest | API-antwoorden in tests | Workspace-eigenaarsdata zijn geen per-klanttoestemming; niet geforceerd gekoppeld |
| HubSpot | Alleen-lezen import ja | Geen testportal aangesloten | API-antwoorden in tests | Private-app-token/testportal ontbreekt |
| Meta / LinkedIn / Google Ads | Interne concepten/besluiten | Geen echte accountuitvoering | Gelabelde simulatie | Geautoriseerde ontwikkelaarsapps/review/testaccounts ontbreken; uitgaven uit |
| Marketingmail | Niet actief | Niet verstuurd | Geen echt verzendbewijs | Uitdrukkelijke toestemming en verzenddomein ontbreken |
| Publiceren | Interne voorbereiding/besluiten | Geen externe publicatie | Geen publicatiesucces geclaimd | Blijft uitgeschakeld |

Een beschikbare workspaceverbinding is dus niet automatisch een aangesloten klantintegratie. Geen nieuwe
verbinding, marketingmail, advertentie-uitgave, publicatie of productieaccount is geforceerd.

## 7. Stripe-testcyclus

De bestaande stagingbetalingsproef draaide met Stripe sandbox: testkaart activeert abonnement, upgrade geldt
onmiddellijk, echte Stripe-events worden ondertekend/gecontroleerd/verwerkt, herhaling genegeerd, Professional
teruggelezen, annuleren laat toegang tot periode-einde, omgeving blijft sandbox en plan telt actief. **8/8 geslaagd**.
De databasewijzigingen zijn teruggedraaid; het script verwijdert de tijdelijke Stripe-testklant in zijn opruimpad.
Dit is geen bewijs van een geslaagde browsercheckout of een Stripe-naar-gepubliceerde-appwebhook.

## 8. Veiligheid, fouten en QA-gegevens

**Deze ronde uitgevoerd:** 14 staging-suites; 145 tabeltellingen gelijk; alle nieuwe sectorgegevens volledig teruggedraaid;
geen accountschrijfacties. 0096, 0097 en 0098 zijn niet op de gedeelde/live database toegepast en niet opnieuw gemigreerd.

| Foutscenario | Bewijsniveau / resultaat |
| --- | --- |
| Andere organisatie leest/schrijft data | RLS-, workspace-, storage- en context-suites; geweigerd |
| Kijker/lid beslist zonder rechten | Plan/content/voorstel/policy-suites; geweigerd |
| Beslissen met gewijzigde tekst/verkeerde beslisser | 0092-suite; geweigerd |
| Herhaling van planomzetting/levering | Vijf sectorketens; één campagne, duplicate zonder tweede meting |
| Correctie versus origineel | Vijf sectorketens + helpertests; historiek behouden |
| NaN/Infinity/tekst/extreme waarde/ongeldige periode/geen JSON | 0098-hardening-suite; nette weigering en auditreden |
| Ingetrokken webhook | Vijf sectorketens; onbekend/404; geen nieuwe meting |
| Gelijktijdigheid/replay/verkeerde handtekening | Eerdere fase-5-bewijzen blijven geldig; niet opnieuw parallel/HTTP getest in deze ronde |
| Provider 401/403/429/5xx, onleesbaar/afgekapt antwoord | Bestaande volledige unit-tests; alleen nagebootste providerreacties |
| Netwerkonderbreking tijdens ingelogde keten / database-uitval midden in browseractie | Niet geïnjecteerd; geblokkeerd door aanmeldtoegang, geen succesclaim |

**Gevonden testproblemen:** de eerste sectorproef verwachtte `not_found`, maar de bestaande ontvanger retourneert
bewust `unknown`, vertaald naar 404. Alleen de testverwachting is gecorrigeerd. Eerste browserklik gebeurde vóór
interactiviteit; de test wacht nu op die interne toestand. Beide hertests slagen; geen appregel versoepeld.

**Beveiligingsscan:** de beschikbare platformscan is deels verouderd (deep scan 1 december, databasecheck
8 december). Er staat een waarschuwing/finding over publiek leesbare `rate_limit_policies`. Stagingcontrole toont
alleen globale acties, scopes, vensters en limieten, geen tenantdata; er is geen live policy gewijzigd of finding
weggedrukt. Een verse diepgaande vrijgave is niet uitgevoerd: dit rapport claimt geen securitycertificering of “schoon”.
Het eerdere webhookrestpunt blijft: verkeerde handtekeningen worden niet in de leveringslijst geteld, zodat
onbekenden die niet kunnen vullen; netwerk-/hostingbescherming blijft relevant.

**Permanente QA-metingen:** alle vijf bestaande stagingorganisaties hebben uitsluitend leden waarvan de accounts
expliciet `staging_test_user=true` dragen. De identiteit is dus niet uit bedrijfsnamen afgeleid. Alle aanwezige
permanente meetwaarden horen bij die organisaties. Ze zijn **geen echte klantresultaten**, ook waar historische
notities leeg zijn. De tabelrechten/tenantisolatie en aparte omgeving houden ze buiten andere organisaties en de
gedeelde live database; niets is gekopieerd naar commerciële resultaten. Dit bewijst de huidige stagingtoestand,
niet een generieke QA-filterfunctie in toekomstige gemengde klantdata. Historiek is niet verwijderd of herschreven.

## 9. Commerciële beoordeling per bedrijfstype

| Bedrijfstype | Aangetoonde interne waarde | Nog nodig voor verkoopvalidatie | Commercieel oordeel |
| --- | --- | --- | --- |
| Restaurant | Reserveringsdoel → plan → conceptcampagne → versiecontrole → meetcorrectie | Echte reserveringsbron, sectorspecifiek Nova-advies, volledige schermreis, klantfeedback | Intern technisch getest; niet marktgevalideerd |
| Fitness | Ledenwervingketen, controleerbare bronnen en afwijking | Geautoriseerde ledenbron/CRM, volledige nieuwe AI-cyclus en gebruikstest | Intern technisch getest; eerdere AI-bewijzen, geen fase-6-vrijgave |
| B2B-software | Demoaanvragenketen en menselijke besluiten | Test-CRM, funnelkwaliteit, nieuwe AI-planning en langere verkoopcyclus | Intern technisch getest; omzet/ROI niet aangetoond |
| Webshop | Bestellingsmaatstaf, plan/actualscheiding en versiegebonden content | Geautoriseerd commerce-testaccount, retour/omzetattributie, echte AI-journey | Intern technisch getest; geen complete webshopintegratie gevalideerd |
| Lokale dienstverlening | Offerteaanvragenketen en controle vóór uitvoering | Geautoriseerde leadbron, intake/kwaliteit, sectorspecifieke AI-adviezen en gebruikersfeedback | Intern technisch getest; geen acquisitieresultaat gevalideerd |

Waardehypothese: één controleerbare keten bespaart wisselen tussen losse marketingtools. Betalingsbereidheid,
tijdwinst, retentie, conversiestijging en ROI zijn **niet gemeten**. De QA-getallen hierboven ondersteunen die claims niet.

## 10. Definitieve fase-6-controles en commit

- Volledige testsuite: **166 bestanden / 1.224 tests geslaagd**, 0 mislukt, inclusief 12 nieuwe tests.
- Staging: **14/14 suites**, waaronder **95/95 vijfsectorcontroles**; 145 tabeltellingen onveranderd.
- Stripe sandbox: **8/8**.
- Desktop/mobiel: registratievalidatie en 12 route-/formaat-toegangsproeven geslaagd.
- Typecheck: platformcontrole na bronwijzigingen meldt **build OK**; verse fase-5-typecheck ook geslaagd.
- Definitieve lokale build en opmaak: geslaagd. Lint: 0 fouten, 59 bestaande waarschuwingen. Zie `evidence/final-checks.txt` en
  `evidence/github-fase6.txt` (post-commitcontrole; nooit afleiden uit de fase-5-CI).
- Inhoudelijke fase-6-commit: **4160f3be65ea225e82e7241c19111a13e8a77c6e**. Post-commitcontrole: nog niet op GitHub gesynchroniseerd; **geen CI-run voor die commit**. ESLint, Unit tests, Production build, Secret scan en Dependency audit zijn dus voor fase 6 nog niet door GitHub bevestigd. De eerdere vijf groene checks gelden voor dd12617. Een afzonderlijk documentatiecheckpoint bewaart dit controlebewijs; ook daarvan mag sync/CI niet worden aangenomen.

## 11. Blokkades en stopgrens

Nog open: geldige staging-QA-aanmelding; volledige vijfsector-browser- en Nova-herhaling; geautoriseerde externe
testaccounts/OAuth/leessleutels; echte commerciële gebruiksvalidatie. Registratie met bevestiging is niet getest omdat
geen e-mail of accountwijziging als testomweg is toegestaan. Geen live wijziging van 0096–0098 is nodig of toegestaan.

De actuele checklist staat bovenaan `roadmap.md`. Alle niet-geblokkeerde taken van deze ronde zijn uitgevoerd;
geblokkeerde taken blijven expliciet open. **Fase 6 is niet volledig afgerond. Fase 7 start niet zonder nieuwe,
uitdrukkelijke goedkeuring.**