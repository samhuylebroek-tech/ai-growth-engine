# Fase 6 — Commerciële end-to-endtests

**8 december 2026 — gedeeltelijk getest; niet volledig afgerond en niet commercieel gevalideerd.**

Fase 5 is goedgekeurd binnen haar beperkingen. De aanvullende fase-6-ronde staat in sectie 12; secties 1–11
blijven het historische bewijs van de eerste oplevering. De volledige vijf ingelogde klantreizen en nieuwe
Nova-tests blijven geblokkeerd door ontbrekende staging-QA-toegang. Externe klantaccounts blokkeren alleen
de betreffende koppelingen, niet de overige interne tests. Fase 7 blijft geblokkeerd.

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
## 12. Aanvullende fase-6-ronde — 8 december 2026

Deze sectie vervangt de actuele statusclaims uit secties 1–11, niet hun historische bewijs.
Geen herontwikkeling, gedeelde databasewijziging, toepassing van 0096–0098, productieactie,
publicatie, advertentie-uitgave, live betaling of echte marketing-/herstelmail is uitgevoerd.

### 12.1 Veilige QA-toegang: onderzoek uitgevoerd, herstel geblokkeerd

De bestaande stagingdoelcontrole en database-identiteitsmarker zijn opnieuw geverifieerd.
Er zijn acht expliciet gemarkeerde QA-accounts; alle acht zijn bevestigd en hebben een wachtwoord.
De tijdelijke wachtwoordregistratie is niet beschikbaar. Restaurant, fitness en B2B-software hebben
bestaande aparte sectoridentiteiten; webshop en lokale dienstverlening hebben nog geen eigen sectoridentiteit.
De bestaande regressies kunnen wel vijf afzonderlijke teruggedraaide bedrijfscontexten testen.

De publieke authinstellingen van staging melden: e-mailaanmelding aan, registratie toegestaan,
e-mailautobevestiging uit. Dit is geen bewijs van de SMTP-configuratie: de publieke instellingen tonen
niet waar herstelmails terechtkomen. In de sandbox is geen stagingtestmailhost ingesteld; de aanwezigheid
van een externe afgeschermde testmailbox kon niet worden bevestigd. De eigenaar is daarover bevraagd.

Normale route: **Wachtwoord vergeten → opvang in geverifieerde stagingtestmailbox → herstelpagina →
nieuw wachtwoord → normaal aanmelden**. Voor de twee ontbrekende sectoridentiteiten: normale registratie
of uitnodiging met dezelfde afgeschermde bevestigingsroute. Een lokaal mailopvangprogramma alleen verandert
niet de SMTP-route van de gehoste stagingauthdienst; zonder aangetoonde aansluiting is dat geen veilige oplossing.
Geen beheerderslink gegenereerd, platform/live sessie hergebruikt, wachtwoord geraden, account bevestigd,
account aangepast of seeder uitgevoerd. Zonder veilige mailopvang of reeds beheerde QA-aanmelding blijft
herstel geblokkeerd. Geen wachtwoorden of herstelcodes worden in het rapport gevraagd of opgeslagen.

Bewijs: `evidence/followup/qa-access.json` (uitsluitend niet-geheime statusvelden).
De tweede startpoging van de stagingapp weigerde poort 8091 omdat de bestaande stagingapp al draaide;
de browsertests gebruikten die bestaande app. De gedeelde preview is niet omgezet naar staging.

### 12.2 Vijf volledige klantreizen en echte Nova-tests

| Bedrijfstype | Afzonderlijke interne keten | Ingelogde desktop + mobiel | Nieuwe interactieve Nova-test |
| --- | --- | --- | --- |
| Restaurant | 19/19 opnieuw geslaagd, synthetisch | Geblokkeerd: QA-toegang | Niet uitgevoerd |
| Fitness | 19/19 opnieuw geslaagd, synthetisch | Geblokkeerd: QA-toegang | Niet uitgevoerd |
| B2B-software | 19/19 opnieuw geslaagd, synthetisch | Geblokkeerd: QA-toegang | Niet uitgevoerd |
| Webshop | 19/19 opnieuw geslaagd, synthetisch | Geblokkeerd: QA-toegang + eigen sectoridentiteit | Niet uitgevoerd |
| Lokale dienstverlening | 19/19 opnieuw geslaagd, synthetisch | Geblokkeerd: QA-toegang + eigen sectoridentiteit | Niet uitgevoerd |

Geen ontbrekende externe koppeling is als reden gebruikt om interne logica niet te testen.
De volledige normale schermreis — onboarding, Nova, strategie, groeiplan, campagne, content,
versiegebonden goedkeuring, resultaten en optimalisatie — is **niet** opnieuw ingelogd doorlopen.

Nova-beoordelingscriteria blijven per sector open: bedrijfsbegrip, feitinterpretatie, relevante groeikans,
sectorspecifieke strategie, realistisch plan/budget, feit versus schatting/hypothese, geen verzonnen bron/cijfer/ROI,
correcte resultaatinterpretatie en zinvolle optimalisatie. Er is geen nieuwe inference gestart, ook niet buiten
het bestaande metered pad. Synthetische betaal-/antwoordfixtures bewijzen uitsluitend accounting en herstel,
nooit AI-kwaliteit. De historische fase-4/5-antwoorden worden niet als vervangende fase-6-tests meegeteld.

### 12.3 Desktop/mobiel en foutscenario’s

Nieuwe echte Chromiuminteracties op **1280×1800** en **390×844**. Alle auth-POST’s zijn vóór verzending
onderschept met expliciet synthetische foutreacties; nul echte auth-POST’s, mails of accountmutaties.
Per formaat vijf controles geslaagd:

1. 503 op herstelactie toont fout en geeft de verzendknop weer vrij.
2. Een hangende aanvraag schakelt de knop uit; Enter veroorzaakt geen tweede aanvraag.
3. Netwerkonderbreking toont fout, behoudt e-mailinvoer en geeft de knop vrij.
4. Een nagebootste 401 wordt als fout getoond, zonder succes of automatische herhaling.
5. Herstelpagina zonder geldige herstelcontext weigert wachtwoordwijziging en biedt een nieuwe link aan.

Geen paginafouten of horizontale overloop. Screenshots zijn visueel nagekeken.
**Beperking:** de fouttoast is met een zichtbare tekstassertie bewezen, maar staat niet noodzakelijk op de
latere screenshot. De 401 is een hersteltransportfixture, **geen ingelogde sessievervaltest**.
De tests blijven herhaalbaar via `python3 scripts/staging/check-phase6-auth-faults.py`, met bewijs onder `/tmp/browser`.

Alle **21 staging-suites slagen**. Tellingen van 145 public/auth-tabellen voor/na identiek; alle transacties
teruggedraaid; nul auth-mutaties. Nieuw toegevoegd aan de bestaande 14 suites: AI-dispatchinterleaving,
privéreceipts/proofcontrole, single-request-herstel, ingetrokken rechten, creditreserveringen,
bevestigde QA-uitnodigingen en rate limits. De 95 vijfsectorcontroles blijven groen.

| Gevraagd foutscenario | Actueel bewijs | Nog niet bewezen |
| --- | --- | --- |
| Netwerkonderbreking | Herstel-UI desktop/mobiel; bestaande draft-/request-key-tests | Onderbreking midden in ingelogde volledige keten |
| Databasefout | AI-persistentieregressie: ongeldige capability geeft geen gedeeltelijk antwoord, receipt behouden; bestaande fail-closed contexttests | Echte database-uitval tijdens browseractie |
| Mislukte AI-aanroep | Herstel/receipt/reservation/revocation-suites; bestaande nagebootste providertests | Nieuwe interactieve providerfout per sector |
| Verlopen sessie | Ongeldige herstelcontext + synthetische auth-401 | Verlopen ingelogde sessie tijdens save/approval/AI |
| Gelijktijdige acties | Twee gebruikers claimen vóór dispatch; één unresolved dispatch, replay geweigerd; dubbel Enter geblokkeerd | Echte parallelle verbindingen op approval/limietgrens |
| Herhaalde goedkeuring | 0092 herbeslissing geweigerd; vijfsectoromzetting/levering dedupliceert; AI-finish één antwoord/usage/proposal | Parallel approve/approve en approve/reject |
| Verkeerde organisatie | RLS/workspace/storage/context + vijfsector foreign reads + private AI recovery/revocation | Organisatiewissel tijdens ingelogde browseraanvraag |

De eerste uitbreiding met de oude uitnodigingssuite mislukte: die verwacht vaste e-mailadressen en één
onbevestigd account, terwijl de veilige fixtureadapter bestaande bevestigde QA-identiteiten hergebruikt.
De oude suite is behouden; er is geen account gewijzigd om die fixture aan te passen. Een aparte stagingproef
leest de echte QA-e-mailidentiteiten intern, test tien bevestigde-accountregels en rolt terug. De onbevestigde
uitnodigingsroute blijft niet opnieuw getest. De finale 21/21-run gebruikt die passende proef.

### 12.4 Concrete securityanalyse: rate_limit_policies

De nieuwe snelle platformscan meldt één actieve bevinding: iedere aangemelde gebruiker kan alle
`rate_limit_policies`-rijen lezen. De scan geldt voor de gedeelde Lovable Cloud, niet de geïsoleerde staging.
Read-only catalogus- en dataonderzoek bevestigt:

- **Wat zichtbaar is:** 14 globale configuratieregels met exact vier velden: `action`, `scope`,
  `window_seconds`, `max_count`. Geen klant-, organisatie-, werkruimte- of gebruikers-ID, historie,
  teller, credential of inhoud. Onder meer AI 10/min en 60/uur per gebruiker; workspace 200/uur;
  organisatie 500/uur; upload 20/10 min; websitecheck 5/10 min; failure 10/15 min.
- **Voor wie:** anon heeft geen SELECT; authenticated wel. RLS is aan; de enige beleidregel is
  SELECT voor authenticated met `USING (true)`. “Publiek” betekent hier alle aangemelde gebruikers,
  niet iedere anonieme internetbezoeker. De anonieme staging-HTTP-proef geeft 401.
- **Waarom:** oorspronkelijke ontwerpdocumentatie wilde limieten uitlegbaar maken. De huidige app
  leest deze tabel niet, maar vertaalt `rate_limited:actie:scope:wachttijd` naar uitleg.
- **Schrijven:** de gedeelde tabel heeft op tabelniveau ook INSERT/UPDATE/DELETE-grants voor authenticated,
  maar geen corresponderende RLS-policies; daardoor zijn rijmutaties niet toegestaan. De staginglimietproef
  weigert beleidwijzigingen. Deze brede, ineffectieve grants zijn wel onnodig en verdienen opschoning.
- **Afgeschermde tellers:** `rate_limit_events` heeft geen anon/authenticated-lees- of schrijfrechten, RLS is aan.
  Interne `rl_take`, `rl_wait` en triggerfuncties zijn niet uitvoerbaar door anon/authenticated.
  De twee toegestane wrappers controleren aanmelding en toepasselijke werkruimterechten.
- **Misbruik:** exacte maxima helpen een aangemelde aanvaller aanvragen onder een grens doseren.
  Lezen geeft geen mogelijkheid om counters te wissen, grenzen te verhogen of tenantrechten te verkrijgen.
- **Impact:** geen tenantlek of limietomzeiling door deze leespolicy aangetoond. De 25 staginglimietcontroles
  slagen, inclusief geweigerde acties die geen run achterlaten. Dit is geen bewijs van iedere concurrencyrace.
- **Aparte open racevraag:** de organisatie-lock en globale gebruikerteller kunnen bij dezelfde gebruiker
  in meerdere organisaties verschillende locks nemen. Dat is een plausibele te testen interleaving,
  niet een aangetoonde exploit en niet veroorzaakt door leesbaarheid van de policytabel.

**Oordeel:** geen urgente tenant-isolatiefix aangetoond; least-privilege-aanpassing aanbevolen omdat de app
geen tabelread nodig heeft. Een afzonderlijk goed te keuren wijziging kan alle PUBLIC/anon/authenticated-grants
op deze configuratietabel intrekken en de algemene readpolicy verwijderen, met behoud van RLS en de
role-checked definerfuncties. Daarna read-denial en ongewijzigde enforcement opnieuw toetsen.
**In deze opdracht niet toegepast:** de eigenaar verbiedt gedeelde databasewijzigingen; ook geen stagingpolicy
gewijzigd of historische migratie herschreven. De bevinding blijft actief, niet genegeerd of verborgen.

Nieuwe diepgaande scan gestart op commit **840e03b211220d1feb18f659f6b6279486aed492**.
Resultaat nog niet beschikbaar bij het schrijven van deze sectie; geen securityvrijgave geclaimd.
De status staat in Security; een voltooiingsmelding levert een afzonderlijke aanvulling op, zonder fase 7 te starten.

### 12.5 GitHub/CI en eindcontroles

De gevraagde commit **4160f3be65ea225e82e7241c19111a13e8a77c6e** zit in de gesynchroniseerde
**840e03b211220d1feb18f659f6b6279486aed492**. Die laatste commit heeft alle vijf GitHub-jobs succesvol:
ESLint, Unit tests, Production build, Secret scan en Dependency audit. Dit is fase-6-bewijs, niet fase 5.
Voor 4160f3b afzonderlijk geeft de Actions-API geen run terug; de groene run geldt exact voor 840e03b.
De aanvulling van deze ronde krijgt een nieuwe commit; de oude groene run dekt die wijzigingen niet.
Het platform verzorgt sync na opslaan; geen handmatige push/fetch/merge of workflowdispatch uitgevoerd.

Lokale actuele testsuite: **166 bestanden / 1.224 tests geslaagd**, 0 mislukt. Lint: **0 fouten, 59 bestaande
waarschuwingen**. De platformbouwcontrole na de uitbreiding is groen. De laatste commit/sync wordt
bij oplevering gecontroleerd; zonder run op die exacte nieuwe commit is finale CI nog geblokkeerd.
Bewijs: `evidence/followup/`, de finale commitstatus wordt bij oplevering expliciet genoemd.

### 12.6 Integraties en commerciële beoordeling

De integratiematrix uit sectie 6 blijft geldig: geautoriseerde klanttestaccounts/OAuth of beperkte
leessleutels ontbreken voor de betreffende externe diensten. Geen geforceerde koppeling, nieuwe
productiecredential of externe schrijf-/verzendactie. Stripe 8/8 is historisch sandboxbewijs uit de eerste
ronde; deze ronde geen nieuwe betaling gestart. Andere interne tests zijn wel uitgevoerd.

Per sector blijft de beoordeling: intern opgeslagen keten getest; gebruiksgemak in de volledige
nieuwe ingelogde reis, verse Nova-kwaliteit, betalingsbereidheid en echte marktuitkomsten **niet gevalideerd**.
Geen verzonnen bronnen, klantcijfers, ROI of AI-antwoorden toegevoegd.

**Stopgrens:** fase 6 blijft gedeeltelijk getest. Uitvoerbare lokale/stagingcontroles zijn aangevuld;
QA-herstel, vijf volledige ingelogde reizen/Nova-tests, externe klantkoppelingen, exacte nieuwe-commit-CI
(en voorlopig het diepgaande scanresultaat) blijven expliciet open volgens hun afhankelijkheid.
Geen fase 7, productieactie of automatische AI-uitvoering gestart.

## 13. Beveiligingsreparaties na de diepgaande scan — 8 december 2026

De diepgaande scan op commit **840e03b** meldt één kritieke bevinding en zeven waarschuwingen.
De eigenaar bevestigde dat er nog geen afgeschermde stagingtestmailbox bestaat; er is daarom geen herstelmail
verstuurd en QA-herstel blijft geblokkeerd.

### 13.1 Kritiek: het publieke aanvraagformulier kon een bestaand CRM-contact overschrijven

`submit_public_lead` zocht een bestaand CRM-contact op het door de bezoeker opgegeven e-mailadres en vulde
diens lege telefoonveld vanaf dat adres aan. Iedere internetbezoeker kon zo een contactrecord van een bedrijf
veranderen, zonder toestemming van dat bedrijf of van dat contact.

**Reparatie:** `docs/proposals/0099_lead_contact_phone_protection.sql` herschrijft die functie zonder de
telefoonoverschrijving. Een aanvraag van een onbekend adres blijft gewoon een nieuw contact aanmaken met het
eigen nummer; een bestaand contact houdt zijn eigen gegevens. Het nummer van de bezoeker blijft wél bewaard in
de onveranderlijke snapshot van die aanvraag zelf (`lead_submissions.phone`), zodat het bedrijf de vraag nog
steeds volledig ziet. Daarna kan alleen een aangemeld werkruimtemember een contact bewerken.

**Bewijs:** `bun scripts/staging/try-proposal.ts docs/proposals/0099_lead_contact_phone_protection.sql
tests/proposals/0099_lead_contact_phone_protection.test.sql` → `PASS … _RESULT pass=6 fail=0`, volledig
teruggedraaid, migratieledger onveranderd (57). De zes controles: de aanvraag wordt aangenomen, het bestaande
contact houdt zijn lege telefoon, de aanvraag bewaart wél het opgegeven nummer, er ontstaat geen duplicaat,
en een nieuw adres wordt nog steeds met zijn eigen nummer geopend. De proef gebruikt uitsluitend een bestaande,
expliciet gemarkeerde QA-identiteit; er is geen account aangemaakt, bevestigd of gewijzigd.

**Niet toegepast op de gedeelde database:** de eigenaar verbiedt gedeelde databasewijzigingen. Het voorstel
blijft liggen tot aparte goedkeuring; de bevinding blijft actief, niet genegeerd of verborgen.

### 13.2 Waarschuwingen: terugkeeradres na Stripe zonder controle

Vier bevindingen (checkout en abonnementsportaal, elk twee keer gemeld) accepteerden een door de aanroeper
gekozen terugkeeradres zonder te controleren of het tot deze app behoort.

**Reparatie:** `src/lib/billing-return-url.ts` laat alleen een adres op de eigen website toe, en
`src/lib/billing.functions.ts` past die controle toe vóór Stripe wordt aangeroepen, voor zowel checkout als
portaal.

**Bewijs:** `src/test/billing-return-url.test.ts` — 5/5 geslaagd: eigen pagina toegestaan, andere website
geweigerd, look-alike domein geweigerd, ander poortnummer geweigerd, niet-webadres geweigerd.
**Beperking:** de echte betalingsstroom is niet ingelogd doorlopen, omdat geen veilige stagingaanmelding
beschikbaar is; de controle zelf is unit-getest.

### 13.3 Overige bevindingen: onderzocht, niet gewijzigd

| Bevinding | Oordeel |
| --- | --- |
| Werkruimtemember kiest de specialist voor een AI-beoordeling | Bewust ontwerp: de beoordeling is advies, verandert geen resultaat en blijft binnen de eigen werkruimte. |
| Websiteanalyse naar een door de gebruiker gekozen publieke website | Bestaande bron-toestemmingslijst en schema-validatie; de functie haalt alleen publieke pagina's op. |
| Afbeeldingslinks blijven tot één uur gelden na intrekken | Getekende links hebben een korte geldigheid; dit is de bestaande ontwerpgrens. |
| Publiek leesbare `rate_limit_policies` | Globale configuratie zonder tenantdata; least-privilege-aanpassing wacht op aparte goedkeuring (sectie 12.4). |

Geen bevinding is genegeerd, verborgen of als opgelost gemarkeerd.

### 13.4 Controles van deze ronde

- Volledige testsuite: **167 bestanden / 1.229 tests geslaagd**, 0 mislukt.
- Stagingproef 0099: 6/6 geslaagd, volledig teruggedraaid, migratieledger onveranderd.
- Bouw: `build OK`.
- Gedeelde database: geen enkele wijziging. 0096–0098 en 0099 zijn niet toegepast.

## 13. Afrondingsronde (8 dec 2026)

**GitHub/CI:** `cc10e27` gesynchroniseerd, PR #1; ESLint, Unit tests, Production build, Secret scan, Dependency audit: success. Deze ronde voegt alleen tests en documentatie toe; CI hiervoor draait na platformsynchronisatie.

**CRM-fix (voorstel 0099, alleen rollback op staging, niet live):** 13/13 — leeg nummer blijft leeg, gevuld nummer (+32 499…) blijft ongewijzigd, snelle herhaling van 3 aanvragen wijzigt geen contact en maakt geen duplicaat, aanvraag-snapshot blijft bewaard, nieuw contact krijgt eigen nummer. Echte parallelle verbindingen zijn niet getest (rollback-data is niet zichtbaar voor een tweede verbinding); gelijktijdigheid steunt op de advisory lock per werkruimte+e-mail, `FOR UPDATE` en het ontbreken van elk update-pad. Restrisico: live database draait nog de oude functie tot 0099 is goedgekeurd.

**Stripe-terugkeeradres (code):** 14/14 unit-tests — eigen pagina's (ook gecodeerd pad/fragment) toegestaan; andere site, look-alike domein, andere poort, http-downgrade, userinfo-trucs, protocol-relatief, relatief, `javascript:`/`data:`, open-redirect-parameter geweigerd.

**Beveiligingsbevindingen:** 4 Stripe-bevindingen gemarkeerd als opgelost (codefix + tests). Actief: CRM-telefoon (kritiek, fix wacht op live goedkeuring 0099), `rate_limit_policies` leesbaar (geen tenantdata; least-privilege voorstel nodig), AI-reviewerrol kiesbaar (advies-only, eigen werkruimte), websiteanalyse met gekozen URL (allowlist/limiet), gedeelde fotolinks tot ±1 uur geldig.

**Testsoorten:** echte browserstromen = Playwright op staging (uitgelogd: registratievalidatie, routebescherming, auth-foutscenario's met onderschepte POST's). Echte externe dienst = Stripe sandbox 8/8. Synthetisch/intern = SQL-rollbacksuites (incl. vijf sectorketens, 0099), vitest-unit-tests.

**Nog geblokkeerd:** ingelogde klantreizen en interactieve Nova-tests (geen QA-wachtwoorden, geen afgeschermde testmailbox; herstelmails blijven uit), integratietests (geen geautoriseerde klanttestaccounts).

## 13. Voorbereidende hardening (ronde na 19c30a4)

- CI op exact `19c30a4`: Secret scan, Dependency audit, ESLint, Production build, Unit tests — alle vijf geslaagd.
- Voorstellen, elk afzonderlijk, **niet uitgevoerd** op de gedeelde database; staging-proefrun in één teruggedraaide transactie (migratieledger blijft 57):
  - 0099 CRM-telefoon: 13/13. Rollback: `docs/proposals/rollback/0099_rollback.sql` (brengt het lek terug).
  - 0100 limietregels least-privilege: 7/7. Rollback: `docs/proposals/rollback/0100_rollback.sql`.
  - 0101 bestandsverwijdering door werkruimtebeheerder: 6/6. Rollback: `docs/proposals/rollback/0101_rollback.sql`. Impact: alleen het verwijderbeleid van `execution-files`; uploaders behouden hun recht, beheerders krijgen het erbij.
- Websiteanalyse (code, `src/lib/website-scope.ts`): alleen de geregistreerde website en echte subdomeinen; ander domein alleen met `confirmOtherDomain` en maximaal één ander domein per bedrijf per dag; nagemaakte domeinen geweigerd; controle vóór limiet, ophalen of credits, dus een weigering kost niets. Tests: `src/test/website-scope.test.ts`.
- Fotolinks (code): de voorbeeldgalerij maakt geen deelbare link meer maar haalt het bestand op als de kijker, zodat opslagtoegang bij elke opvraging gecontroleerd wordt en intrekking of verwijdering onmiddellijk werkt. Beheerders verwijderen bij het wissen van een bijlage ook het bestand (effectief na 0101).
- Restrisico, zichtbaar gelaten: kiesbare AI-reviewer (advies, eigen werkruimte, geen uitvoering zonder menselijke goedkeuring).
- Geblokkeerd: ingelogde klantreizen en interactieve Nova-tests (geen QA-inloggegevens, geen afgeschermde testmailbox); externe integratietests (geen geautoriseerde testaccounts).
