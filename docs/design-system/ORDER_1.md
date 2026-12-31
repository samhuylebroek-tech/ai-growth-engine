# Order 1 — geïmplementeerd Upnova-designsysteem

## Oplevering

De bestaande gedeelde vormgeving is vernieuwd; geen nieuwe architectuur, alternatieve app of extra menu. De huidige U/pijl-merkidentiteit, favicon en letterfamilies blijven herkenbaar. Bricolage Grotesque verzorgt de koppen, Inter de bediening en leestekst; hiërarchie, letterspatiëring en regelafstand zijn gestandaardiseerd.

- `src/styles.css`: complete semantische lichte/donkere kleuren, indigo-acties, amber Nova-accent, neutrale oppervlakken, statuskleuren, focus, ruimte, radius, drie schaduwlagen en verminderde beweging. Herbruikbare `surface-panel`, `page-container`, `section-space`, `filter-bar` en `icon-well`.
- `src/components/ui/`: knoppen, kaarten, badges, invoer, tekstvelden, selecties, tabellen, tabs, dialogs, bevestigingsdialogs, sheets, popovers, dropdowns, tooltips, meldingen, toastfeedback, checkbox/switch, skeletons en voortgangsbalken vernieuwd. Bestaande exports, callbacks en overrides blijven behouden.
- `src/components/app/status.tsx` en `field.tsx`: rustiger schermkoppen zonder standaard scheidingskader, uniforme panelen, lege toestanden en zichtbare veldnamen.
- `src/components/app/nova-avatar.tsx`: bestaand Nova-gezicht met het nieuwe amber-accent; geen nieuw beeld of externe media.
- `src/components/public/experience.tsx`: dezelfde oppervlakken, pictogramstandaard, marges, sectieafstand en merkaccenten op de bestaande website.
- `src/test/design-system-interactions.test.tsx`: zes blijvende interne tests voor disabled acties, linksemantiek, formulierinvoer/ref, openen/sluiten van dialogs, switch/checkbox en tabselectie.

Standaardknoppen en invoervelden hebben een hoogte van minimaal 44 px; compacte desktopvarianten blijven mogelijk. Overlays passen binnen de viewport en lange inhoud kan intern scrollen. Foutvelden hebben `aria-invalid`-vormgeving zonder wijzigingen aan validatie of bedrijfsregels.

## Bewezen controles

- Zes nieuwe gedeelde-interactietests: 6/6 groen (interne DOM-tests, geen echte gebruikersaccounts).
- Eerste volledige regressie: 200 bestanden, 1.374 tests groen. De definitieve herhaling inclusief het nieuwe testbestand wordt hieronder afzonderlijk geregistreerd.
- Lint: exit 0, 0 fouten, 59 bestaande waarschuwingen.
- Platformtypecontrole: laatste inhoudelijke codewijziging `build OK`; de eerdere testtypefout is gecorrigeerd.
- Productiebuild: exit 0, client- en serverbundels gegenereerd; niet gepubliceerd.
- Browser: `/`, `/pricing`, `/auth`, `/sectors` op 1280×1800 en 390×844, licht én donker: 16 visuele routecontroles zonder horizontale paginaoverloop of JavaScript-paginafouten.
- Op elk van deze 16 controles: 11 semantische tekstkleurparen boven 4,5:1; laagste gemeten verhouding 6,05:1 licht en 7,86:1 donker. Dit bewijst die tokenparen, niet volledige WCAG-conformiteit van elk scherm of elke transparante kleurcombinatie.
- Invoerrand en focuskleuren: 3 semantische niet-tekstparen ≥3:1 op desktop/mobiel en beide thema’s. Tijdens een extra brede herhaling waren incidentele React-herstelmeldingen zichtbaar; de afzonderlijke controle slaagde. Dit is geen bewijs dat elke hydration-waarschuwing verdwenen is; bestaande tijdelijke style-attribuutwaarschuwingen zijn in het extra bewijs zichtbaar.
- Aanmeldformulier: invoer blijft bewerkbaar, toetsenbordfocus zichtbaar en invoerhoogte ≥44 px, op beide schermformaten en thema's. Geen formulier verzonden.
- Aanvullend 320×844 en 768×1024: privacykeuzevenster, registratie-invoer en wachtwoordherstellayout normaal bediend, zonder overloop of paginafouten; geen account of herstelmail aangevraagd.
- Bestaande aanmeldgrens `/app/overview`: 2/2 redirects naar aanmelden, zonder beveiligingsomweg.
- De privacykeuze is via normale bediening ingesteld voor de visuele controles. Bestaande lokale `/cdn-cgi/trace`-404's blijven zichtbaar in het bewijs; deze consent-regiocontrole is geen nieuwe designfout en is niet aangepast.

## Grenzen

Geen veilige ingelogde QA-sessie beschikbaar: de daadwerkelijke sidebar, Company brain, dashboards, inhoudelijke tabellen en Nova-panelen zijn niet interactief als ingelogde gebruiker geaccepteerd. Hun gedeelde vormgeving is gewijzigd, maar niet elke schermspecifieke override of mobiele combinatie is daarmee bewezen. Dit is een designfundament, geen claim dat alle productschermen of het volledige masterplan voltooid zijn.

Geen routes, bedrijfslogica, sessies, rechten, RLS, gegevens, migraties, integraties of externe instellingen gewijzigd. Geen merge of deployment. De logo-geometrie en favicon zijn onveranderd.

## Definitieve regressie en GitHub

Definitieve volledige regressie: **201 bestanden / 1.380 tests groen**, exit 0, inclusief de zes nieuwe interactietests. Laatste lint: 0 fouten / 59 waarschuwingen. Aanvullend tien browsercontroles op privacy, cookies, voorwaarden, reset-password en about (desktop/mobiel) zonder horizontale overloop of paginafouten.

De uitgangscommit `9e4e0c1` staat op GitHub; PR #1 open, niet gemerged; Secret scan, Production build, ESLint, Unit tests en Dependency audit success. Dit is nadrukkelijk niet de CI-status van deze nieuwe opdracht. De exacte nieuwe commit en zijn GitHub-status worden na commit gecontroleerd en in de afsluiting gemeld. Een lokale commit is geen bewijs van synchronisatie of CI-succes.
