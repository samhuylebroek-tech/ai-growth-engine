import { defineArea } from "../define";

// Help for newcomers ("help"): the "?" explanation on every main page, short term hints, the optional step-by-step
// guidance and the start checklist on Home. Keys start with "help.". Credit amounts mirror CREDIT_WEIGHTS.
export const help = defineArea("help", {
  en: {
    "help.button": "How does this work?",
    "help.what": "What is this?",
    "help.first": "Your first step",
    "help.time": "Time and credits",
    "help.guideOn": "Guide me step by step",
    "help.guideOff": "Stop the step-by-step tips",
    "help.intro.label": "New here? This is how this page works",
    "help.intro.ok": "Got it",
    "help.term": "What does this mean?",
    "help.p.overview.what":
      "Your start screen. It shows what is waiting for you, your open tasks and the one step that helps most right now.",
    "help.p.overview.first":
      "Open the card “Your next step” and press its button. That is all you need to do today.",
    "help.p.overview.time":
      "Looking costs nothing. Credits are only used when you ask Nova to do something.",
    "help.p.onboarding.what":
      "Three short steps so Upnova knows your business: who you are, what is right, and what you want to achieve.",
    "help.p.onboarding.first":
      "Type your website address, or choose “fill in myself” if you have none.",
    "help.p.onboarding.time": "About five minutes. Reading your website costs no credits.",
    "help.p.profile.what":
      "Everything Upnova knows about your business. Nova only uses what you have confirmed here, so its advice fits you.",
    "help.p.profile.first":
      "Press “Add more” and answer a few questions. The more you confirm, the better the plans.",
    "help.p.profile.time": "A few minutes at a time. Answering questions costs no credits.",
    "help.p.goals.what":
      "What you want to achieve, in numbers: for example ten new customers by June. Every plan and task works towards it.",
    "help.p.goals.first": "Add one goal with a number and a date. One is enough to start.",
    "help.p.goals.time": "One minute. Setting a goal costs no credits; a plan for it costs 20.",
    "help.p.campaigns.what":
      "A campaign bundles the work for one action, such as a spring offer: the texts, the tasks and the channels.",
    "help.p.campaigns.first":
      "Open the campaign from your plan, or create one and give it a name and a period.",
    "help.p.campaigns.time":
      "Creating is free. Having Nova write the texts usually costs 5 to 10 credits.",
    "help.p.tasks.what":
      "Your to-do list. Each task is one concrete step from your plan, in the order that makes sense.",
    "help.p.tasks.first":
      "Open the top task and press “Let Nova prepare this”. You read it, adjust it and tick it off.",
    "help.p.tasks.time":
      "Nova needs about half a minute per task and usually 5 credits. Doing it yourself is free.",
    "help.p.integrations.what":
      "Here you link the tools you already use, such as Google Analytics or your ad accounts, so Upnova sees real figures.",
    "help.p.integrations.first":
      "Link one source you already have. You sign in with that service yourself; Upnova never sees your password.",
    "help.p.integrations.time":
      "Two minutes per link. Linking costs no credits and nothing is published without your approval.",
    "help.p.performance.what":
      "Your results: sales, costs and the figures you follow. It only shows what you entered or linked, never estimates.",
    "help.p.performance.first":
      "Enter your first sale, or link a source so the figures come in by themselves.",
    "help.p.performance.time":
      "One minute per entry. Viewing and entering results costs no credits.",
    "help.p.approvals.what":
      "Nothing leaves Upnova without you. Plans, texts and anything that reaches the outside world wait here for your yes or no.",
    "help.p.approvals.first":
      "Open the top request, read what would happen and choose approve or reject.",
    "help.p.approvals.time": "A minute per decision. Deciding costs no credits.",
    "help.p.nova.what":
      "Nova is your marketing colleague. Ask a question in your own words and you get an answer based on your business.",
    "help.p.nova.first":
      "Tap one of the suggestions, or type what you are stuck on, such as “how do I get more bookings on Tuesdays?”.",
    "help.p.nova.time":
      "An answer takes under a minute and costs 2 credits, or 3 when Nova also searches the web.",
    "help.p.documents.what":
      "Upload what describes your business: a price list, a brochure, a presentation. Upnova reads it and proposes facts for you to confirm.",
    "help.p.documents.first":
      "Upload one document you already have. A PDF or Word file works best.",
    "help.p.documents.time":
      "Reading takes a minute or two. Pulling facts from a document costs 3 credits.",
    "help.p.billing.what":
      "Your plan, your credits and your invoices. Credits are what Nova uses to work for you.",
    "help.p.billing.first":
      "Check how many credits you have left. You only need to choose a plan when your trial ends.",
    "help.p.billing.time": "Nothing here costs credits. Unused credits stay yours next month.",
    "help.p.settings.what":
      "Your account and your team: who may join, how you sign in and which language you use.",
    "help.p.settings.first":
      "Turn on two-step verification under “Sign-in”. It keeps strangers out, even with your password.",
    "help.p.settings.time": "Two minutes. Settings cost no credits.",
    "help.t.credits":
      "Credits pay for Nova’s work. A question costs 2, a prepared task usually 5, a full plan 20. Reading and clicking are always free.",
    "help.t.cap":
      "The most Upnova may ever spend per day on this account. You set it once; a campaign above it is refused.",
    "help.t.paused":
      "A campaign is first created switched off. It costs nothing and nobody sees it until an administrator sets it live.",
    "help.t.approval": "Your explicit yes. Until you give it, nothing is sent, published or spent.",
    "help.t.sources":
      "A source is a tool you already use, such as Google Analytics. Once linked, Upnova reads your real figures from it.",
    "help.t.trial":
      "You try Upnova free for 14 days with 200 credits. No payment card is asked, and nothing renews by itself.",
    "help.t.privacy":
      "Your business data is yours. Only you and the people you invite can see it, and it is never shared with other customers.",
    "help.t.website":
      "Upnova reads only the public pages of your website, as any visitor could. Nothing on your website is changed.",
    "help.t.review":
      "These are suggestions, not facts. Only what you confirm is used later; you can change everything afterwards.",
    "help.t.goal":
      "Your goal steers everything: the plan, the tasks and what Nova advises. Pick what matters most now; you can change it later.",
    "help.start.choiceTitle": "Shall we help you get started?",
    "help.start.choiceText":
      "Five small steps take you from your business to your first results. On each screen you get a short tip. You can stop whenever you like.",
    "help.start.yes": "Yes, guide me",
    "help.start.no": "No, I’ll find my way",
    "help.start.title": "Your start in five steps",
    "help.start.progress": "{n} of {total} done",
    "help.start.close": "Hide the start guide",
    "help.start.do": "Do this now",
    "help.start.done": "Done",
    "help.start.next": "Next",
    "help.start.allTitle": "You know the way now",
    "help.start.allText":
      "All five steps are done. From here, “Your next step” tells you every day what helps most.",
    "help.start.reopen": "Show the start guide",
    "help.start.s.business.title": "Tell us about your business",
    "help.start.s.business.text": "Your website or a few answers are enough.",
    "help.start.s.plan.title": "Choose a goal and get your first plan",
    "help.start.s.plan.text": "Nova writes it in about a minute.",
    "help.start.s.task.title": "Finish your first task",
    "help.start.s.task.text": "Let Nova prepare it, read it and tick it off.",
    "help.start.s.source.title": "Link one source",
    "help.start.s.source.text": "So Upnova works with your real figures.",
    "help.start.s.results.title": "Look at your results",
    "help.start.s.results.text": "See what your work brings in.",
    "help.co.s1": "Your business",
    "help.co.s2": "Goal and first plan",
    "help.co.s3": "Get to work",
    "help.co.steps": "Your start in three steps",
    "help.co.trial": "14 days free",
    "help.co.private": "Your data stays yours",
    "help.co.guide": "Guide me step by step",
    "help.co.guideHint": "Short tips on every screen. You can switch them off at any time.",
    "help.ob.noWebsite":
      "No website? No problem: choose “fill in myself” and answer a few questions.",
  },
  nl: {
    "help.button": "Hoe werkt dit?",
    "help.what": "Wat is dit?",
    "help.first": "Je eerste stap",
    "help.time": "Tijd en credits",
    "help.guideOn": "Begeleid mij stap voor stap",
    "help.guideOff": "Stop met de stap-voor-stap-tips",
    "help.intro.label": "Nieuw hier? Zo werkt deze pagina",
    "help.intro.ok": "Begrepen",
    "help.term": "Wat betekent dit?",
    "help.p.overview.what":
      "Je startscherm. Je ziet wat op jou wacht, je open taken en de ene stap die nu het meest oplevert.",
    "help.p.overview.first":
      "Open de kaart ‘Je volgende stap’ en druk op de knop. Meer hoef je vandaag niet te doen.",
    "help.p.overview.time": "Kijken kost niets. Credits gaan er pas af als je Nova iets laat doen.",
    "help.p.onboarding.what":
      "Drie korte stappen zodat Upnova je bedrijf kent: wie je bent, wat klopt en wat je wil bereiken.",
    "help.p.onboarding.first":
      "Typ het adres van je website, of kies ‘zelf invullen’ als je er geen hebt.",
    "help.p.onboarding.time": "Ongeveer vijf minuten. Je website laten lezen kost geen credits.",
    "help.p.profile.what":
      "Alles wat Upnova over je bedrijf weet. Nova gebruikt alleen wat jij hier bevestigd hebt, zodat het advies bij jou past.",
    "help.p.profile.first":
      "Druk op ‘Aanvullen’ en beantwoord een paar vragen. Hoe meer je bevestigt, hoe beter de plannen.",
    "help.p.profile.time": "Telkens een paar minuten. Vragen beantwoorden kost geen credits.",
    "help.p.goals.what":
      "Wat je wil bereiken, in cijfers: bijvoorbeeld tien nieuwe klanten tegen juni. Elk plan en elke taak werkt daarnaartoe.",
    "help.p.goals.first":
      "Voeg één doel toe met een getal en een datum. Eén volstaat om te starten.",
    "help.p.goals.time":
      "Eén minuut. Een doel instellen kost geen credits; een plan ervoor kost er 20.",
    "help.p.campaigns.what":
      "Een campagne bundelt het werk voor één actie, zoals een lenteactie: de teksten, de taken en de kanalen.",
    "help.p.campaigns.first":
      "Open de campagne uit je plan, of maak er zelf een en geef ze een naam en een periode.",
    "help.p.campaigns.time":
      "Aanmaken is gratis. Nova de teksten laten schrijven kost meestal 5 tot 10 credits.",
    "help.p.tasks.what":
      "Je takenlijst. Elke taak is één concrete stap uit je plan, in de volgorde die logisch is.",
    "help.p.tasks.first":
      "Open de bovenste taak en druk op ‘Laat Nova dit voorbereiden’. Jij leest na, past aan en vinkt af.",
    "help.p.tasks.time":
      "Nova heeft per taak ongeveer een halve minuut en meestal 5 credits nodig. Zelf doen is gratis.",
    "help.p.integrations.what":
      "Hier koppel je de tools die je al gebruikt, zoals Google Analytics of je advertentieaccounts, zodat Upnova echte cijfers ziet.",
    "help.p.integrations.first":
      "Koppel één bron die je al hebt. Je meldt je zelf aan bij die dienst; Upnova ziet je wachtwoord nooit.",
    "help.p.integrations.time":
      "Twee minuten per koppeling. Koppelen kost geen credits en er wordt niets gepubliceerd zonder jouw akkoord.",
    "help.p.performance.what":
      "Je resultaten: verkopen, kosten en de cijfers die je volgt. Je ziet alleen wat je invoerde of koppelde, nooit schattingen.",
    "help.p.performance.first":
      "Vul je eerste verkoop in, of koppel een bron zodat de cijfers vanzelf binnenkomen.",
    "help.p.performance.time":
      "Eén minuut per invoer. Resultaten bekijken en invullen kost geen credits.",
    "help.p.approvals.what":
      "Niets verlaat Upnova zonder jou. Plannen, teksten en alles wat naar buiten gaat, wacht hier op jouw ja of nee.",
    "help.p.approvals.first":
      "Open de bovenste aanvraag, lees wat er zou gebeuren en kies goedkeuren of afwijzen.",
    "help.p.approvals.time": "Een minuut per beslissing. Beslissen kost geen credits.",
    "help.p.nova.what":
      "Nova is je marketingcollega. Stel een vraag in je eigen woorden en je krijgt een antwoord op maat van je bedrijf.",
    "help.p.nova.first":
      "Tik op een van de suggesties, of typ waar je mee zit, zoals ‘hoe krijg ik meer boekingen op dinsdag?’.",
    "help.p.nova.time":
      "Een antwoord duurt minder dan een minuut en kost 2 credits, of 3 als Nova ook op het web zoekt.",
    "help.p.documents.what":
      "Laad op wat je bedrijf beschrijft: een prijslijst, een brochure, een presentatie. Upnova leest het en stelt feiten voor die jij bevestigt.",
    "help.p.documents.first":
      "Laad één document op dat je al hebt. Een pdf of Word-bestand werkt het best.",
    "help.p.documents.time":
      "Lezen duurt een minuut of twee. Feiten uit een document halen kost 3 credits.",
    "help.p.billing.what":
      "Je formule, je credits en je facturen. Credits zijn wat Nova gebruikt om voor jou te werken.",
    "help.p.billing.first":
      "Kijk hoeveel credits je nog hebt. Een formule kiezen hoeft pas als je proefperiode afloopt.",
    "help.p.billing.time":
      "Hier kost niets credits. Ongebruikte credits blijven de volgende maand van jou.",
    "help.p.settings.what":
      "Je account en je team: wie mag meewerken, hoe je aanmeldt en in welke taal je werkt.",
    "help.p.settings.first":
      "Zet tweestapsverificatie aan onder ‘Aanmelden’. Zo blijven vreemden buiten, zelfs met je wachtwoord.",
    "help.p.settings.time": "Twee minuten. Instellingen kosten geen credits.",
    "help.t.credits":
      "Met credits betaal je het werk van Nova. Een vraag kost er 2, een voorbereide taak meestal 5, een volledig plan 20. Lezen en klikken is altijd gratis.",
    "help.t.cap":
      "Het hoogste bedrag dat Upnova per dag op dit account mag uitgeven. Je stelt het één keer in; een campagne daarboven wordt geweigerd.",
    "help.t.paused":
      "Een campagne wordt eerst uitgeschakeld aangemaakt. Ze kost niets en niemand ziet ze tot een beheerder ze live zet.",
    "help.t.approval":
      "Jouw uitdrukkelijke ja. Zolang je die niet geeft, wordt er niets verstuurd, gepubliceerd of uitgegeven.",
    "help.t.sources":
      "Een bron is een tool die je al gebruikt, zoals Google Analytics. Na het koppelen leest Upnova daar je echte cijfers uit.",
    "help.t.trial":
      "Je probeert Upnova 14 dagen gratis met 200 credits. Er wordt geen betaalkaart gevraagd en er wordt niets automatisch verlengd.",
    "help.t.privacy":
      "Je bedrijfsgegevens zijn van jou. Alleen jij en wie je uitnodigt kan ze zien, en ze worden nooit gedeeld met andere klanten.",
    "help.t.website":
      "Upnova leest alleen de openbare pagina’s van je website, zoals elke bezoeker dat kan. Aan je website verandert niets.",
    "help.t.review":
      "Dit zijn voorstellen, geen feiten. Alleen wat jij bevestigt, wordt later gebruikt; je kan alles nadien nog aanpassen.",
    "help.t.goal":
      "Je doel stuurt alles: het plan, de taken en wat Nova aanraadt. Kies wat nu het belangrijkst is; later aanpassen kan altijd.",
    "help.start.choiceTitle": "Zullen we je op weg helpen?",
    "help.start.choiceText":
      "Vijf kleine stappen brengen je van je bedrijf naar je eerste resultaten. Op elk scherm krijg je een korte tip. Stoppen kan wanneer je wil.",
    "help.start.yes": "Ja, begeleid mij",
    "help.start.no": "Nee, ik zoek het zelf uit",
    "help.start.title": "Je start in vijf stappen",
    "help.start.progress": "{n} van {total} klaar",
    "help.start.close": "Startgids verbergen",
    "help.start.do": "Doe dit nu",
    "help.start.done": "Klaar",
    "help.start.next": "Volgende",
    "help.start.allTitle": "Je kent nu de weg",
    "help.start.allText":
      "De vijf stappen zijn klaar. Vanaf nu zegt ‘Je volgende stap’ je elke dag wat het meest oplevert.",
    "help.start.reopen": "Toon de startgids",
    "help.start.s.business.title": "Vertel over je bedrijf",
    "help.start.s.business.text": "Je website of een paar antwoorden volstaan.",
    "help.start.s.plan.title": "Kies een doel en krijg je eerste plan",
    "help.start.s.plan.text": "Nova schrijft het in ongeveer een minuut.",
    "help.start.s.task.title": "Werk je eerste taak af",
    "help.start.s.task.text": "Laat Nova ze voorbereiden, lees na en vink af.",
    "help.start.s.source.title": "Koppel één bron",
    "help.start.s.source.text": "Zo werkt Upnova met je echte cijfers.",
    "help.start.s.results.title": "Bekijk je resultaten",
    "help.start.s.results.text": "Zie wat je werk oplevert.",
    "help.co.s1": "Je bedrijf",
    "help.co.s2": "Doel en eerste plan",
    "help.co.s3": "Aan de slag",
    "help.co.steps": "Je start in drie stappen",
    "help.co.trial": "14 dagen gratis",
    "help.co.private": "Je gegevens blijven van jou",
    "help.co.guide": "Begeleid mij stap voor stap",
    "help.co.guideHint": "Korte tips op elk scherm. Je kan ze altijd uitzetten.",
    "help.ob.noWebsite":
      "Geen website? Geen probleem: kies ‘zelf invullen’ en beantwoord een paar vragen.",
  },
  fr: {
    "help.button": "Comment ça marche ?",
    "help.what": "À quoi ça sert ?",
    "help.first": "Votre première étape",
    "help.time": "Temps et crédits",
    "help.guideOn": "Guidez-moi pas à pas",
    "help.guideOff": "Arrêter les conseils pas à pas",
    "help.intro.label": "Nouveau ici ? Voici comment fonctionne cette page",
    "help.intro.ok": "Compris",
    "help.term": "Qu’est-ce que cela veut dire ?",
    "help.p.overview.what":
      "Votre écran de départ. Vous y voyez ce qui vous attend, vos tâches ouvertes et l’étape qui rapporte le plus maintenant.",
    "help.p.overview.first":
      "Ouvrez la carte « Votre prochaine étape » et appuyez sur le bouton. C’est tout pour aujourd’hui.",
    "help.p.overview.time":
      "Regarder ne coûte rien. Les crédits ne sont utilisés que lorsque vous demandez un travail à Nova.",
    "help.p.onboarding.what":
      "Trois étapes courtes pour qu’Upnova connaisse votre entreprise : qui vous êtes, ce qui est exact et ce que vous voulez atteindre.",
    "help.p.onboarding.first":
      "Saisissez l’adresse de votre site, ou choisissez « remplir moi-même » si vous n’en avez pas.",
    "help.p.onboarding.time":
      "Environ cinq minutes. La lecture de votre site ne coûte aucun crédit.",
    "help.p.profile.what":
      "Tout ce qu’Upnova sait de votre entreprise. Nova n’utilise que ce que vous avez confirmé ici, pour des conseils qui vous correspondent.",
    "help.p.profile.first":
      "Appuyez sur « Compléter » et répondez à quelques questions. Plus vous confirmez, meilleurs sont les plans.",
    "help.p.profile.time":
      "Quelques minutes à la fois. Répondre aux questions ne coûte aucun crédit.",
    "help.p.goals.what":
      "Ce que vous voulez atteindre, en chiffres : par exemple dix nouveaux clients d’ici juin. Chaque plan et chaque tâche y contribue.",
    "help.p.goals.first":
      "Ajoutez un objectif avec un nombre et une date. Un seul suffit pour commencer.",
    "help.p.goals.time":
      "Une minute. Fixer un objectif ne coûte aucun crédit ; un plan pour l’atteindre en coûte 20.",
    "help.p.campaigns.what":
      "Une campagne regroupe le travail d’une action, comme une offre de printemps : les textes, les tâches et les canaux.",
    "help.p.campaigns.first":
      "Ouvrez la campagne de votre plan, ou créez-en une avec un nom et une période.",
    "help.p.campaigns.time":
      "La création est gratuite. Faire rédiger les textes par Nova coûte en général 5 à 10 crédits.",
    "help.p.tasks.what":
      "Votre liste de tâches. Chaque tâche est une étape concrète de votre plan, dans un ordre logique.",
    "help.p.tasks.first":
      "Ouvrez la première tâche et appuyez sur « Laisser Nova préparer ceci ». Vous relisez, ajustez et cochez.",
    "help.p.tasks.time":
      "Nova a besoin d’environ trente secondes par tâche et en général de 5 crédits. Le faire vous-même est gratuit.",
    "help.p.integrations.what":
      "Ici, vous reliez les outils que vous utilisez déjà, comme Google Analytics ou vos comptes publicitaires, pour qu’Upnova voie de vrais chiffres.",
    "help.p.integrations.first":
      "Reliez une source que vous avez déjà. Vous vous connectez vous-même à ce service ; Upnova ne voit jamais votre mot de passe.",
    "help.p.integrations.time":
      "Deux minutes par connexion. Relier ne coûte aucun crédit et rien n’est publié sans votre accord.",
    "help.p.performance.what":
      "Vos résultats : ventes, coûts et les chiffres que vous suivez. Vous ne voyez que ce que vous avez saisi ou relié, jamais d’estimations.",
    "help.p.performance.first":
      "Saisissez votre première vente, ou reliez une source pour que les chiffres arrivent seuls.",
    "help.p.performance.time":
      "Une minute par saisie. Consulter et saisir des résultats ne coûte aucun crédit.",
    "help.p.approvals.what":
      "Rien ne quitte Upnova sans vous. Les plans, les textes et tout ce qui part vers l’extérieur attendent ici votre oui ou votre non.",
    "help.p.approvals.first":
      "Ouvrez la première demande, lisez ce qui se passerait et choisissez d’approuver ou de refuser.",
    "help.p.approvals.time": "Une minute par décision. Décider ne coûte aucun crédit.",
    "help.p.nova.what":
      "Nova est votre collègue marketing. Posez une question avec vos mots et recevez une réponse adaptée à votre entreprise.",
    "help.p.nova.first":
      "Touchez une des suggestions, ou écrivez ce qui vous bloque, par exemple « comment avoir plus de réservations le mardi ? ».",
    "help.p.nova.time":
      "Une réponse prend moins d’une minute et coûte 2 crédits, ou 3 si Nova cherche aussi sur le web.",
    "help.p.documents.what":
      "Importez ce qui décrit votre entreprise : une liste de prix, une brochure, une présentation. Upnova le lit et propose des faits à confirmer.",
    "help.p.documents.first":
      "Importez un document que vous avez déjà. Un PDF ou un fichier Word fonctionne le mieux.",
    "help.p.documents.time":
      "La lecture prend une à deux minutes. Extraire les faits d’un document coûte 3 crédits.",
    "help.p.billing.what":
      "Votre formule, vos crédits et vos factures. Les crédits sont ce que Nova utilise pour travailler pour vous.",
    "help.p.billing.first":
      "Regardez combien de crédits il vous reste. Choisir une formule n’est nécessaire qu’à la fin de votre essai.",
    "help.p.billing.time":
      "Rien ici ne coûte de crédits. Les crédits non utilisés restent à vous le mois suivant.",
    "help.p.settings.what":
      "Votre compte et votre équipe : qui peut participer, comment vous vous connectez et dans quelle langue vous travaillez.",
    "help.p.settings.first":
      "Activez la vérification en deux étapes sous « Connexion ». Elle protège votre compte, même si quelqu’un a votre mot de passe.",
    "help.p.settings.time": "Deux minutes. Les réglages ne coûtent aucun crédit.",
    "help.t.credits":
      "Les crédits paient le travail de Nova. Une question en coûte 2, une tâche préparée en général 5, un plan complet 20. Lire et cliquer est toujours gratuit.",
    "help.t.cap":
      "Le montant maximal qu’Upnova peut dépenser par jour sur ce compte. Vous le fixez une fois ; une campagne au-dessus est refusée.",
    "help.t.paused":
      "Une campagne est d’abord créée désactivée. Elle ne coûte rien et personne ne la voit tant qu’un administrateur ne l’active pas.",
    "help.t.approval":
      "Votre oui explicite. Tant que vous ne le donnez pas, rien n’est envoyé, publié ni dépensé.",
    "help.t.sources":
      "Une source est un outil que vous utilisez déjà, comme Google Analytics. Une fois reliée, Upnova y lit vos vrais chiffres.",
    "help.t.trial":
      "Vous essayez Upnova gratuitement pendant 14 jours avec 200 crédits. Aucune carte de paiement n’est demandée et rien n’est renouvelé automatiquement.",
    "help.t.privacy":
      "Les données de votre entreprise sont à vous. Seuls vous et les personnes que vous invitez peuvent les voir, et elles ne sont jamais partagées avec d’autres clients.",
    "help.t.website":
      "Upnova lit uniquement les pages publiques de votre site, comme tout visiteur. Rien n’est modifié sur votre site.",
    "help.t.review":
      "Ce sont des propositions, pas des faits. Seul ce que vous confirmez est utilisé ensuite ; vous pouvez tout modifier plus tard.",
    "help.t.goal":
      "Votre objectif oriente tout : le plan, les tâches et les conseils de Nova. Choisissez ce qui compte le plus maintenant ; vous pourrez le modifier.",
    "help.start.choiceTitle": "On vous aide à démarrer ?",
    "help.start.choiceText":
      "Cinq petites étapes vous mènent de votre entreprise à vos premiers résultats. Sur chaque écran, vous recevez un court conseil. Vous arrêtez quand vous voulez.",
    "help.start.yes": "Oui, guidez-moi",
    "help.start.no": "Non, je me débrouille",
    "help.start.title": "Votre démarrage en cinq étapes",
    "help.start.progress": "{n} sur {total} terminées",
    "help.start.close": "Masquer le guide de démarrage",
    "help.start.do": "Faire maintenant",
    "help.start.done": "Terminé",
    "help.start.next": "Suivant",
    "help.start.allTitle": "Vous connaissez maintenant le chemin",
    "help.start.allText":
      "Les cinq étapes sont terminées. Désormais, « Votre prochaine étape » vous indique chaque jour ce qui rapporte le plus.",
    "help.start.reopen": "Afficher le guide de démarrage",
    "help.start.s.business.title": "Présentez votre entreprise",
    "help.start.s.business.text": "Votre site ou quelques réponses suffisent.",
    "help.start.s.plan.title": "Choisissez un objectif et recevez votre premier plan",
    "help.start.s.plan.text": "Nova le rédige en une minute environ.",
    "help.start.s.task.title": "Terminez votre première tâche",
    "help.start.s.task.text": "Laissez Nova la préparer, relisez et cochez.",
    "help.start.s.source.title": "Reliez une source",
    "help.start.s.source.text": "Upnova travaille ainsi avec vos vrais chiffres.",
    "help.start.s.results.title": "Consultez vos résultats",
    "help.start.s.results.text": "Voyez ce que votre travail rapporte.",
    "help.co.s1": "Votre entreprise",
    "help.co.s2": "Objectif et premier plan",
    "help.co.s3": "Au travail",
    "help.co.steps": "Votre démarrage en trois étapes",
    "help.co.trial": "14 jours gratuits",
    "help.co.private": "Vos données restent à vous",
    "help.co.guide": "Guidez-moi pas à pas",
    "help.co.guideHint":
      "De courts conseils sur chaque écran. Vous pouvez les désactiver à tout moment.",
    "help.ob.noWebsite":
      "Pas de site ? Aucun souci : choisissez « remplir moi-même » et répondez à quelques questions.",
  },
});
