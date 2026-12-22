import { defineArea } from "../define";

// Guidance for newcomers ("gx"): the one next step on Home, the "how it works" guide and the business understanding
// summary. Keys start with "gx.". Written for someone who has never used marketing or AI software.
export const gx = defineArea("gx", {
  en: {
    "gx.setup.title": "A small start. A clear next step.",
    "gx.setup.intro":
      "Tell us about your business, choose one goal and prepare your first plan. Add more when you need it.",
    "gx.setup.business": "Your business",
    "gx.setup.plan": "Your first plan",
    "gx.setup.later": "Add later",
    "gx.setup.optional":
      "Optional: add more knowledge or connect your figures. Your first plan does not require every connection.",
    "gx.setup.documents": "Add documents",
    "gx.setup.sources": "Connect figures",
    "gx.setup.knowledge": "Tell us more",
    "gx.nav.pages": "Explore {name}",
    "gx.nav.connect": "Connect your tools",
    "gx.int.count": "{n} channels",
    "gx.int.advanced": "All connections and technical settings",
    "gx.setup.stepOf": "Step {n} of 3",

    "gx.step.awaiting_decision.title": "Proposals waiting for an administrator: {n}",
    "gx.step.awaiting_decision.why":
      "Only administrators can approve or reject them. Until then nothing in them is carried out; you can follow their status.",
    "gx.step.awaiting_decision.cta": "See their status",
    "gx.step.tell_more.title": "Help Upnova understand how your business works",
    "gx.step.tell_more.why":
      "{answered} of {total} key questions answered. Your customers, how you sell, your challenges, your time and your boundaries make every recommendation fit. Each step takes about two minutes and every question can be skipped.",
    "gx.step.tell_more.cta": "Continue the questions",
    "gx.next.label": "Your next step",
    "gx.next.urgent": "Needs attention",
    "gx.next.why": "Why this matters:",
    "gx.next.or": "Or instead",
    "gx.next.ask": "Discuss with Nova",
    "gx.next.loading": "Working out your next step…",
    "gx.next.basis": "Chosen from your business records. No AI was used and no credits were spent.",
    "gx.step.setup_business.title": "Tell us about your business",
    "gx.step.setup_business.why":
      "Every suggestion starts from what Upnova knows about you. Give your website, check what was found and confirm it. It takes a few minutes.",
    "gx.step.setup_business.cta": "Start setup",
    "gx.step.setup_waiting.title": "Your business details are not set up yet",
    "gx.step.setup_waiting.why":
      "A colleague with editor rights confirms the business details. Until then, advice stays general. You can already look at what is known.",
    "gx.step.setup_waiting.cta": "See business details",
    "gx.step.decide_urgent.title": "Important decisions waiting for you: {n}",
    "gx.step.decide_urgent.why":
      "Nothing that affects the outside world happens without your approval. These items are marked as high risk, so they are waiting on you.",
    "gx.step.decide_urgent.cta": "Review decisions",
    "gx.step.overdue_tasks.title": "Tasks past their due date: {n}",
    "gx.step.overdue_tasks.why": "Late tasks hold up campaigns and the work that depends on them.",
    "gx.step.overdue_tasks.cta": "See late tasks",
    "gx.step.set_goal.title": "Choose what you want to achieve",
    "gx.step.set_goal.why":
      "With one clear goal (for example: 20 new customers in 3 months) Nova can plan work and measure whether it helps.",
    "gx.step.set_goal.cta": "Set a goal",
    "gx.step.decide_approvals.title": "Suggestions waiting for your decision: {n}",
    "gx.step.decide_approvals.why":
      "Approved suggestions turn into planned work. Rejected ones are kept, so you can see why they were not used.",
    "gx.step.decide_approvals.cta": "Review suggestions",
    "gx.step.confirm_facts.title": "Business details to check: {n}",
    "gx.step.confirm_facts.why":
      "Only details you confirm are used as facts in advice. The others are treated as guesses.",
    "gx.step.confirm_facts.cta": "Check details",
    "gx.step.ask_officer.title": "Ask Nova what to do next",
    "gx.step.ask_officer.why":
      "Everything looks in order. Ask a question in your own words, such as “How do I get more customers?”.",
    "gx.step.ask_officer.cta": "Ask a question",
    "gx.step.read_overview.title": "See how the business is doing",
    "gx.step.read_overview.why":
      "There is nothing for you to do right now. The results page shows the recorded figures and how they change.",
    "gx.step.read_overview.cta": "See results",
    "gx.step.signal.cta": "Take a look",

    "gx.guide.title": "How Upnova works",
    "gx.guide.intro":
      "Think of it as a growth team that works for your business. You stay in charge: nothing reaches customers or spends money without your approval.",
    "gx.guide.open": "How it works",
    "gx.guide.close": "Got it, hide this",
    "gx.guide.1.title": "It learns about your business",
    "gx.guide.1.text": "From your website, documents and answers. You confirm what is right.",
    "gx.guide.2.title": "You set a goal",
    "gx.guide.2.text": "For example more customers or more sales, with a date.",
    "gx.guide.3.title": "Nova makes a plan",
    "gx.guide.3.text":
      "Ask in your own words. Behind the scenes, specialists for marketing, sales and content help.",
    "gx.guide.4.title": "You approve",
    "gx.guide.4.text": "Plans, campaigns and texts wait for your decision.",
    "gx.guide.5.title": "Work gets done",
    "gx.guide.5.text":
      "Tasks and campaigns are prepared and followed up, with clear owners and dates.",
    "gx.guide.6.title": "Results are measured",
    "gx.guide.6.text":
      "Only recorded figures count. Missing figures are shown as missing, never guessed.",
    "gx.guide.go": "Go",
    "gx.extend.title": "Ready for more?",
    "gx.extend.text":
      "Add what you need. Each part uses what Nova already knows about your business.",
    "gx.extend.campaigns.t": "Campaigns",
    "gx.extend.campaigns.d": "Let Nova prepare a campaign with its texts.",
    "gx.extend.leads.t": "Enquiries",
    "gx.extend.leads.d": "Collect enquiries from your website and follow them up.",
    "gx.extend.results.t": "Results & ROI",
    "gx.extend.results.d": "See what your marketing costs and brings in.",
    "gx.extend.sources.t": "Data sources",
    "gx.extend.sources.d": "Connect your figures so nothing has to be typed in.",
    "gx.more.show": "Show everything",
    "gx.more.hide": "Show less",

    "gx.u.title": "What we know about your business",
    "gx.u.intro":
      "Nova only treats confirmed details as facts. Everything else is used carefully, or not at all.",
    "gx.u.summary": "Confirmed: {confirmed} of {total}",
    "gx.u.incomplete": "Not all business details could be read, so some topics show “not checked”.",
    "gx.u.status.confirmed": "Confirmed",
    "gx.u.status.inferred": "Found, not confirmed",
    "gx.u.status.estimated": "AI guess",
    "gx.u.status.conflicting": "Contradicting values",
    "gx.u.status.outdated": "Older than a year",
    "gx.u.status.missing": "Missing",
    "gx.u.status.unknown": "Not checked",
    "gx.u.how.confirmed": "Used as a fact.",
    "gx.u.how.inferred": "Check it below and confirm it if it is right.",
    "gx.u.how.estimated": "This is an AI guess. Confirm or correct it below.",
    "gx.u.how.conflicting": "Two different values exist. Choose the right one in the list below.",
    "gx.u.how.outdated": "Check whether this is still right, then confirm it again.",
    "gx.u.how.missingAuto": "The website check can look for this, or you can add it yourself.",
    "gx.u.how.missingManual": "Only you can tell us this. Add it in the business setup.",
    "gx.u.how.unknown": "Reload the page to check again.",
    "gx.u.how.askEditor": "A colleague with editor rights can add or confirm this.",
    "gx.u.showAll": "Show all topics",
    "gx.u.showLess": "Show only what needs attention",
    "gx.u.allGood": "Every topic is confirmed and up to date.",
    "gx.u.fix": "Complete the business setup",
    "gx.u.area.website": "Website",
    "gx.u.area.objectives": "Goals and ambitions",
    "gx.u.area.budget": "Monthly marketing budget",
  },
  nl: {
    "gx.setup.title": "Klein beginnen. Meteen een volgende stap.",
    "gx.setup.intro":
      "Vertel over je bedrijf, kies één doel en bereid je eerste plan voor. Voeg meer toe wanneer je het nodig hebt.",
    "gx.setup.business": "Je bedrijf",
    "gx.setup.plan": "Je eerste plan",
    "gx.setup.later": "Later uitbreiden",
    "gx.setup.optional":
      "Optioneel: voeg kennis toe of koppel je cijfers. Voor je eerste plan hoef je niet alles te verbinden.",
    "gx.setup.documents": "Documenten toevoegen",
    "gx.setup.sources": "Cijfers koppelen",
    "gx.setup.knowledge": "Meer over je bedrijf",
    "gx.nav.pages": "Ontdek {name}",
    "gx.nav.connect": "Je tools koppelen",
    "gx.int.count": "{n} kanalen",
    "gx.int.advanced": "Alle koppelingen en technische instellingen",
    "gx.setup.stepOf": "Stap {n} van 3",

    "gx.step.awaiting_decision.title": "Voorstellen die wachten op een beheerder: {n}",
    "gx.step.awaiting_decision.why":
      "Alleen beheerders kunnen ze goedkeuren of afwijzen. Tot dan wordt er niets van uitgevoerd; je kunt de status volgen.",
    "gx.step.awaiting_decision.cta": "Status bekijken",
    "gx.step.tell_more.title": "Vertel Upnova hoe je bedrijf werkt",
    "gx.step.tell_more.why":
      "{answered} van {total} belangrijke vragen beantwoord. Je klanten, hoe je verkoopt, je uitdagingen, je tijd en je grenzen zorgen dat elk advies past. Elke stap duurt ongeveer twee minuten en elke vraag mag je overslaan.",
    "gx.step.tell_more.cta": "Ga verder met de vragen",
    "gx.next.label": "Je volgende stap",
    "gx.next.urgent": "Vraagt aandacht",
    "gx.next.why": "Waarom dit belangrijk is:",
    "gx.next.or": "Of in plaats daarvan",
    "gx.next.ask": "Bespreek met Nova",
    "gx.next.loading": "Je volgende stap wordt bepaald…",
    "gx.next.basis":
      "Gekozen op basis van de gegevens van je bedrijf. Er is geen AI gebruikt en er zijn geen credits verbruikt.",
    "gx.step.setup_business.title": "Vertel ons over je bedrijf",
    "gx.step.setup_business.why":
      "Elk advies vertrekt van wat Upnova over je weet. Geef je website op, bekijk wat er gevonden is en bevestig het. Dat duurt een paar minuten.",
    "gx.step.setup_business.cta": "Begin met instellen",
    "gx.step.setup_waiting.title": "De gegevens van je bedrijf zijn nog niet ingesteld",
    "gx.step.setup_waiting.why":
      "Een collega met redacteursrechten bevestigt de bedrijfsgegevens. Tot dan blijft het advies algemeen. Je kunt al bekijken wat er bekend is.",
    "gx.step.setup_waiting.cta": "Bedrijfsgegevens bekijken",
    "gx.step.decide_urgent.title": "Belangrijke beslissingen die op jou wachten: {n}",
    "gx.step.decide_urgent.why":
      "Niets dat de buitenwereld raakt gebeurt zonder jouw goedkeuring. Deze punten hebben een hoog risico en wachten daarom op jou.",
    "gx.step.decide_urgent.cta": "Beslissingen bekijken",
    "gx.step.overdue_tasks.title": "Taken over hun einddatum: {n}",
    "gx.step.overdue_tasks.why": "Late taken houden campagnes op, en ook het werk dat erop wacht.",
    "gx.step.overdue_tasks.cta": "Late taken bekijken",
    "gx.step.set_goal.title": "Kies wat je wilt bereiken",
    "gx.step.set_goal.why":
      "Met één duidelijk doel (bijvoorbeeld: 20 nieuwe klanten in 3 maanden) kan Nova werk plannen en meten of het helpt.",
    "gx.step.set_goal.cta": "Een doel instellen",
    "gx.step.decide_approvals.title": "Voorstellen die op je beslissing wachten: {n}",
    "gx.step.decide_approvals.why":
      "Goedgekeurde voorstellen worden gepland werk. Afgewezen voorstellen blijven bewaard, zodat je ziet waarom ze niet gebruikt zijn.",
    "gx.step.decide_approvals.cta": "Voorstellen bekijken",
    "gx.step.confirm_facts.title": "Bedrijfsgegevens om na te kijken: {n}",
    "gx.step.confirm_facts.why":
      "Alleen gegevens die jij bevestigt, gelden als feit in het advies. De rest wordt als vermoeden behandeld.",
    "gx.step.confirm_facts.cta": "Gegevens nakijken",
    "gx.step.ask_officer.title": "Vraag Nova wat je nu best doet",
    "gx.step.ask_officer.why":
      "Alles ziet er in orde uit. Stel een vraag in je eigen woorden, zoals “Hoe krijg ik meer klanten?”.",
    "gx.step.ask_officer.cta": "Een vraag stellen",
    "gx.step.read_overview.title": "Bekijk hoe het met het bedrijf gaat",
    "gx.step.read_overview.why":
      "Er is nu niets dat jij moet doen. De resultatenpagina toont de geregistreerde cijfers en hoe ze veranderen.",
    "gx.step.read_overview.cta": "Resultaten bekijken",
    "gx.step.signal.cta": "Bekijken",

    "gx.guide.title": "Zo werkt Upnova",
    "gx.guide.intro":
      "Zie het als een groeiteam dat voor je bedrijf werkt. Jij blijft aan het roer: niets bereikt klanten of kost geld zonder jouw goedkeuring.",
    "gx.guide.open": "Zo werkt het",
    "gx.guide.close": "Begrepen, verbergen",
    "gx.guide.1.title": "Het leert je bedrijf kennen",
    "gx.guide.1.text": "Via je website, documenten en antwoorden. Jij bevestigt wat klopt.",
    "gx.guide.2.title": "Jij kiest een doel",
    "gx.guide.2.text": "Bijvoorbeeld meer klanten of meer verkoop, met een datum.",
    "gx.guide.3.title": "Nova maakt een plan",
    "gx.guide.3.text":
      "Vraag het in je eigen woorden. Achter de schermen helpen specialisten voor marketing, verkoop en content.",
    "gx.guide.4.title": "Jij keurt goed",
    "gx.guide.4.text": "Plannen, campagnes en teksten wachten op jouw beslissing.",
    "gx.guide.5.title": "Het werk gebeurt",
    "gx.guide.5.text":
      "Taken en campagnes worden voorbereid en opgevolgd, met duidelijke verantwoordelijken en data.",
    "gx.guide.6.title": "Resultaten worden gemeten",
    "gx.guide.6.text":
      "Alleen geregistreerde cijfers tellen. Ontbrekende cijfers worden als ontbrekend getoond, nooit geraden.",
    "gx.guide.go": "Ga",
    "gx.extend.title": "Klaar voor meer?",
    "gx.extend.text":
      "Voeg toe wat je nodig hebt. Elk onderdeel werkt met wat Nova al over je bedrijf weet.",
    "gx.extend.campaigns.t": "Campagnes",
    "gx.extend.campaigns.d": "Laat Nova een campagne met teksten voorbereiden.",
    "gx.extend.leads.t": "Aanvragen",
    "gx.extend.leads.d": "Vang aanvragen op via je website en volg ze op.",
    "gx.extend.results.t": "Resultaten & ROI",
    "gx.extend.results.d": "Zie wat je marketing kost en opbrengt.",
    "gx.extend.sources.t": "Databronnen",
    "gx.extend.sources.d": "Koppel je cijfers, zodat je niets hoeft over te typen.",
    "gx.more.show": "Alles tonen",
    "gx.more.hide": "Minder tonen",

    "gx.u.title": "Wat we over je bedrijf weten",
    "gx.u.intro":
      "Nova behandelt alleen bevestigde gegevens als feit. Al het andere wordt voorzichtig gebruikt, of helemaal niet.",
    "gx.u.summary": "Bevestigd: {confirmed} van {total}",
    "gx.u.incomplete":
      "Niet alle bedrijfsgegevens konden gelezen worden, daarom tonen sommige onderwerpen “niet gecontroleerd”.",
    "gx.u.status.confirmed": "Bevestigd",
    "gx.u.status.inferred": "Gevonden, niet bevestigd",
    "gx.u.status.estimated": "Vermoeden van AI",
    "gx.u.status.conflicting": "Tegenstrijdige waarden",
    "gx.u.status.outdated": "Ouder dan een jaar",
    "gx.u.status.missing": "Ontbreekt",
    "gx.u.status.unknown": "Niet gecontroleerd",
    "gx.u.how.confirmed": "Wordt als feit gebruikt.",
    "gx.u.how.inferred": "Kijk het hieronder na en bevestig het als het klopt.",
    "gx.u.how.estimated": "Dit is een vermoeden van AI. Bevestig of verbeter het hieronder.",
    "gx.u.how.conflicting":
      "Er bestaan twee verschillende waarden. Kies de juiste in de lijst hieronder.",
    "gx.u.how.outdated": "Kijk na of dit nog klopt en bevestig het opnieuw.",
    "gx.u.how.missingAuto": "De websitecontrole kan dit zoeken, of je vult het zelf in.",
    "gx.u.how.missingManual":
      "Alleen jij kunt ons dit vertellen. Vul het in bij het instellen van je bedrijf.",
    "gx.u.how.unknown": "Laad de pagina opnieuw om het nog eens te controleren.",
    "gx.u.how.askEditor": "Een collega met redacteursrechten kan dit toevoegen of bevestigen.",
    "gx.u.showAll": "Alle onderwerpen tonen",
    "gx.u.showLess": "Alleen tonen wat aandacht vraagt",
    "gx.u.allGood": "Elk onderwerp is bevestigd en actueel.",
    "gx.u.fix": "Het instellen van je bedrijf afronden",
    "gx.u.area.website": "Website",
    "gx.u.area.objectives": "Doelen en ambities",
    "gx.u.area.budget": "Maandelijks marketingbudget",
  },
  fr: {
    "gx.setup.title": "Un petit début. Une suite claire.",
    "gx.setup.intro":
      "Présentez votre entreprise, choisissez un objectif et préparez votre premier plan. Ajoutez le reste au besoin.",
    "gx.setup.business": "Votre entreprise",
    "gx.setup.plan": "Votre premier plan",
    "gx.setup.later": "Compléter plus tard",
    "gx.setup.optional":
      "Facultatif : ajoutez des connaissances ou connectez vos chiffres. Toutes les connexions ne sont pas nécessaires pour votre premier plan.",
    "gx.setup.documents": "Ajouter des documents",
    "gx.setup.sources": "Connecter les chiffres",
    "gx.setup.knowledge": "En dire plus",
    "gx.nav.pages": "Explorer {name}",
    "gx.nav.connect": "Connecter vos outils",
    "gx.int.count": "{n} canaux",
    "gx.int.advanced": "Toutes les connexions et réglages techniques",
    "gx.setup.stepOf": "Étape {n} sur 3",

    "gx.step.awaiting_decision.title": "Propositions en attente d'un administrateur : {n}",
    "gx.step.awaiting_decision.why":
      "Seuls les administrateurs peuvent les approuver ou les refuser. D'ici là, rien n'est exécuté ; vous pouvez suivre leur statut.",
    "gx.step.awaiting_decision.cta": "Voir leur statut",
    "gx.step.tell_more.title": "Aidez Upnova à comprendre le fonctionnement de votre entreprise",
    "gx.step.tell_more.why":
      "{answered} questions clés sur {total} répondues. Vos clients, votre façon de vendre, vos défis, votre temps et vos limites rendent chaque recommandation adaptée. Chaque étape prend environ deux minutes et chaque question peut être passée.",
    "gx.step.tell_more.cta": "Continuer les questions",
    "gx.next.label": "Votre prochaine étape",
    "gx.next.urgent": "Demande votre attention",
    "gx.next.why": "Pourquoi c’est important :",
    "gx.next.or": "Ou plutôt",
    "gx.next.ask": "En parler à Nova",
    "gx.next.loading": "Recherche de votre prochaine étape…",
    "gx.next.basis":
      "Choisie à partir des données de votre entreprise. Aucune IA n’a été utilisée et aucun crédit n’a été consommé.",
    "gx.step.setup_business.title": "Présentez-nous votre entreprise",
    "gx.step.setup_business.why":
      "Chaque conseil part de ce qu’Upnova sait de vous. Indiquez votre site web, vérifiez ce qui a été trouvé et confirmez-le. Cela prend quelques minutes.",
    "gx.step.setup_business.cta": "Commencer",
    "gx.step.setup_waiting.title":
      "Les informations de votre entreprise ne sont pas encore configurées",
    "gx.step.setup_waiting.why":
      "Un collègue disposant des droits d’éditeur confirme les informations de l’entreprise. En attendant, les conseils restent généraux. Vous pouvez déjà consulter ce qui est connu.",
    "gx.step.setup_waiting.cta": "Voir les informations",
    "gx.step.decide_urgent.title": "Décisions importantes en attente : {n}",
    "gx.step.decide_urgent.why":
      "Rien de ce qui touche le monde extérieur ne se fait sans votre accord. Ces éléments présentent un risque élevé et vous attendent donc.",
    "gx.step.decide_urgent.cta": "Voir les décisions",
    "gx.step.overdue_tasks.title": "Tâches en retard : {n}",
    "gx.step.overdue_tasks.why":
      "Les tâches en retard bloquent les campagnes et le travail qui en dépend.",
    "gx.step.overdue_tasks.cta": "Voir les tâches en retard",
    "gx.step.set_goal.title": "Choisissez ce que vous voulez atteindre",
    "gx.step.set_goal.why":
      "Avec un objectif clair (par exemple : 20 nouveaux clients en 3 mois), Nova peut planifier le travail et mesurer s’il est utile.",
    "gx.step.set_goal.cta": "Fixer un objectif",
    "gx.step.decide_approvals.title": "Propositions en attente de votre décision : {n}",
    "gx.step.decide_approvals.why":
      "Les propositions approuvées deviennent du travail planifié. Les propositions refusées sont conservées, pour que vous sachiez pourquoi elles n’ont pas été retenues.",
    "gx.step.decide_approvals.cta": "Voir les propositions",
    "gx.step.confirm_facts.title": "Informations à vérifier : {n}",
    "gx.step.confirm_facts.why":
      "Seules les informations que vous confirmez servent de faits dans les conseils. Les autres sont traitées comme des suppositions.",
    "gx.step.confirm_facts.cta": "Vérifier les informations",
    "gx.step.ask_officer.title": "Demandez à Nova quoi faire ensuite",
    "gx.step.ask_officer.why":
      "Tout semble en ordre. Posez une question avec vos mots, par exemple « Comment trouver plus de clients ? ».",
    "gx.step.ask_officer.cta": "Poser une question",
    "gx.step.read_overview.title": "Voir comment se porte l’entreprise",
    "gx.step.read_overview.why":
      "Vous n’avez rien à faire pour le moment. La page des résultats montre les chiffres enregistrés et leur évolution.",
    "gx.step.read_overview.cta": "Voir les résultats",
    "gx.step.signal.cta": "Voir",

    "gx.guide.title": "Comment fonctionne Upnova",
    "gx.guide.intro":
      "Voyez-le comme une équipe de croissance qui travaille pour votre entreprise. Vous gardez la main : rien n’atteint vos clients ni ne coûte d’argent sans votre accord.",
    "gx.guide.open": "Comment ça marche",
    "gx.guide.close": "Compris, masquer",
    "gx.guide.1.title": "Il apprend à connaître votre entreprise",
    "gx.guide.1.text":
      "Grâce à votre site, vos documents et vos réponses. Vous confirmez ce qui est juste.",
    "gx.guide.2.title": "Vous fixez un objectif",
    "gx.guide.2.text": "Par exemple plus de clients ou plus de ventes, avec une date.",
    "gx.guide.3.title": "Nova prépare un plan",
    "gx.guide.3.text":
      "Demandez avec vos mots. En coulisses, des spécialistes du marketing, de la vente et du contenu l’aident.",
    "gx.guide.4.title": "Vous approuvez",
    "gx.guide.4.text": "Plans, campagnes et textes attendent votre décision.",
    "gx.guide.5.title": "Le travail est réalisé",
    "gx.guide.5.text":
      "Tâches et campagnes sont préparées et suivies, avec des responsables et des dates clairs.",
    "gx.guide.6.title": "Les résultats sont mesurés",
    "gx.guide.6.text":
      "Seuls les chiffres enregistrés comptent. Les chiffres manquants sont affichés comme manquants, jamais devinés.",
    "gx.guide.go": "Aller",
    "gx.extend.title": "Envie d'aller plus loin ?",
    "gx.extend.text":
      "Ajoutez ce qu'il vous faut. Chaque partie utilise ce que Nova sait déjà de votre entreprise.",
    "gx.extend.campaigns.t": "Campagnes",
    "gx.extend.campaigns.d": "Laissez Nova préparer une campagne et ses textes.",
    "gx.extend.leads.t": "Demandes",
    "gx.extend.leads.d": "Recevez les demandes de votre site et suivez-les.",
    "gx.extend.results.t": "Résultats & ROI",
    "gx.extend.results.d": "Voyez ce que votre marketing coûte et rapporte.",
    "gx.extend.sources.t": "Sources de données",
    "gx.extend.sources.d": "Connectez vos chiffres pour ne rien ressaisir.",
    "gx.more.show": "Tout afficher",
    "gx.more.hide": "Afficher moins",

    "gx.u.title": "Ce que nous savons de votre entreprise",
    "gx.u.intro":
      "Nova ne traite comme des faits que les informations confirmées. Le reste est utilisé avec prudence, ou pas du tout.",
    "gx.u.summary": "Confirmé : {confirmed} sur {total}",
    "gx.u.incomplete":
      "Toutes les informations n’ont pas pu être lues ; certains sujets affichent donc « non vérifié ».",
    "gx.u.status.confirmed": "Confirmé",
    "gx.u.status.inferred": "Trouvé, non confirmé",
    "gx.u.status.estimated": "Supposition de l’IA",
    "gx.u.status.conflicting": "Valeurs contradictoires",
    "gx.u.status.outdated": "Plus d’un an",
    "gx.u.status.missing": "Manquant",
    "gx.u.status.unknown": "Non vérifié",
    "gx.u.how.confirmed": "Utilisé comme fait.",
    "gx.u.how.inferred": "Vérifiez-le ci-dessous et confirmez-le s’il est correct.",
    "gx.u.how.estimated": "C’est une supposition de l’IA. Confirmez-la ou corrigez-la ci-dessous.",
    "gx.u.how.conflicting":
      "Deux valeurs différentes existent. Choisissez la bonne dans la liste ci-dessous.",
    "gx.u.how.outdated": "Vérifiez si c’est toujours exact, puis confirmez-le à nouveau.",
    "gx.u.how.missingAuto":
      "L’analyse du site peut le rechercher, ou vous pouvez l’ajouter vous-même.",
    "gx.u.how.missingManual":
      "Vous seul pouvez nous le dire. Ajoutez-le dans la configuration de l’entreprise.",
    "gx.u.how.unknown": "Rechargez la page pour vérifier à nouveau.",
    "gx.u.how.askEditor":
      "Un collègue disposant des droits d’éditeur peut l’ajouter ou le confirmer.",
    "gx.u.showAll": "Afficher tous les sujets",
    "gx.u.showLess": "Afficher seulement ce qui demande attention",
    "gx.u.allGood": "Tous les sujets sont confirmés et à jour.",
    "gx.u.fix": "Terminer la configuration de l’entreprise",
    "gx.u.area.website": "Site web",
    "gx.u.area.objectives": "Objectifs et ambitions",
    "gx.u.area.budget": "Budget marketing mensuel",
  },
});
