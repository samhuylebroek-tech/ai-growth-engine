import { defineArea } from "../define";
/** Advertising accounts: linking, the daily limit and what Upnova may do (proposal 0125). */
export const ads = defineArea("ads", {
  en: {
    "ads.title": "Advertising accounts",
    "ads.desc":
      "Link your own advertising accounts. Upnova prepares each campaign paused; it only goes live after an administrator approves that exact action, and never above your daily limit. The advertising platform bills you directly.",
    "ads.loadFailed": "The advertising accounts could not be loaded.",
    "ads.name.google_ads": "Google Ads",
    "ads.name.meta_ads": "Facebook and Instagram ads",
    "ads.name.openai_ads": "ChatGPT Ads",
    "ads.about.google_ads":
      "Search ads on Google. These campaigns can also appear in Google's AI answers; the Gemini app itself sells no ad space.",
    "ads.about.meta_ads":
      "Ads in the Facebook and Instagram feed, Stories and Reels, from your own Meta ad account and Page.",
    "ads.about.openai_ads":
      "Ads inside ChatGPT conversations. In beta, and only in the countries where OpenAI allows it.",
    "ads.waiting.google_ads":
      "Waiting for Google's approval of Upnova. As soon as it is in, you can link your Google Ads account here.",
    "ads.waiting.meta_ads": "Waiting for Meta's approval of Upnova.",
    "ads.waiting.openai_ads": "Not available yet.",
    "ads.how.google_ads": "You sign in with Google and choose your Google Ads account.",
    "ads.how.meta_ads":
      "In Meta Business settings, create a system user with access to your ad account and Page, and generate an access key with the permission to manage ads. Paste it here with the numbers of your ad account and Page.",
    "ads.how.openai_ads":
      "In ChatGPT Ads Manager, open Settings and create an API key. Paste it here.",
    "ads.f.token": "Access key",
    "ads.f.account": "Ad account number",
    "ads.f.page": "Facebook Page number",
    "ads.f.instagram": "Instagram account number (optional)",
    "ads.connect": "Link {name}",
    "ads.save": "Check and link",
    "ads.cancel": "Cancel",
    "ads.adminOnly": "Only an administrator of this business can link an advertising account.",
    "ads.lacksPermission": "{name} is linked, but the key lacks a permission: {missing}.",
    "ads.cap": "Highest daily budget",
    "ads.capNone": "not set yet. Nothing can run until you set it.",
    "ads.capValue": "{n} per day",
    "ads.capLabel": "New highest daily budget",
    "ads.capPh": "for example 25",
    "ads.capSave": "Save",
    "ads.capSaved": "Daily limit saved.",
    "ads.capInvalid": "Enter an amount above zero.",
    "ads.capFailed": "The daily limit could not be saved.",
    "ads.mayAct":
      "Upnova may prepare campaigns, put approved ones live, pause them and change the budget.",
    "ads.mayNotAct": "Upnova may only read. Allow more to let approved campaigns run.",
    "ads.levelsTurnOn": "Allow approved campaigns",
    "ads.levelsTurnOff": "Read only",
    "ads.levelsOn": "Approved campaigns can now run.",
    "ads.levelsOff": "Upnova can only read now.",
    "ads.levelsFailed": "The permission could not be changed.",
    "ads.disconnect": "Unlink",
    "ads.disconnected": "{name} is unlinked.",
  },
  nl: {
    "ads.title": "Advertentieaccounts",
    "ads.desc":
      "Koppel je eigen advertentieaccounts. Upnova zet elke campagne gepauzeerd klaar; ze gaat pas live nadat een beheerder precies die actie goedkeurt, en nooit boven je daglimiet. Het advertentieplatform factureert rechtstreeks aan jou.",
    "ads.loadFailed": "De advertentieaccounts konden niet worden geladen.",
    "ads.name.google_ads": "Google Ads",
    "ads.name.meta_ads": "Facebook- en Instagram-advertenties",
    "ads.name.openai_ads": "ChatGPT Ads",
    "ads.about.google_ads":
      "Zoekadvertenties op Google. Deze campagnes kunnen ook in de AI-antwoorden van Google verschijnen; de Gemini-app zelf verkoopt geen advertentieruimte.",
    "ads.about.meta_ads":
      "Advertenties in de feed, Stories en Reels van Facebook en Instagram, vanuit je eigen Meta-advertentieaccount en pagina.",
    "ads.about.openai_ads":
      "Advertenties in gesprekken met ChatGPT. In bèta, en alleen in de landen waar OpenAI het toelaat.",
    "ads.waiting.google_ads":
      "Wacht op goedkeuring van Google voor Upnova. Zodra die er is, koppel je hier je Google Ads-account.",
    "ads.waiting.meta_ads": "Wacht op goedkeuring van Meta voor Upnova.",
    "ads.waiting.openai_ads": "Nog niet beschikbaar.",
    "ads.how.google_ads": "Je meldt je aan bij Google en kiest je Google Ads-account.",
    "ads.how.meta_ads":
      "Maak in de bedrijfsinstellingen van Meta een systeemgebruiker met toegang tot je advertentieaccount en pagina, en genereer een toegangssleutel met het recht om advertenties te beheren. Plak die hier, samen met de nummers van je advertentieaccount en pagina.",
    "ads.how.openai_ads":
      "Open in ChatGPT Ads Manager de instellingen en maak een API-sleutel. Plak die hier.",
    "ads.f.token": "Toegangssleutel",
    "ads.f.account": "Nummer van je advertentieaccount",
    "ads.f.page": "Nummer van je Facebook-pagina",
    "ads.f.instagram": "Nummer van je Instagram-account (optioneel)",
    "ads.connect": "{name} koppelen",
    "ads.save": "Controleren en koppelen",
    "ads.cancel": "Annuleren",
    "ads.adminOnly": "Alleen een beheerder van dit bedrijf kan een advertentieaccount koppelen.",
    "ads.lacksPermission": "{name} is gekoppeld, maar de sleutel mist een recht: {missing}.",
    "ads.cap": "Hoogste dagbudget",
    "ads.capNone": "nog niet ingesteld. Er kan niets lopen tot je dit instelt.",
    "ads.capValue": "{n} per dag",
    "ads.capLabel": "Nieuw hoogste dagbudget",
    "ads.capPh": "bijvoorbeeld 25",
    "ads.capSave": "Opslaan",
    "ads.capSaved": "Daglimiet opgeslagen.",
    "ads.capInvalid": "Vul een bedrag boven nul in.",
    "ads.capFailed": "De daglimiet kon niet worden opgeslagen.",
    "ads.mayAct":
      "Upnova mag campagnes klaarzetten, goedgekeurde campagnes live zetten, pauzeren en het budget wijzigen.",
    "ads.mayNotAct":
      "Upnova mag alleen lezen. Sta meer toe om goedgekeurde campagnes te laten lopen.",
    "ads.levelsTurnOn": "Goedgekeurde campagnes toestaan",
    "ads.levelsTurnOff": "Alleen lezen",
    "ads.levelsOn": "Goedgekeurde campagnes kunnen nu lopen.",
    "ads.levelsOff": "Upnova kan nu alleen lezen.",
    "ads.levelsFailed": "Het recht kon niet worden gewijzigd.",
    "ads.disconnect": "Ontkoppelen",
    "ads.disconnected": "{name} is ontkoppeld.",
  },
  fr: {
    "ads.title": "Comptes publicitaires",
    "ads.desc":
      "Reliez vos propres comptes publicitaires. Upnova prépare chaque campagne en pause ; elle ne démarre qu’après l’approbation de cette action précise par un administrateur, et jamais au-delà de votre limite quotidienne. La plateforme publicitaire vous facture directement.",
    "ads.loadFailed": "Les comptes publicitaires n’ont pas pu être chargés.",
    "ads.name.google_ads": "Google Ads",
    "ads.name.meta_ads": "Publicités Facebook et Instagram",
    "ads.name.openai_ads": "ChatGPT Ads",
    "ads.about.google_ads":
      "Annonces de recherche sur Google. Ces campagnes peuvent aussi apparaître dans les réponses IA de Google ; l’application Gemini elle-même ne vend pas d’espace publicitaire.",
    "ads.about.meta_ads":
      "Publicités dans le fil, les Stories et les Reels de Facebook et Instagram, depuis votre propre compte publicitaire Meta et votre Page.",
    "ads.about.openai_ads":
      "Publicités dans les conversations ChatGPT. En bêta, et uniquement dans les pays où OpenAI l’autorise.",
    "ads.waiting.google_ads":
      "En attente de l’approbation de Google pour Upnova. Dès qu’elle arrive, vous reliez ici votre compte Google Ads.",
    "ads.waiting.meta_ads": "En attente de l’approbation de Meta pour Upnova.",
    "ads.waiting.openai_ads": "Pas encore disponible.",
    "ads.how.google_ads": "Vous vous connectez avec Google et choisissez votre compte Google Ads.",
    "ads.how.meta_ads":
      "Dans les paramètres d’entreprise de Meta, créez un utilisateur système ayant accès à votre compte publicitaire et à votre Page, puis générez une clé d’accès avec le droit de gérer les publicités. Collez-la ici avec les numéros de votre compte publicitaire et de votre Page.",
    "ads.how.openai_ads":
      "Dans ChatGPT Ads Manager, ouvrez les paramètres et créez une clé API. Collez-la ici.",
    "ads.f.token": "Clé d’accès",
    "ads.f.account": "Numéro du compte publicitaire",
    "ads.f.page": "Numéro de la Page Facebook",
    "ads.f.instagram": "Numéro du compte Instagram (facultatif)",
    "ads.connect": "Relier {name}",
    "ads.save": "Vérifier et relier",
    "ads.cancel": "Annuler",
    "ads.adminOnly":
      "Seul un administrateur de cette entreprise peut relier un compte publicitaire.",
    "ads.lacksPermission": "{name} est relié, mais il manque un droit à la clé : {missing}.",
    "ads.cap": "Budget quotidien maximal",
    "ads.capNone": "pas encore défini. Rien ne peut tourner tant qu’il n’est pas défini.",
    "ads.capValue": "{n} par jour",
    "ads.capLabel": "Nouveau budget quotidien maximal",
    "ads.capPh": "par exemple 25",
    "ads.capSave": "Enregistrer",
    "ads.capSaved": "Limite quotidienne enregistrée.",
    "ads.capInvalid": "Saisissez un montant supérieur à zéro.",
    "ads.capFailed": "La limite quotidienne n’a pas pu être enregistrée.",
    "ads.mayAct":
      "Upnova peut préparer des campagnes, lancer celles qui sont approuvées, les mettre en pause et modifier le budget.",
    "ads.mayNotAct":
      "Upnova peut seulement lire. Autorisez davantage pour faire tourner les campagnes approuvées.",
    "ads.levelsTurnOn": "Autoriser les campagnes approuvées",
    "ads.levelsTurnOff": "Lecture seule",
    "ads.levelsOn": "Les campagnes approuvées peuvent maintenant tourner.",
    "ads.levelsOff": "Upnova peut maintenant seulement lire.",
    "ads.levelsFailed": "Le droit n’a pas pu être modifié.",
    "ads.disconnect": "Délier",
    "ads.disconnected": "{name} est délié.",
  },
});
