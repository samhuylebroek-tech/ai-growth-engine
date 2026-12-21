import { defineArea } from "../define";

// Public legal, privacy, cookie and consent text. The provider and retention values are owner-confirmed.
export const legal = defineArea("legal", {
  en: {
    "legal.provider": "Upnova",
    "legal.version": "Version 9 December 2026",
    "legal.nav.privacy": "Privacy",
    "legal.nav.cookies": "Cookies",
    "legal.nav.terms": "Terms",
    "legal.nav.contact": "Contact",
    "legal.back": "Back to Upnova",
    "legal.support.unconfigured":
      "A monitored public support and privacy email address has not been configured yet. Signed-in users can use Settings → Privacy & data for an export or deletion request.",
    "legal.p.title": "Privacy policy",
    "legal.p.intro":
      "This policy explains how Upnova processes personal data. It describes the current service; it is not a compliance certification.",
    "legal.p.controller.t": "Who is responsible",
    "legal.p.controller.d":
      "Upnova provides the Upnova service and is responsible for account, billing and website-visitor data. For business content that a customer enters or uploads, the customer determines the purpose and Upnova processes it to provide the service.",
    "legal.p.data.t": "Data we process",
    "legal.p.data.d":
      "Depending on how you use the service, this can include your name, email address, organization and workspace memberships, business details and confirmed facts, documents, tasks, campaigns, CRM contacts, enquiries and their consent text, conversations with Nova, recorded results and costs, plan and credit usage, and security or audit events. Integration data is processed only after you configure a connection. When someone sends a public enquiry form, we keep a one-way fingerprint of the connection for at most one day to limit misuse; the address itself is not stored.",
    "legal.p.use.t": "Why we use it",
    "legal.p.use.d":
      "We use this data to provide and secure the service, save your work, prepare requested AI output, show provenance and approvals, administer plans and credits, investigate failures and handle your requests. We do not sell personal data and we do not use private customer content for advertising.",
    "legal.p.basis.t": "Legal grounds",
    "legal.p.basis.d":
      "The applicable ground depends on the processing: performing the customer contract, legitimate interests such as service security and reliability, legal obligations such as accounting, or consent where requested, for example for a public enquiry or optional click measurement. Consent can be withdrawn for future processing.",
    "legal.p.ai.t": "AI processing",
    "legal.p.ai.d":
      "Nova and the specialists process selected business context only after an eligible user starts a request. AI output is saved privately, labelled by evidence status and never proves execution. External actions require the configured capability and the required human approval. Model providers receive the bounded prompt and relevant context needed for that request, not unrestricted access to the workspace.",
    "legal.p.share.t": "Who receives data",
    "legal.p.share.d":
      "Lovable provides hosting, visitor analytics and the Lovable Cloud backend, authentication, database and file storage. Lovable AI Gateway routes requested AI calls to the configured model provider. Google and Microsoft can process sign-in data when you choose those sign-in methods. Stripe processes subscription and payment data in the currently authorized test environment only. Google Fonts supplies the typefaces loaded by public pages. A customer-configured integration receives or returns only the data needed for that connection. No advertising pixel is installed.",
    "legal.p.analytics.link": "Lovable privacy policy",
    "legal.p.analytics.t": "Lovable visitor analytics",
    "legal.p.analytics.d":
      "Lovable's analytics uses no cookies, stores nothing on the visitor's device, doesn't keep IP addresses and doesn't identify visitors. Lovable collects this data for us. Its privacy policy explains how it handles it.",
    "legal.p.analytics.items":
      "It records pages visited, where visitors came from, their country, browser, operating system and device type, how long they stay, how fast pages load, errors, and clicks on buttons and links. This app does not send its own analytics events. Detailed data is kept for 90 days and daily summaries for a year.",
    "legal.p.analytics.when":
      "Where we ask first, we record clicks and other actions only after you accept. Elsewhere, we record them until you say no. If your browser sends a Global Privacy Control signal, we never record them. Your choice is saved in your browser for 6 months after you reject and 12 months after you accept.",
    "legal.p.analytics.basic":
      "We count basic visit statistics for every visitor, whatever you choose on our cookie banner: pages visited, time on page, page speed and errors. This uses no cookies and doesn't identify you.",
    "legal.p.hosting.t": "Strictly necessary hosting cookie",
    "legal.p.hosting.d":
      "Our hosting provider sets one strictly necessary cookie. It makes sure every page you load comes from the same version of the site. It holds no information about you and expires within 7 days.",
    "legal.p.retention.t": "Retention and deletion",
    "legal.p.retention.d":
      "After an account ends, customer content and workspace data are retained for 90 days for recovery and an orderly handover, then deleted through the deletion procedure. A deletion request does not erase data immediately. Billing, legal or security records may require a separate, documented retention ground and period; they are not kept merely for convenience. Backups and provider deletion schedules can affect when every copy disappears.",
    "legal.p.rights.t": "Your rights",
    "legal.p.rights.d":
      "Depending on your location and role, you can request access, correction, export, deletion, restriction, objection or withdrawal of consent. Signed-in users can export their own data and submit a deletion request under Settings → Privacy & data. Organization administrators remain responsible for requests about their customer and CRM records. We may need to verify authority before acting.",
    "legal.p.security.t": "Security and incidents",
    "legal.p.security.d":
      "The service uses authenticated access, tenant and workspace access rules, private file storage, approval controls and audit records. No online service is risk-free. Confirmed incidents are handled through the incident-response procedure, including assessment of notification duties.",
    "legal.p.transfer.t": "International processing",
    "legal.p.transfer.d":
      "Hosting, AI, sign-in and integration providers can process data in other countries. Where required, the customer contract and provider terms must include an appropriate transfer mechanism. The applicable provider and destination depend on the features you enable.",
    "legal.p.contact.t": "Contact and complaints",
    "legal.p.contact.d":
      "You can contact Upnova about privacy or use the in-product privacy controls. You can also complain to the data-protection authority where you live or work.",
    "legal.c.title": "Cookie and browser-storage notice",
    "legal.c.intro":
      "This notice lists the cookies and browser storage used by Upnova. Necessary storage supports sign-in, security, language and saved preferences. Optional measurement follows your analytics choice.",
    "legal.c.necessary.t": "Necessary cookies and storage",
    "legal.c.necessary.d":
      "The sign-in service keeps session tokens in browser storage so you remain signed in. A short-lived protected cookie supports secure OAuth sign-in. The language cookie remembers English, Dutch or French for up to a year. Theme, interface preferences, consent answers and some unfinished drafts are stored locally in your browser. Session storage is also used for the destination after sign-in and temporary drafts. These do not serve advertising.",
    "legal.c.hosting.t": "Hosting",
    "legal.c.hosting.d":
      "Our hosting provider sets one strictly necessary cookie. It makes sure every page you load comes from the same version of the site. It holds no information about you and expires within 7 days. The cookie banner does not block this cookie.",
    "legal.c.analytics.t": "Analytics",
    "legal.c.analytics.d":
      "Lovable's analytics uses no cookies, stores nothing on the visitor's device, doesn't keep IP addresses and doesn't identify visitors. Basic visits, time on page, page speed and errors are counted for every visitor. Click measurement follows your consent choice and Global Privacy Control. Detailed data is kept for 90 days and daily summaries for a year.",
    "legal.c.choice.t": "Your choice",
    "legal.c.choice.d":
      "Reject all and Accept all apply to optional analytics. Your choice is saved in your browser for 6 months after you reject and 12 months after you accept. Where we ask first, clicks and other actions wait for acceptance. Elsewhere they are measured until you reject. Global Privacy Control always rejects them.",
    "legal.c.manage": "Open cookie settings",
    "legal.c.other.t": "Other services",
    "legal.c.other.d":
      "Google Fonts loads typefaces from Google. Choosing Google or Microsoft sign-in takes you to that provider, which processes data under its own policies. No advertising pixel or advertising-cookie category is active in this app.",
    "legal.t.title": "Terms of use",
    "legal.t.intro":
      "These terms govern business use of the Upnova service. A signed customer agreement or order form takes precedence where it expressly differs.",
    "legal.t.service.t": "The service",
    "legal.t.service.d":
      "Upnova helps businesses prepare, review and measure growth work. Features can depend on plan, credits, configuration and external providers. Illustrations and synthetic demonstrations are not customer results.",
    "legal.t.account.t": "Accounts and authority",
    "legal.t.account.d":
      "Keep credentials and second factors secure. Organization owners control memberships and workspace assignments. You must have authority to enter business, customer and contact data and to connect external accounts.",
    "legal.t.content.t": "Customer content",
    "legal.t.content.d":
      "You retain responsibility for content you upload or enter, including its accuracy, lawful basis and required permissions. Do not upload unlawful content, malicious files or data you are not allowed to process.",
    "legal.t.ai.t": "AI output and evidence",
    "legal.t.ai.d":
      "AI output can be incomplete or wrong. Review facts, sources, assumptions and recommendations before relying on them. AI output is not professional legal, financial, medical or other regulated advice and does not independently verify a claim.",
    "legal.t.approval.t": "Approval and external actions",
    "legal.t.approval.d":
      "Preparing a task, campaign or content item does not prove execution. External publication, sending, spending or other configured actions require the stated approval and connection. Approval applies only to the exact approved version and parameters.",
    "legal.t.results.t": "No guaranteed results",
    "legal.t.results.d":
      "Upnova does not guarantee visibility, enquiries, sales, revenue, rankings or other business outcomes. Recorded and estimated figures remain distinguishable, and missing data is not proof of zero performance.",
    "legal.t.billing.t": "Plans, credits and external costs",
    "legal.t.billing.d":
      "Displayed prices remain indicative until confirmed in an order. AI credits pay for eligible AI usage and are not money. External advertising, provider or sending costs are separate. Test-mode billing does not create a live charge.",
    "legal.t.acceptable.t": "Acceptable use",
    "legal.t.acceptable.d":
      "Do not bypass access controls, disrupt the service, probe other tenants, misuse personal data, send unsolicited communications or use the service for unlawful, deceptive or harmful activity.",
    "legal.t.availability.t": "Availability and changes",
    "legal.t.availability.d":
      "We can improve, restrict or discontinue features for security, legal, provider or operational reasons. We aim to preserve saved work and explain material changes, but uninterrupted availability is not promised.",
    "legal.t.liability.t": "Responsibility",
    "legal.t.liability.d":
      "Each party's responsibility is limited to what applicable law and the customer agreement permit. Nothing excludes responsibility that cannot legally be excluded. You remain responsible for decisions and external actions you approve.",
    "legal.t.end.t": "Ending an account",
    "legal.t.end.d":
      "After an account ends, customer content and workspace data are retained for 90 days before deletion through the deletion procedure. Export needed records beforehand. Legal, billing and security records can require separate retention.",
    "legal.t.contact.t": "Contact",
    "legal.t.contact.d":
      "Questions about these terms can be raised with Upnova through the configured support channel.",
    "legal.account.tab": "Privacy & data",
    "legal.account.title": "Your privacy and data",
    "legal.account.desc":
      "Export your own account data and manage deletion requests. Shared business content is not included in the personal export.",
    "legal.account.exportTitle": "Personal data export",
    "legal.account.exportDesc":
      "Includes your profile, memberships, own conversations and deletion requests. Credentials, other people's data and shared workspace records are excluded. Additional access requests require review.",
    "legal.account.export": "Prepare my export",
    "legal.account.preparing": "Preparing…",
    "legal.account.download": "Download JSON export",
    "legal.account.incomplete":
      "Some export sections are missing or capped; the file is marked incomplete: {parts}.",
    "legal.account.loadFailed": "Your request history could not be loaded. No changes were made.",
    "legal.account.retry": "Retry loading",
    "legal.account.historyLimited":
      "Only the latest 100 requests are shown. Prepare an export or contact Upnova for additional history.",
    "legal.account.help":
      "This page records requests, not account closure or automatic deletion. For additional access, omitted data or help with a request, contact Upnova.",
    "legal.account.explain.pending":
      "Your request is awaiting review. Nothing has been deleted or closed.",
    "legal.account.explain.retained":
      "The retention period is recorded. Account closure and eventual deletion require separate authorized handling; this status does not confirm either.",
    "legal.account.explain.cancelled":
      "This request is no longer active. This does not undo any separately completed action.",
    "legal.account.explain.rejected":
      "This request was rejected after review. Contact Upnova for the reason or further assistance.",
    "legal.account.explain.completed":
      "The request is marked completed. Ask Upnova for confirmation of which actions were carried out.",
    "legal.account.failed":
      "Your data could not be exported. Nothing was downloaded; please retry.",
    "legal.account.requests": "Deletion requests",
    "legal.account.notInstalled": "Deletion requests are not available in this environment yet.",
    "legal.account.empty": "No deletion request has been submitted.",
    "legal.account.scope.personal": "Personal account",
    "legal.account.scope.customer": "Customer account and workspaces",
    "legal.account.status.pending": "Requested · review pending",
    "legal.account.status.retained": "90-day retention started",
    "legal.account.status.cancelled": "Cancelled",
    "legal.account.status.rejected": "Rejected after review",
    "legal.account.status.completed": "Completed",
    "legal.account.retainUntil":
      "Eligible for the deletion procedure after {date}. This is not a confirmed deletion date.",
    "legal.account.cancel": "Cancel request",
    "legal.account.cancelled": "The request was cancelled.",
    "legal.account.personalTitle": "Request personal account deletion",
    "legal.account.personalDesc":
      "This submits a request; it does not delete anything now. After review, the 90-day period starts. A sole organization owner must first transfer ownership or request customer termination.",
    "legal.account.confirmPersonal":
      "I understand that this is a deletion request, not immediate deletion.",
    "legal.account.submitPersonal": "Submit personal deletion request",
    "legal.account.soleOwner":
      "Transfer ownership of every organization where you are the sole owner, or request customer termination first.",
    "legal.account.customerTitle": "End this customer account",
    "legal.account.customerDesc":
      "For {org} only. This does not delete content now. After authorized review, customer content and workspace data enter the 90-day retention period. Other organizations are unaffected.",
    "legal.account.confirmCustomer":
      "I understand the consequences for {org} and am authorized to request termination.",
    "legal.account.submitCustomer": "Request customer termination",
    "legal.account.requested": "The deletion request was saved. Nothing has been deleted.",
    "legal.account.requestFailed":
      "The request could not be saved. Try again; no deletion was performed.",
    "legal.consent.title": "Your privacy choice",
    "legal.consent.description":
      "We count visits without identifying you. If you accept, we also measure clicks. This helps us improve the site.",
    "legal.consent.reject": "Reject all",
    "legal.consent.accept": "Accept all",
    "legal.consent.settings": "Cookie settings",
    "legal.consent.necessary": "Necessary",
    "legal.consent.necessaryDesc":
      "Sign-in, security, hosting, language and saved preferences stay active.",
    "legal.consent.analytics": "Analytics, provided by Lovable",
    "legal.consent.analyticsDesc":
      "Measures visits and, when accepted, clicks. Basic visit statistics remain active.",
    "legal.consent.save": "Save choices",
    "legal.consent.gpc":
      "Your browser's Global Privacy Control signal applies. Optional measurement is off.",
    "legal.consent.dialog": "Cookie settings",
  },
  nl: {
    "legal.provider": "Upnova",
    "legal.version": "Versie 9 december 2026",
    "legal.nav.privacy": "Privacy",
    "legal.nav.cookies": "Cookies",
    "legal.nav.terms": "Voorwaarden",
    "legal.nav.contact": "Contact",
    "legal.back": "Terug naar Upnova",
    "legal.support.unconfigured":
      "Er is nog geen beheerd openbaar e-mailadres voor support en privacy ingesteld. Ingelogde gebruikers kunnen via Instellingen → Privacy & gegevens een export of verwijderverzoek doen.",
    "legal.p.title": "Privacybeleid",
    "legal.p.intro":
      "Dit beleid legt uit hoe Upnova persoonsgegevens verwerkt. Het beschrijft de huidige dienst en is geen compliancecertificering.",
    "legal.p.controller.t": "Wie is verantwoordelijk",
    "legal.p.controller.d":
      "Upnova levert de Upnova-dienst en is verantwoordelijk voor account-, facturatie- en websitebezoekgegevens. Voor bedrijfscontent die een klant invoert of uploadt, bepaalt de klant het doel en verwerkt Upnova die content om de dienst te leveren.",
    "legal.p.data.t": "Gegevens die we verwerken",
    "legal.p.data.d":
      "Afhankelijk van je gebruik kan dit gaan om je naam, e-mailadres, organisatie- en werkruimtelidmaatschappen, bedrijfsgegevens en bevestigde feiten, documenten, taken, campagnes, CRM-contacten, aanvragen met hun toestemmingstekst, gesprekken met Nova, vastgelegde resultaten en kosten, plan- en creditgebruik en beveiligings- of auditgebeurtenissen. Integratiegegevens verwerken we pas nadat je een koppeling instelt. Wanneer iemand een publiek aanvraagformulier verstuurt, bewaren we hoogstens één dag een onomkeerbare afdruk van de verbinding om misbruik te beperken; het adres zelf wordt niet bewaard.",
    "legal.p.use.t": "Waarom we ze gebruiken",
    "legal.p.use.d":
      "We gebruiken deze gegevens om de dienst te leveren en beveiligen, je werk te bewaren, gevraagde AI-resultaten voor te bereiden, herkomst en goedkeuringen te tonen, plannen en credits te beheren, storingen te onderzoeken en verzoeken af te handelen. We verkopen geen persoonsgegevens en gebruiken privécontent van klanten niet voor reclame.",
    "legal.p.basis.t": "Juridische grondslagen",
    "legal.p.basis.d":
      "De grondslag verschilt per verwerking: uitvoering van de klantovereenkomst, gerechtvaardigde belangen zoals veiligheid en betrouwbaarheid, wettelijke verplichtingen zoals administratie, of toestemming waar die wordt gevraagd, bijvoorbeeld voor een publieke aanvraag of optionele klikmeting. Toestemming kan voor toekomstige verwerking worden ingetrokken.",
    "legal.p.ai.t": "AI-verwerking",
    "legal.p.ai.d":
      "Nova en de specialisten verwerken geselecteerde bedrijfscontext pas nadat een bevoegde gebruiker een aanvraag start. AI-resultaten worden privé bewaard, gelabeld naar bewijsstatus en bewijzen nooit uitvoering. Externe acties vereisen de ingestelde mogelijkheid en de vereiste menselijke goedkeuring. Modelproviders ontvangen de begrensde prompt en relevante context voor die aanvraag, geen onbeperkte toegang tot de werkruimte.",
    "legal.p.share.t": "Wie gegevens ontvangt",
    "legal.p.share.d":
      "Lovable levert hosting, bezoekersanalyse en de Lovable Cloud-backend, authenticatie, database en bestandsopslag. Lovable AI Gateway stuurt gevraagde AI-oproepen naar de ingestelde modelprovider. Google en Microsoft verwerken aanmeldgegevens wanneer je die aanmeldmethode kiest. Stripe verwerkt abonnements- en betalingsgegevens uitsluitend in de momenteel toegestane testomgeving. Google Fonts levert de lettertypen die publieke pagina's laden. Een door de klant ingestelde integratie ontvangt of levert alleen gegevens die voor die koppeling nodig zijn. Er is geen advertentiepixel geïnstalleerd.",
    "legal.p.analytics.link": "Privacybeleid van Lovable",
    "legal.p.analytics.t": "Bezoekersanalyse van Lovable",
    "legal.p.analytics.d":
      "De analyse van Lovable gebruikt geen cookies, slaat niets op op het apparaat van de bezoeker, bewaart geen IP-adressen en identificeert bezoekers niet. Lovable verzamelt deze gegevens voor ons. Het privacybeleid van Lovable legt uit hoe het ermee omgaat.",
    "legal.p.analytics.items":
      "Vastgelegd worden bezochte pagina's, waar bezoekers vandaan kwamen, hun land, browser, besturingssysteem en apparaattype, hoe lang ze blijven, hoe snel pagina's laden, fouten en klikken op knoppen en links. Deze app verstuurt geen eigen analysegebeurtenissen. Detailgegevens worden 90 dagen bewaard en dagelijkse samenvattingen een jaar.",
    "legal.p.analytics.when":
      "Waar we vooraf toestemming vragen, meten we klikken en andere acties pas nadat je accepteert. Elders meten we die tot je weigert. Als je browser een Global Privacy Control-signaal stuurt, meten we ze nooit. Je keuze wordt in je browser 6 maanden na weigeren en 12 maanden na accepteren bewaard.",
    "legal.p.analytics.basic":
      "We tellen basisstatistieken voor elke bezoeker, ongeacht je keuze op onze cookiebanner: bezochte pagina's, tijd op de pagina, paginasnelheid en fouten. Dit gebruikt geen cookies en identificeert je niet.",
    "legal.p.hosting.t": "Strikt noodzakelijke hostingcookie",
    "legal.p.hosting.d":
      "Onze hostingprovider plaatst één strikt noodzakelijke cookie. Die zorgt dat elke pagina die je laadt uit dezelfde versie van de site komt. De cookie bevat geen informatie over jou en vervalt binnen 7 dagen.",
    "legal.p.retention.t": "Bewaring en verwijdering",
    "legal.p.retention.d":
      "Nadat een account eindigt, worden klantcontent en werkruimtegegevens 90 dagen bewaard voor herstel en een ordentelijke overdracht. Daarna volgt verwijdering via de verwijderprocedure. Een verwijderverzoek wist gegevens dus niet onmiddellijk. Facturatie-, juridische of beveiligingsgegevens kunnen een afzonderlijk gedocumenteerde grond en termijn vereisen; ze worden niet louter voor gemak bewaard. Back-ups en verwijdertijdschema's van providers beïnvloeden wanneer elke kopie verdwijnt.",
    "legal.p.rights.t": "Jouw rechten",
    "legal.p.rights.d":
      "Afhankelijk van je locatie en rol kun je vragen om inzage, correctie, export, verwijdering, beperking, bezwaar of intrekking van toestemming. Ingelogde gebruikers exporteren hun eigen gegevens en dienen een verwijderverzoek in via Instellingen → Privacy & gegevens. Organisatiebeheerders blijven verantwoordelijk voor verzoeken over hun klant- en CRM-gegevens. We kunnen eerst je bevoegdheid controleren.",
    "legal.p.security.t": "Beveiliging en incidenten",
    "legal.p.security.d":
      "De dienst gebruikt authenticated toegang, tenant- en werkruimteregels, privébestandsopslag, goedkeuringscontroles en auditregistratie. Geen onlinedienst is zonder risico. Bevestigde incidenten volgen de incidentprocedure, inclusief beoordeling van meldplichten.",
    "legal.p.transfer.t": "Internationale verwerking",
    "legal.p.transfer.d":
      "Hosting-, AI-, aanmeld- en integratieproviders kunnen gegevens in andere landen verwerken. Waar nodig moeten de klantovereenkomst en providervoorwaarden een passend doorgiftemechanisme bevatten. De provider en bestemming hangen af van de functies die je inschakelt.",
    "legal.p.contact.t": "Contact en klachten",
    "legal.p.contact.d":
      "Je kunt Upnova benaderen over privacy of de privacyfuncties in het product gebruiken. Je kunt ook klacht indienen bij de gegevensbeschermingsautoriteit waar je woont of werkt.",
    "legal.c.title": "Cookie- en browseropslagverklaring",
    "legal.c.intro":
      "Deze verklaring noemt de cookies en browseropslag van Upnova. Noodzakelijke opslag ondersteunt aanmelden, beveiliging, taal en voorkeuren. Optionele meting volgt jouw analysekeuze.",
    "legal.c.necessary.t": "Noodzakelijke cookies en opslag",
    "legal.c.necessary.d":
      "De aanmelddienst bewaart sessietokens in browseropslag zodat je aangemeld blijft. Een kortlevende beschermde cookie ondersteunt veilige OAuth-aanmelding. De taalcookie onthoudt Engels, Nederlands of Frans tot een jaar. Thema, interfacevoorkeuren, toestemmingskeuzes en sommige onafgemaakte concepten staan lokaal in je browser. Sessieopslag wordt ook gebruikt voor de bestemming na aanmelden en tijdelijke concepten. Ze dienen geen reclame.",
    "legal.c.hosting.t": "Hosting",
    "legal.c.hosting.d":
      "Onze hostingprovider plaatst één strikt noodzakelijke cookie. Die zorgt dat elke pagina die je laadt uit dezelfde versie van de site komt. De cookie bevat geen informatie over jou en vervalt binnen 7 dagen. De cookiebanner blokkeert deze cookie niet.",
    "legal.c.analytics.t": "Analyse",
    "legal.c.analytics.d":
      "De analyse van Lovable gebruikt geen cookies, slaat niets op op het apparaat van de bezoeker, bewaart geen IP-adressen en identificeert bezoekers niet. Basisbezoeken, tijd op de pagina, paginasnelheid en fouten worden voor elke bezoeker geteld. Klikmeting volgt je toestemmingskeuze en Global Privacy Control. Detailgegevens worden 90 dagen bewaard en dagelijkse samenvattingen een jaar.",
    "legal.c.choice.t": "Jouw keuze",
    "legal.c.choice.d":
      "Alles weigeren en Alles accepteren gelden voor optionele analyse. Je keuze wordt in je browser 6 maanden na weigeren en 12 maanden na accepteren bewaard. Waar we vooraf toestemming vragen, wachten klikken en andere acties op acceptatie. Elders worden ze gemeten tot je weigert. Global Privacy Control weigert ze altijd.",
    "legal.c.manage": "Cookie-instellingen openen",
    "legal.c.other.t": "Andere diensten",
    "legal.c.other.d":
      "Google Fonts laadt lettertypen van Google. Als je Google- of Microsoft-aanmelding kiest, ga je naar die provider, die gegevens onder zijn eigen beleid verwerkt. Er is geen advertentiepixel of advertentiecookiecategorie actief in deze app.",
    "legal.t.title": "Gebruiksvoorwaarden",
    "legal.t.intro":
      "Deze voorwaarden gelden voor zakelijk gebruik van de Upnova-dienst. Een ondertekende klantovereenkomst of opdrachtbevestiging gaat voor waar die uitdrukkelijk afwijkt.",
    "legal.t.service.t": "De dienst",
    "legal.t.service.d":
      "Upnova helpt bedrijven groeiwerk voor te bereiden, beoordelen en meten. Functies kunnen afhangen van plan, credits, configuratie en externe providers. Illustraties en synthetische demonstraties zijn geen klantresultaten.",
    "legal.t.account.t": "Accounts en bevoegdheid",
    "legal.t.account.d":
      "Houd inloggegevens en tweede factoren veilig. Organisatie-eigenaren beheren lidmaatschappen en werkruimtetoewijzingen. Je moet bevoegd zijn om bedrijfs-, klant- en contactgegevens in te voeren en externe accounts te koppelen.",
    "legal.t.content.t": "Klantcontent",
    "legal.t.content.d":
      "Je blijft verantwoordelijk voor content die je uploadt of invoert, inclusief juistheid, wettelijke grond en vereiste toestemmingen. Upload geen onrechtmatige content, schadelijke bestanden of gegevens die je niet mag verwerken.",
    "legal.t.ai.t": "AI-resultaten en bewijs",
    "legal.t.ai.d":
      "AI-resultaten kunnen onvolledig of onjuist zijn. Controleer feiten, bronnen, aannames en aanbevelingen voordat je erop vertrouwt. AI-resultaten zijn geen professioneel juridisch, financieel, medisch of ander gereguleerd advies en verifiëren een bewering niet zelfstandig.",
    "legal.t.approval.t": "Goedkeuring en externe acties",
    "legal.t.approval.d":
      "Een taak, campagne of contentitem voorbereiden bewijst geen uitvoering. Externe publicatie, verzending, besteding of andere ingestelde acties vereisen de vermelde goedkeuring en koppeling. Goedkeuring geldt alleen voor de exact goedgekeurde versie en parameters.",
    "legal.t.results.t": "Geen gegarandeerde resultaten",
    "legal.t.results.d":
      "Upnova garandeert geen zichtbaarheid, aanvragen, verkoop, omzet, rankings of andere bedrijfsresultaten. Vastgelegde en geschatte cijfers blijven onderscheiden en ontbrekende gegevens bewijzen geen nulresultaat.",
    "legal.t.billing.t": "Plannen, credits en externe kosten",
    "legal.t.billing.d":
      "Getoonde prijzen blijven indicatief tot ze in een opdracht zijn bevestigd. AI-credits betalen in aanmerking komend AI-gebruik en zijn geen geld. Externe advertentie-, provider- of verzendkosten zijn apart. Facturatie in testmodus veroorzaakt geen echte afschrijving.",
    "legal.t.acceptable.t": "Toegestaan gebruik",
    "legal.t.acceptable.d":
      "Omzeil geen toegangscontroles, verstoor de dienst niet, onderzoek geen andere tenants, misbruik geen persoonsgegevens, verstuur geen ongevraagde communicatie en gebruik de dienst niet voor onrechtmatige, misleidende of schadelijke activiteit.",
    "legal.t.availability.t": "Beschikbaarheid en wijzigingen",
    "legal.t.availability.d":
      "We kunnen functies verbeteren, beperken of stopzetten om beveiligings-, juridische, provider- of operationele redenen. We proberen bewaard werk te behouden en materiële wijzigingen uit te leggen, maar beloven geen ononderbroken beschikbaarheid.",
    "legal.t.liability.t": "Aansprakelijkheid",
    "legal.t.liability.d":
      "De aansprakelijkheid van elke partij is beperkt tot wat toepasselijk recht en de klantovereenkomst toestaan. Niets sluit aansprakelijkheid uit die wettelijk niet kan worden uitgesloten. Je blijft verantwoordelijk voor beslissingen en externe acties die je goedkeurt.",
    "legal.t.end.t": "Einde van een account",
    "legal.t.end.d":
      "Nadat een account eindigt, worden klantcontent en werkruimtegegevens 90 dagen bewaard en daarna via de verwijderprocedure verwijderd. Exporteer vooraf de nodige gegevens. Juridische, facturatie- en beveiligingsgegevens kunnen aparte bewaring vereisen.",
    "legal.t.contact.t": "Contact",
    "legal.t.contact.d":
      "Vragen over deze voorwaarden kun je aan Upnova stellen via het ingestelde supportkanaal.",
    "legal.account.tab": "Privacy & gegevens",
    "legal.account.title": "Jouw privacy en gegevens",
    "legal.account.desc":
      "Exporteer je eigen accountgegevens en beheer verwijderverzoeken. Gedeelde bedrijfscontent zit niet in de persoonlijke export.",
    "legal.account.exportTitle": "Export van persoonlijke gegevens",
    "legal.account.exportDesc":
      "Bevat je profiel, lidmaatschappen, eigen gesprekken en verwijderverzoeken. Inloggeheimen, gegevens van anderen en gedeelde werkruimterecords zijn uitgesloten. Aanvullende inzageverzoeken vragen beoordeling.",
    "legal.account.export": "Mijn export voorbereiden",
    "legal.account.preparing": "Voorbereiden…",
    "legal.account.download": "JSON-export downloaden",
    "legal.account.incomplete":
      "Sommige onderdelen ontbreken of zijn afgekapt; het bestand is als onvolledig gemarkeerd: {parts}.",
    "legal.account.loadFailed":
      "Je verzoekgeschiedenis kon niet worden geladen. Er is niets gewijzigd.",
    "legal.account.retry": "Opnieuw laden",
    "legal.account.historyLimited":
      "Alleen de laatste 100 verzoeken worden getoond. Bereid een export voor of contacteer Upnova voor aanvullende geschiedenis.",
    "legal.account.help":
      "Deze pagina registreert verzoeken, geen accountsluiting of automatische verwijdering. Contacteer Upnova voor aanvullende inzage, ontbrekende gegevens of hulp bij een verzoek.",
    "legal.account.explain.pending":
      "Je verzoek wacht op beoordeling. Er is niets verwijderd of gesloten.",
    "legal.account.explain.retained":
      "De bewaartermijn is geregistreerd. Accountsluiting en latere verwijdering vragen afzonderlijke bevoegde uitvoering; deze status bevestigt geen van beide.",
    "legal.account.explain.cancelled":
      "Dit verzoek is niet langer actief. Dit maakt een afzonderlijk uitgevoerde handeling niet ongedaan.",
    "legal.account.explain.rejected":
      "Dit verzoek is na beoordeling afgewezen. Contacteer Upnova voor de reden of verdere hulp.",
    "legal.account.explain.completed":
      "Het verzoek staat als afgehandeld geregistreerd. Vraag Upnova welke handelingen daadwerkelijk zijn uitgevoerd.",
    "legal.account.failed":
      "Je gegevens konden niet worden geëxporteerd. Er is niets gedownload; probeer opnieuw.",
    "legal.account.requests": "Verwijderverzoeken",
    "legal.account.notInstalled": "Verwijderverzoeken zijn in deze omgeving nog niet beschikbaar.",
    "legal.account.empty": "Er is geen verwijderverzoek ingediend.",
    "legal.account.scope.personal": "Persoonlijk account",
    "legal.account.scope.customer": "Klantaccount en werkruimtes",
    "legal.account.status.pending": "Ingediend · beoordeling wacht",
    "legal.account.status.retained": "Bewaartermijn van 90 dagen gestart",
    "legal.account.status.cancelled": "Geannuleerd",
    "legal.account.status.rejected": "Afgewezen na beoordeling",
    "legal.account.status.completed": "Afgerond",
    "legal.account.retainUntil":
      "Na {date} komt dit in aanmerking voor de verwijderprocedure. Dit is geen bevestigde verwijderdatum.",
    "legal.account.cancel": "Verzoek annuleren",
    "legal.account.cancelled": "Het verzoek is geannuleerd.",
    "legal.account.personalTitle": "Verwijdering van persoonlijk account aanvragen",
    "legal.account.personalDesc":
      "Dit dient een verzoek in en verwijdert nu niets. Na beoordeling start de termijn van 90 dagen. Een enige organisatie-eigenaar moet eerst eigendom overdragen of beëindiging van het klantaccount aanvragen.",
    "legal.account.confirmPersonal":
      "Ik begrijp dat dit een verwijderverzoek is en geen onmiddellijke verwijdering.",
    "legal.account.submitPersonal": "Persoonlijk verwijderverzoek indienen",
    "legal.account.soleOwner":
      "Draag eerst eigendom over bij elke organisatie waar jij de enige eigenaar bent, of vraag beëindiging van het klantaccount aan.",
    "legal.account.customerTitle": "Dit klantaccount beëindigen",
    "legal.account.customerDesc":
      "Alleen voor {org}. Dit verwijdert nu geen content. Na bevoegde beoordeling gaan klantcontent en werkruimtegegevens de bewaartermijn van 90 dagen in. Andere organisaties blijven ongewijzigd.",
    "legal.account.confirmCustomer":
      "Ik begrijp de gevolgen voor {org} en ben bevoegd om beëindiging aan te vragen.",
    "legal.account.submitCustomer": "Beëindiging van klantaccount aanvragen",
    "legal.account.requested": "Het verwijderverzoek is bewaard. Er is niets verwijderd.",
    "legal.account.requestFailed":
      "Het verzoek kon niet worden bewaard. Probeer opnieuw; er is niets verwijderd.",
    "legal.consent.title": "Jouw privacykeuze",
    "legal.consent.description":
      "We tellen bezoeken zonder je te identificeren. Als je accepteert, meten we ook klikken. Zo help je ons de site te verbeteren.",
    "legal.consent.reject": "Alles weigeren",
    "legal.consent.accept": "Alles accepteren",
    "legal.consent.settings": "Cookie-instellingen",
    "legal.consent.necessary": "Noodzakelijk",
    "legal.consent.necessaryDesc":
      "Aanmelden, beveiliging, hosting, taal en bewaarde voorkeuren blijven actief.",
    "legal.consent.analytics": "Analyse, geleverd door Lovable",
    "legal.consent.analyticsDesc":
      "Meet bezoeken en, na acceptatie, klikken. Basisbezoekstatistieken blijven actief.",
    "legal.consent.save": "Keuzes bewaren",
    "legal.consent.gpc":
      "Het Global Privacy Control-signaal van je browser geldt. Optionele meting staat uit.",
    "legal.consent.dialog": "Cookie-instellingen",
  },
  fr: {
    "legal.provider": "Upnova",
    "legal.version": "Version du 9 décembre 2026",
    "legal.nav.privacy": "Confidentialité",
    "legal.nav.cookies": "Cookies",
    "legal.nav.terms": "Conditions",
    "legal.nav.contact": "Contact",
    "legal.back": "Retour à Upnova",
    "legal.support.unconfigured":
      "Aucune adresse e-mail publique et supervisée pour l’assistance et la confidentialité n’est encore configurée. Les utilisateurs connectés peuvent demander un export ou une suppression dans Paramètres → Confidentialité et données.",
    "legal.p.title": "Politique de confidentialité",
    "legal.p.intro":
      "Cette politique explique comment Upnova traite les données personnelles. Elle décrit le service actuel et ne constitue pas une certification de conformité.",
    "legal.p.controller.t": "Responsabilité",
    "legal.p.controller.d":
      "Upnova fournit le service Upnova et est responsable des données de compte, de facturation et des visiteurs du site. Pour le contenu professionnel saisi ou téléversé par un client, celui-ci détermine la finalité et Upnova le traite pour fournir le service.",
    "legal.p.data.t": "Données traitées",
    "legal.p.data.d":
      "Selon votre utilisation, cela peut inclure nom, adresse e-mail, appartenances aux organisations et espaces, informations professionnelles et faits confirmés, documents, tâches, campagnes, contacts CRM, demandes et texte de consentement, conversations avec Nova, résultats et coûts enregistrés, utilisation du forfait et des crédits, et événements de sécurité ou d’audit. Les données d’intégration ne sont traitées qu’après configuration d’une connexion. Lorsqu’une personne envoie un formulaire de demande public, nous conservons au maximum un jour une empreinte irréversible de la connexion afin de limiter les abus ; l’adresse elle-même n’est pas conservée.",
    "legal.p.use.t": "Finalités",
    "legal.p.use.d":
      "Ces données servent à fournir et sécuriser le service, enregistrer votre travail, préparer les résultats IA demandés, afficher les sources et approbations, gérer forfaits et crédits, analyser les incidents et traiter vos demandes. Nous ne vendons pas de données personnelles et n’utilisons pas le contenu privé des clients à des fins publicitaires.",
    "legal.p.basis.t": "Bases juridiques",
    "legal.p.basis.d":
      "La base dépend du traitement : exécution du contrat client, intérêts légitimes comme la sécurité et la fiabilité, obligations légales comme la comptabilité, ou consentement lorsqu’il est demandé, par exemple pour une demande publique ou la mesure facultative des clics. Le consentement peut être retiré pour les traitements futurs.",
    "legal.p.ai.t": "Traitement par l’IA",
    "legal.p.ai.d":
      "Nova et les spécialistes traitent le contexte professionnel sélectionné uniquement après une demande d’un utilisateur autorisé. Les résultats IA sont privés, étiquetés selon leur statut de preuve et ne prouvent jamais une exécution. Les actions externes exigent la capacité configurée et l’approbation humaine requise. Les fournisseurs de modèles reçoivent l’invite limitée et le contexte pertinent pour cette demande, sans accès illimité à l’espace.",
    "legal.p.share.t": "Destinataires des données",
    "legal.p.share.d":
      "Lovable fournit l’hébergement, l’analyse des visiteurs et le backend Lovable Cloud, l’authentification, la base de données et le stockage. Lovable AI Gateway achemine les appels IA demandés vers le fournisseur configuré. Google et Microsoft traitent les données de connexion si vous choisissez ces méthodes. Stripe traite les données d’abonnement et de paiement uniquement dans l’environnement de test actuellement autorisé. Google Fonts fournit les polices chargées par les pages publiques. Une intégration configurée par le client ne reçoit ou ne renvoie que les données nécessaires. Aucun pixel publicitaire n’est installé.",
    "legal.p.analytics.link": "Politique de confidentialité de Lovable",
    "legal.p.analytics.t": "Analyse des visiteurs par Lovable",
    "legal.p.analytics.d":
      "L’analyse de Lovable n’utilise aucun cookie, ne stocke rien sur l’appareil du visiteur, ne conserve pas les adresses IP et n’identifie pas les visiteurs. Lovable collecte ces données pour nous. Sa politique de confidentialité explique leur traitement.",
    "legal.p.analytics.items":
      "Sont enregistrés les pages visitées, la provenance, le pays, le navigateur, le système d’exploitation et le type d’appareil, la durée, la vitesse de chargement, les erreurs et les clics sur boutons et liens. Cette application n’envoie aucun événement analytique propre. Les données détaillées sont conservées 90 jours et les résumés quotidiens un an.",
    "legal.p.analytics.when":
      "Lorsque nous demandons d’abord votre choix, les clics et autres actions ne sont enregistrés qu’après acceptation. Ailleurs, ils le sont jusqu’à votre refus. Si votre navigateur envoie un signal Global Privacy Control, ils ne sont jamais enregistrés. Votre choix est conservé dans votre navigateur 6 mois après un refus et 12 mois après une acceptation.",
    "legal.p.analytics.basic":
      "Nous comptons les statistiques de visite de base pour chaque visiteur, quel que soit votre choix sur notre bannière : pages visitées, temps sur la page, vitesse et erreurs. Cela n’utilise aucun cookie et ne vous identifie pas.",
    "legal.p.hosting.t": "Cookie d’hébergement strictement nécessaire",
    "legal.p.hosting.d":
      "Notre hébergeur dépose un cookie strictement nécessaire. Il garantit que chaque page chargée provient de la même version du site. Il ne contient aucune information sur vous et expire dans les 7 jours.",
    "legal.p.retention.t": "Conservation et suppression",
    "legal.p.retention.d":
      "À la fin d’un compte, le contenu client et les données des espaces sont conservés 90 jours pour récupération et transfert ordonné, puis supprimés selon la procédure. Une demande de suppression n’efface donc pas immédiatement les données. Les données de facturation, juridiques ou de sécurité peuvent exiger une base et une durée distinctes documentées ; elles ne sont pas conservées par simple commodité. Les sauvegardes et calendriers des fournisseurs influencent la disparition de chaque copie.",
    "legal.p.rights.t": "Vos droits",
    "legal.p.rights.d":
      "Selon votre lieu et votre rôle, vous pouvez demander accès, rectification, export, suppression, limitation, opposition ou retrait du consentement. Les utilisateurs connectés exportent leurs données et demandent une suppression dans Paramètres → Confidentialité et données. Les administrateurs restent responsables des demandes sur leurs clients et données CRM. Nous pouvons vérifier votre autorité avant d’agir.",
    "legal.p.security.t": "Sécurité et incidents",
    "legal.p.security.d":
      "Le service utilise l’accès authentifié, les règles de tenant et d’espace, le stockage privé, les approbations et les journaux d’audit. Aucun service en ligne n’est sans risque. Les incidents confirmés suivent la procédure de réponse, y compris l’évaluation des obligations de notification.",
    "legal.p.transfer.t": "Traitement international",
    "legal.p.transfer.d":
      "Les fournisseurs d’hébergement, d’IA, de connexion et d’intégration peuvent traiter les données dans d’autres pays. Si nécessaire, le contrat client et les conditions du fournisseur doivent prévoir un mécanisme de transfert approprié. Le fournisseur et la destination dépendent des fonctions activées.",
    "legal.p.contact.t": "Contact et réclamations",
    "legal.p.contact.d":
      "Vous pouvez contacter Upnova au sujet de la confidentialité ou utiliser les contrôles intégrés. Vous pouvez également saisir l’autorité de protection des données de votre lieu de résidence ou de travail.",
    "legal.c.title": "Notice sur les cookies et le stockage navigateur",
    "legal.c.intro":
      "Cette notice énumère les cookies et le stockage utilisés par Upnova. Le stockage nécessaire prend en charge connexion, sécurité, langue et préférences. La mesure facultative suit votre choix d’analyse.",
    "legal.c.necessary.t": "Cookies et stockage nécessaires",
    "legal.c.necessary.d":
      "Le service de connexion conserve les jetons de session dans le navigateur. Un cookie protégé de courte durée sécurise la connexion OAuth. Le cookie de langue retient anglais, néerlandais ou français pendant un an maximum. Thème, préférences, choix de consentement et certains brouillons sont stockés localement. Le stockage de session sert aussi à la destination après connexion et aux brouillons temporaires. Rien de cela ne sert la publicité.",
    "legal.c.hosting.t": "Hébergement",
    "legal.c.hosting.d":
      "Notre hébergeur dépose un cookie strictement nécessaire. Il garantit que chaque page chargée provient de la même version du site. Il ne contient aucune information sur vous et expire dans les 7 jours. La bannière ne bloque pas ce cookie.",
    "legal.c.analytics.t": "Analyse",
    "legal.c.analytics.d":
      "L’analyse de Lovable n’utilise aucun cookie, ne stocke rien sur l’appareil, ne conserve pas les adresses IP et n’identifie pas les visiteurs. Les visites de base, la durée, la vitesse et les erreurs sont comptées pour chaque visiteur. La mesure des clics suit votre consentement et Global Privacy Control. Les données détaillées sont conservées 90 jours et les résumés quotidiens un an.",
    "legal.c.choice.t": "Votre choix",
    "legal.c.choice.d":
      "Tout refuser et Tout accepter concernent l’analyse facultative. Votre choix est conservé 6 mois après un refus et 12 mois après une acceptation. Lorsque nous demandons d’abord, clics et actions attendent l’acceptation. Ailleurs ils sont mesurés jusqu’au refus. Global Privacy Control les refuse toujours.",
    "legal.c.manage": "Ouvrir les paramètres des cookies",
    "legal.c.other.t": "Autres services",
    "legal.c.other.d":
      "Google Fonts charge les polices depuis Google. Choisir Google ou Microsoft pour se connecter vous conduit chez ce fournisseur, qui traite les données selon ses propres règles. Aucun pixel publicitaire ni catégorie de cookies publicitaires n’est actif.",
    "legal.t.title": "Conditions d’utilisation",
    "legal.t.intro":
      "Ces conditions régissent l’utilisation professionnelle du service Upnova. Un contrat client ou bon de commande signé prévaut lorsqu’il diffère expressément.",
    "legal.t.service.t": "Le service",
    "legal.t.service.d":
      "Upnova aide les entreprises à préparer, examiner et mesurer leur croissance. Les fonctions dépendent du forfait, des crédits, de la configuration et des fournisseurs. Les illustrations et démonstrations synthétiques ne sont pas des résultats clients.",
    "legal.t.account.t": "Comptes et autorité",
    "legal.t.account.d":
      "Protégez identifiants et seconds facteurs. Les propriétaires gèrent les membres et les attributions d’espaces. Vous devez être autorisé à saisir des données professionnelles, clients et contacts et à connecter des comptes externes.",
    "legal.t.content.t": "Contenu client",
    "legal.t.content.d":
      "Vous restez responsable du contenu téléversé ou saisi, de son exactitude, de sa base légale et des autorisations. Ne téléversez aucun contenu illégal, fichier malveillant ou donnée que vous n’êtes pas autorisé à traiter.",
    "legal.t.ai.t": "Résultats IA et preuves",
    "legal.t.ai.d":
      "Les résultats IA peuvent être incomplets ou faux. Vérifiez faits, sources, hypothèses et recommandations avant de vous y fier. Ils ne constituent pas un conseil juridique, financier, médical ou autre conseil réglementé et ne vérifient pas indépendamment une affirmation.",
    "legal.t.approval.t": "Approbation et actions externes",
    "legal.t.approval.d":
      "Préparer une tâche, campagne ou contenu ne prouve pas son exécution. Publication, envoi, dépense ou autre action externe configurée exigent l’approbation et la connexion indiquées. L’approbation ne vaut que pour la version et les paramètres exacts approuvés.",
    "legal.t.results.t": "Aucun résultat garanti",
    "legal.t.results.d":
      "Upnova ne garantit ni visibilité, demandes, ventes, revenus, classements ni autres résultats. Les chiffres enregistrés et estimés restent distincts et une donnée manquante ne prouve pas un résultat nul.",
    "legal.t.billing.t": "Forfaits, crédits et coûts externes",
    "legal.t.billing.d":
      "Les prix affichés restent indicatifs jusqu’à confirmation dans une commande. Les crédits IA paient l’utilisation IA éligible et ne sont pas de l’argent. Les coûts publicitaires, fournisseurs ou d’envoi sont distincts. La facturation en mode test ne crée aucun prélèvement réel.",
    "legal.t.acceptable.t": "Utilisation acceptable",
    "legal.t.acceptable.d":
      "Ne contournez pas les contrôles d’accès, ne perturbez pas le service, ne sondez pas les autres tenants, n’utilisez pas abusivement de données personnelles, n’envoyez pas de communications non sollicitées et n’utilisez pas le service pour une activité illégale, trompeuse ou nuisible.",
    "legal.t.availability.t": "Disponibilité et modifications",
    "legal.t.availability.d":
      "Nous pouvons améliorer, limiter ou retirer des fonctions pour des raisons de sécurité, juridiques, fournisseur ou opérationnelles. Nous cherchons à préserver le travail et à expliquer les changements importants, sans promettre une disponibilité ininterrompue.",
    "legal.t.liability.t": "Responsabilité",
    "legal.t.liability.d":
      "La responsabilité de chaque partie est limitée à ce que le droit applicable et le contrat client permettent. Rien n’exclut une responsabilité qui ne peut légalement être exclue. Vous restez responsable des décisions et actions externes que vous approuvez.",
    "legal.t.end.t": "Fin d’un compte",
    "legal.t.end.d":
      "À la fin d’un compte, le contenu client et les données des espaces sont conservés 90 jours puis supprimés selon la procédure. Exportez au préalable les données nécessaires. Les données juridiques, de facturation et de sécurité peuvent exiger une conservation distincte.",
    "legal.t.contact.t": "Contact",
    "legal.t.contact.d":
      "Les questions sur ces conditions peuvent être adressées à Upnova via le canal d’assistance configuré.",
    "legal.account.tab": "Confidentialité et données",
    "legal.account.title": "Votre confidentialité et vos données",
    "legal.account.desc":
      "Exportez vos propres données et gérez les demandes de suppression. Le contenu professionnel partagé n’est pas inclus dans l’export personnel.",
    "legal.account.exportTitle": "Export des données personnelles",
    "legal.account.exportDesc":
      "Comprend votre profil, vos appartenances, vos propres conversations et demandes de suppression. Les identifiants, données d’autrui et enregistrements partagés sont exclus. Toute demande d’accès supplémentaire nécessite un examen.",
    "legal.account.export": "Préparer mon export",
    "legal.account.preparing": "Préparation…",
    "legal.account.download": "Télécharger l’export JSON",
    "legal.account.incomplete":
      "Certaines sections sont manquantes ou limitées ; le fichier est marqué incomplet : {parts}.",
    "legal.account.loadFailed": "Votre historique n’a pas pu être chargé. Rien n’a été modifié.",
    "legal.account.retry": "Recharger",
    "legal.account.historyLimited":
      "Seules les 100 dernières demandes sont affichées. Préparez un export ou contactez Upnova pour un historique supplémentaire.",
    "legal.account.help":
      "Cette page enregistre des demandes, pas la fermeture du compte ni une suppression automatique. Contactez Upnova pour un accès supplémentaire, des données manquantes ou une aide.",
    "legal.account.explain.pending":
      "Votre demande attend un examen. Rien n’a été supprimé ni fermé.",
    "legal.account.explain.retained":
      "La période de conservation est enregistrée. La fermeture et la suppression nécessitent un traitement autorisé distinct ; ce statut ne confirme aucune de ces actions.",
    "legal.account.explain.cancelled":
      "Cette demande n’est plus active. Cela n’annule pas une action réalisée séparément.",
    "legal.account.explain.rejected":
      "Cette demande a été rejetée après examen. Contactez Upnova pour connaître le motif ou obtenir de l’aide.",
    "legal.account.explain.completed":
      "La demande est marquée comme traitée. Demandez à Upnova quelles actions ont effectivement été réalisées.",
    "legal.account.failed":
      "Vos données n’ont pas pu être exportées. Rien n’a été téléchargé ; réessayez.",
    "legal.account.requests": "Demandes de suppression",
    "legal.account.notInstalled":
      "Les demandes de suppression ne sont pas encore disponibles dans cet environnement.",
    "legal.account.empty": "Aucune demande de suppression n’a été envoyée.",
    "legal.account.scope.personal": "Compte personnel",
    "legal.account.scope.customer": "Compte client et espaces",
    "legal.account.status.pending": "Envoyée · examen en attente",
    "legal.account.status.retained": "Conservation de 90 jours commencée",
    "legal.account.status.cancelled": "Annulée",
    "legal.account.status.rejected": "Rejetée après examen",
    "legal.account.status.completed": "Terminée",
    "legal.account.retainUntil":
      "Admissible à la procédure de suppression après le {date}. Ce n’est pas une date de suppression confirmée.",
    "legal.account.cancel": "Annuler la demande",
    "legal.account.cancelled": "La demande a été annulée.",
    "legal.account.personalTitle": "Demander la suppression du compte personnel",
    "legal.account.personalDesc":
      "Cela envoie une demande sans rien supprimer maintenant. Après examen, la période de 90 jours commence. Le seul propriétaire d’une organisation doit d’abord transférer la propriété ou demander la fin du compte client.",
    "legal.account.confirmPersonal":
      "Je comprends qu’il s’agit d’une demande et non d’une suppression immédiate.",
    "legal.account.submitPersonal": "Envoyer la demande de suppression personnelle",
    "legal.account.soleOwner":
      "Transférez d’abord la propriété de chaque organisation dont vous êtes le seul propriétaire, ou demandez la fin du compte client.",
    "legal.account.customerTitle": "Mettre fin à ce compte client",
    "legal.account.customerDesc":
      "Pour {org} uniquement. Aucun contenu n’est supprimé maintenant. Après examen autorisé, le contenu client et les espaces entrent dans la période de 90 jours. Les autres organisations ne changent pas.",
    "legal.account.confirmCustomer":
      "Je comprends les conséquences pour {org} et je suis autorisé à demander la résiliation.",
    "legal.account.submitCustomer": "Demander la résiliation du compte client",
    "legal.account.requested": "La demande de suppression est enregistrée. Rien n’a été supprimé.",
    "legal.account.requestFailed":
      "La demande n’a pas pu être enregistrée. Réessayez ; rien n’a été supprimé.",
    "legal.consent.title": "Votre choix de confidentialité",
    "legal.consent.description":
      "Nous comptons les visites sans vous identifier. Si vous acceptez, nous mesurons aussi les clics. Cela nous aide à améliorer le site.",
    "legal.consent.reject": "Tout refuser",
    "legal.consent.accept": "Tout accepter",
    "legal.consent.settings": "Paramètres des cookies",
    "legal.consent.necessary": "Nécessaire",
    "legal.consent.necessaryDesc":
      "Connexion, sécurité, hébergement, langue et préférences enregistrées restent actifs.",
    "legal.consent.analytics": "Analyse, fournie par Lovable",
    "legal.consent.analyticsDesc":
      "Mesure les visites et, après acceptation, les clics. Les statistiques de base restent actives.",
    "legal.consent.save": "Enregistrer les choix",
    "legal.consent.gpc":
      "Le signal Global Privacy Control de votre navigateur s’applique. La mesure facultative est désactivée.",
    "legal.consent.dialog": "Paramètres des cookies",
  },
});
