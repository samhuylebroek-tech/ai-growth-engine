# Fase C — afsluiting en beslispunten

Controle: 10 december 2026. Aanvulling op `PHASE_C_REPORT.md`; geen herbouw of nieuwe architectuuranalyse. Fase D niet gestart.

## 1. Conceptbewaring voor bewerkers

### Bevestigde huidige situatie

Alleen-lezen controle van de actuele `public.workspace_extensions`-policies:

- `admins write ext`: permissieve ALL-policy met `has_org_role(org_id, 'admin')` én `org_id = ws_org(workspace_id)` in zowel USING als WITH CHECK.
- `members read ext`: permissieve SELECT-policy voor organisatieleden, gecombineerd met restrictieve werkruimteleestoegang vanaf viewer.
- Restrictieve INSERT/UPDATE/DELETE-policies vereisen werkruimtetoegang vanaf member. Deze beperken bestaande schrijfrechten, maar verlenen geen zelfstandig schrijfrecht aan bewerkers.
- `has_workspace_role` controleert een actieve organisatie, organisatierol én expliciete werkruimtetoewijzing; alleen de organisatie-eigenaar is uitgezonderd van de toewijzingseis. De effectieve werkruimterol is begrensd door de organisatierol.
- De primaire sleutel is `(workspace_id, extension_key)`; organisatie en werkruimte hebben afzonderlijke foreign keys. Deze foreign keys alleen bewijzen niet dat beide bij elkaar horen: de organisatie-/werkruimtecontrole blijft noodzakelijk.

Een organisatiebewerker mist dus **permissieve INSERT- en UPDATE-toegang** voor onboardingconcepten. DELETE is niet nodig. `extensions.manage` in de app vereist eveneens organisatie-admin. De conceptmelding gebruikt deze bestaande grens; expliciete bedrijfs-/antwoordbevestiging gebruikt een ander, bestaand recht.

### Kleinst afgebakende veilige oplossing — uitsluitend voorstel

Aanbeveling: één afzonderlijke, rolgecontroleerde SQL-schrijfprocedure voor onboardingconcepten, met een kleine aanpassing van de bestaande opslagadapter. Geen algemene verlaging van `extensions.manage`, geen verruiming van alle extensiepolicies, geen nieuwe tabel en geen wijziging van gebruikersrollen.

De procedure moet:

1. Alleen een ingelogde gebruiker met effectieve werkruimterol editor of hoger toelaten, via de bestaande werkruimterolcontrole.
2. De organisatie uit de werkruimte afleiden en aangeleverde organisatie-/werkruimtecombinaties verifiëren; toegang bij iedere aanroep opnieuw controleren.
3. Alleen de zeven exacte sleutels `onboarding-draft-v1:basics`, `:customers`, `:sales`, `:challenges`, `:resources`, `:ambitions` en `:constraints` toelaten. De verkorte notatie betekent telkens dezelfde volledige prefix.
4. Alleen concept-JSON versie 1 met begrensde baseline en payload toelaten; `enabled=false` afdwingen. De huidige adaptergrens is 100.000 tekens; een servergrens en UTF-8-bytebegrenzing moeten expliciet worden getest.
5. Alleen invoegen of inhoud bijwerken op de oorspronkelijke identiteit; geen organisatie, werkruimte of sleutel verplaatsen en geen rijen verwijderen.
6. De bestaande compare-and-set behouden, een nieuwere tijdstempel in de procedure bepalen en gelijktijdig invoegen/conflicten atomair weigeren.
7. Geen bedrijfsfeiten, bevestigingen, andere extensies of AI-kennis wijzigen; geen service-roleclient in de app gebruiken.
8. Een vast SQL-search_path en beperkte EXECUTE-grants krijgen; alle autorisatie expliciet controleren, omdat SECURITY DEFINER de gewone RLS-afdwinging voor deze schrijfhandeling kan omzeilen.

Een alternatief is twee zeer smalle permissieve INSERT/UPDATE-policies. Alleen die toevoegen is echter onvoldoende om bij UPDATE verplaatsing tussen twee toegankelijke werkruimtes uit te sluiten en de conceptinhoud betrouwbaar te begrenzen. Daarvoor zijn aanvullende afdwingingsmaatregelen nodig. De afgebakende procedure houdt het publieke schrijfoppervlak kleiner en bestaande RLS-policies intact.

**Zonder databasewijziging mogelijk? Nee, niet voor duurzame bewaring van onbevestigde bewerkersconcepten binnen de huidige structuur.** Een schermcontrole versoepelen wordt nog steeds door RLS geweigerd. Browseropslag, automatisch bevestigen, admin-impersonatie of een privileged client zijn geen veilige vervanging. Onbevestigde inhoud blijft bewust gescheiden van bevestigde kennis.

**Impact op isolatie:** bestaande leespolicies en algemene extensierechten blijven ongewijzigd. Alleen de nieuwe procedure geeft extra, beperkte schrijfbevoegdheid. Daarom moeten tests organisatie-/werkruimtewissels, ontbrekende toewijzing, ingetrokken toegang, viewer/member-weigering, ongeldige sleutels, verplaatsingspogingen en twee gelijktijdige tabbladen aantoonbaar afdekken vóór acceptatie. Concepten blijven gedeeld per werkruimte en stap, niet privé per bewerker; conflictcontrole blijft vereist.

### Duidelijke melding behouden

De bestaande Nederlandse melding staat boven de bewerkbare invoer in zowel de basisstap als de vraaggroepen:

> Conceptbewaring is momenteel alleen beschikbaar voor organisatie-eigenaars en beheerders. Je kunt als bewerker nog bevestigen, maar onbevestigde wijzigingen blijven niet bewaard na herladen.

De Engelse en Franse varianten bevatten dezelfde beperking. Bij niet-bewaarde invoer is een browserwaarschuwing bij verlaten geregistreerd; deze is afhankelijk van browsergedrag en gebruikersinteractie en is geen opslaggarantie. Bij fouten/conflicten blijven afzonderlijke meldingen beschikbaar. Deze bestaande uitleg is gecontroleerd in de broncode; de ingelogde visuele en toetsenbordacceptatie blijft open. Geen nieuwe appcode was nodig voor deze opdracht.

**Exacte toestemming die nodig is:** afzonderlijke goedkeuring om deze beperkte schrijfprocedure en adapteraanpassing te implementeren en uitsluitend op de aantoonbaar geïsoleerde stagingomgeving te beproeven, zonder algemene extensierechten, gebruikersrollen of de gedeelde Lovable Cloud-omgeving te veranderen. Dit rapport is geen uitvoeringsgoedkeuring. Een eventuele latere toepassing buiten staging vereist opnieuw afzonderlijke toestemming.

## 2. GitHub en PR #1

- `15f95ea55cfea93278d6bf6f5c6a1beb20a43fd9`: beschikbaar op GitHub. GitHub compare bevestigt dat dit de voorouder is van PR HEAD, met precies één volgende commit en nul ontbrekende commits.
- `1dbcec65295229fb20051ad77325d5ca6f20afe7`: beschikbaar op GitHub; identiek aan gecontroleerde lokale HEAD en PR HEAD.
- PR #1 is **open**, doelbranch `main`, niet gemerged. De implementatie, gedeelde documentenworkflow, conceptadapter, onboardingroute en het fase-C-rapport zijn op deze exacte PR HEAD gecontroleerd via GitHub.
- CI op `1dbcec6`: **Dependency audit, Unit tests, Production build, Secret scan en ESLint alle success**.
- Bewijs: <https://github.com/samhuylebroek-tech/ai-growth-engine/actions/runs/48529972129> en <https://github.com/samhuylebroek-tech/ai-growth-engine/pull/1>.
- Nuance: voor `15f95ea` leverde de exacte-commitzoekopdracht geen afzonderlijke Actions-run op. De groene controles horen bij de daaropvolgende rapportcommit `1dbcec6`, die de implementatie bevat. Geen afzonderlijk CI-succes op `15f95ea` geclaimd.
- Geen inhoudelijke synchronisatieafwijking gevonden. De eerdere roadmapmelding dat fase-C-synchronisatie nog ontbreekt is met dit bewijs achterhaald.

Dit afsluitdocument is een latere documentatiewijziging; de bovenstaande CI-uitslag mag niet als bewijs voor een nog niet uitgevoerde CI-run op die nieuwe commit worden gebruikt.

## 3. Praktijkacceptatie met veilige QA-toegang

Alle onderstaande stromen zijn **nog niet getest met een echte ingelogde browsergebruiker**. Gebruik uitsluitend synthetische bedrijfsinformatie, testbestanden en een goedgekeurd account op aantoonbaar geïsoleerde staging. Geen echte klantgegevens of directe accountmutaties.

| Onderdeel | Concrete handelingen en verwacht resultaat | Voorwaarde / blocker |
| --- | --- | --- |
| Volledige onboarding | Basis → documenten → alle zes vraaggroepen → samenvatting; vooruit/terug, optionele vragen overslaan, ontbrekende gegevens en bestaande `section=plan&goal=…` controleren. Alleen expliciete bevestiging verandert kennis. | Normale QA-aanmelding en toegewezen testwerkruimte. |
| Websiteanalyse | Toegestane testwebsite analyseren; fout/ongeldig adres en afwijkend domein weigeren zonder ongewenste AI-aanroep; bevindingen blijven onbevestigd tot eigen keuze. Herhalen na herladen en oudere profielrevisie. | QA-account, toegestaan testdomein, actieve testentitlements/credits; expliciete toestemming voor een echte metered testaanroep en benodigde externe fetch. Geen klantenwebsite zonder toestemming. |
| Documentupload en extractie | Kleine toegestane testbestanden uploaden; type-/limietfouten, extractie, foutafhandeling en expliciete feitenbevestiging controleren. Dezelfde documenten zichtbaar in wizard en `/app/documents`. Andere werkruimte krijgt geen toegang. | QA-account met uploadrecht, geïsoleerde testopslag; toestemming voor eventuele metered extractie. Geen productiebestanden. |
| Concept bewaren en herladen | Als beheerder autosave, hard reload, terug/vooruit, twee tabbladen, netwerkfout/herpoging en nieuwe bevestigde baseline testen; geen dubbel doel. Wissel werkruimte en controleer dat invoer niet meeverhuist. | QA-beheerder met expliciete toewijzing; tweede testwerkruimte. |
| Bewerkersbeperking | Als bewerker melding zichtbaar; invoer mag niet als bewaard worden gepresenteerd; bestaande expliciete bevestiging testen. Viewer kan niet bevestigen. | QA-bewerker en viewer met afgebakende testrechten. Bewerkersconcepten daadwerkelijk bewaren blijft apart geblokkeerd door de rechtenbeslissing. |
| Mobiele bediening | Op 390 px breed en desktop 1280 px: stapnavigatie, tekstvelden, toetsenbord, focusvolgorde, upload, fout-/bewaarmeldingen en primaire knoppen; geen horizontale overloop. | Ingelogde QA-browser. Een echte telefooncontrole blijft aanvullend nodig voor virtueel toetsenbord/bestandskiezer. |
| Overgang naar bedrijfsanalyse | Vanuit samenvatting naar `/app/profile`; alleen bevestigde website-/document-/antwoordfeiten aanwezig, juiste werkruimte, geen automatische betaalde analyse door navigatie; ontbrekende kennis eerlijk tonen. | QA-account en bevestigde synthetische testfeiten; voor een handmatig gestarte AI-analyse ook goedgekeurde testcredits. |

Vooraf nodig: veilige staging-URL, normale geldige QA-login zonder gedeelde accounts te wijzigen, passende bestaande testrollen/toewijzingen en veilige testbestanden. Als herstel nodig is, eerst aantoonbaar geïsoleerde mailopvang en afzonderlijke toestemming; geen herstelmail nu. Er is in deze ronde geen QA-login of mailflow uitgevoerd en geen nieuwe QA-toegang bewezen.

## 4. Testbewijs en grenzen van deze ronde

- Opnieuw uitgevoerde gerichte tests: **3 bestanden, 21/21 geslaagd** (`onboarding-draft`, `onboarding-draft-screen`, `onboarding-flow`).
- Opslagadaptertests zijn intern; schermtests gebruiken een gemockte opslag en een DOM-testomgeving, geen echte database of aangemelde browser. Remount in deze tests bewijst geen echte browserreload.
- De eerdere 12 desktop-/mobiele browsercontroles bewijzen alleen de aanmeldgrens, niet de wizard achter die grens. Geen nieuwe browseracceptatie of volledige regressieronde uitgevoerd.
- De eerdere 200 bestanden/1.375 tests, lint en build blijven het eerdere fase-C-bewijs; de actuele vijf groene GitHub-jobs zijn hierboven aan de exacte commit gekoppeld.
- In deze ronde alleen afsluitdocumentatie en actuele roadmap bijgewerkt. Geen appcode, rechten, migratie, databasegegevens, productieconfiguratie, integratie, mail, merge of deployment gewijzigd.

## Afsluitstatus

Fase C is technisch opgeleverd binnen de bewezen grenzen, maar niet volledig praktijkgeaccepteerd. Overblijvend: veilige QA-toegang voor de genoemde gebruikersstromen, expliciete testaanroeptoestemming waar nodig, en een afzonderlijk besluit over bewerkersconcepten. Fase D blijft niet gestart.