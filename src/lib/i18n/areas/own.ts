import { defineArea } from "../define";

// Owner control center (Platform Owner only). Keys start with "own.".
export const own = defineArea("own", {
  en: {
    "own.setup.step1": "Set up your authenticator below and confirm the code.",
    "own.setup.step2": "Then request main administrator access.",
    "own.setup.step3": "After secure manual confirmation, the full control center opens here.",

    "own.loading": "Loading…",
    "own.denied": "This area requires Platform Owner access.",
    "own.loadFailed": "The owner overview could not be loaded. Nothing was changed.",
    "own.back": "Back to app",
    "own.setup.title": "Become the main administrator",
    "own.setup.desc":
      "No main administrator has been appointed yet. Request it for the account you are signed in with ({email}). The request is confirmed by hand outside the app, once; after that this option disappears for everyone.",
    "own.setup.request": "Request main administrator access",
    "own.setup.need2fa":
      "Turn on two-step verification below first. After that you can send the request here.",
    "own.setup.requested":
      "Request received for {email}. It still has to be confirmed by hand; after that, reload this page.",
    "own.setup.failed":
      "The request could not be registered. Confirm your email address and turn on two-step verification first.",
    "own.title": "Owner control center",
    "own.desc":
      "Platform-wide commercial overview. Revenue figures are configured plan prices, not collected payments — billing is not live.",
    "own.orgs": "Organizations",
    "own.trial": "On trial",
    "own.active": "Active paid plans",
    "own.mrr": "Configured MRR (est.)",
    "own.ai30": "AI cost, 30d (est.)",
    "own.calls": "{n} calls",
    "own.col.org": "Organization",
    "own.col.plan": "Plan",
    "own.col.status": "Status",
    "own.col.mrr": "MRR",
    "own.col.ai": "AI cost 30d",
    "own.col.margin": "Margin 30d",
    "own.col.credits": "Adjust credits",
    "own.apply": "Apply",
    "own.notAllowed": "Not allowed",
    "own.planUpdated": "Plan updated (no payment taken)",
    "own.creditsAdjusted": "Credits adjusted",
    "own.marginNote":
      "Margin = configured plan price − estimated AI provider cost. Platform cost allocation is not yet included.",
    "own.cp.title": "Credit prices",
    "own.cp.desc":
      "A credit has no money value until a price is set here. Each price applies from its start time; credits already used keep the price that applied when they were used. Prices are never edited or deleted — a new version replaces the old one.",
    "own.cp.new": "New price version",
    "own.cp.scope": "Applies to",
    "own.cp.scope.platform": "All organizations (platform)",
    "own.cp.scope.plan": "One plan",
    "own.cp.plan": "Plan",
    "own.cp.choosePlan": "Choose a plan",
    "own.cp.currency": "Currency",
    "own.cp.price": "Price per credit",
    "own.cp.when": "Applies from",
    "own.cp.method": "How this price was determined",
    "own.cp.methodHint":
      "e.g. average provider cost per credit over the last quarter plus platform costs",
    "own.cp.problem.plan_required": "Choose the plan this price applies to.",
    "own.cp.problem.plan_not_allowed": "A platform price cannot name a plan.",
    "own.cp.problem.currency": "Use a three-letter currency code, such as EUR.",
    "own.cp.problem.price": "The price must be above 0 and below 1,000.",
    "own.cp.problem.backdated":
      "The start time cannot be in the past: used credits keep their price.",
    "own.cp.problem.methodology": "Describe how the price was determined (3–500 characters).",
    "own.cp.impact": "Expected effect",
    "own.cp.impactCredits": "Credits used in the last 30 days in this scope: {n}.",
    "own.cp.impactChange": "A comparable month would cost {next} instead of {now} ({d}).",
    "own.cp.impactNoCurrent": "No price applies now; a comparable month would be valued at {next}.",
    "own.cp.impactNote":
      "Estimate only, based on past usage. Credits already used are not repriced.",
    "own.cp.impactTruncated": "Usage was too large to read completely; the estimate is too low.",
    "own.cp.confirm":
      "I confirm this price, its start time and that it cannot be edited or deleted afterwards.",
    "own.cp.save": "Save price version",
    "own.cp.saving": "Saving…",
    "own.cp.saved": "Price version saved and recorded in the audit log.",
    "own.cp.history": "Price history",
    "own.cp.none": "No credit price has been set. All AI work is shown in credits only.",
    "own.cp.historyNote": "Ends when the next version for the same scope and currency starts.",
    "own.cp.col.scope": "Applies to",
    "own.cp.col.price": "Per credit",
    "own.cp.col.from": "From",
    "own.cp.col.to": "Until",
    "own.cp.col.status": "Status",
    "own.cp.col.method": "Method",
    "own.cp.status.active": "In effect",
    "own.cp.status.scheduled": "Scheduled",
    "own.cp.status.superseded": "Replaced",
    "own.cp.err.forbidden": "Only the Platform Owner can view and set credit prices.",
    "own.cp.err.mfa_required":
      "Credit prices need a session confirmed with your authenticator app.",
    "own.cp.err.backdated": "The start time is in the past; choose a later time.",
    "own.cp.err.invalid":
      "The price was refused: check the values, or a version with the same start time already exists.",
    "own.cp.err.failed": "The price could not be saved. Nothing was changed.",
    "own.cp.err.load_failed": "Credit prices could not be loaded.",
    "own.cp.err.not_installed": "Credit pricing is not installed in this environment.",
  },
  nl: {
    "own.setup.step1": "Stel hieronder je authenticator in en bevestig de code.",
    "own.setup.step2": "Vraag daarna toegang als hoofdbeheerder aan.",
    "own.setup.step3":
      "Na de beveiligde, handmatige bevestiging opent hier het volledige controlecentrum.",

    "own.loading": "Laden…",
    "own.denied": "Voor dit onderdeel is Platform Owner-toegang nodig.",
    "own.loadFailed": "Het eigenaarsoverzicht kon niet worden geladen. Er is niets gewijzigd.",
    "own.back": "Terug naar de app",
    "own.setup.title": "Hoofdbeheerder worden",
    "own.setup.desc":
      "Er is nog geen hoofdbeheerder aangesteld. Vraag het aan voor het account waarmee je nu bent aangemeld ({email}). De aanvraag wordt één keer handmatig bevestigd, buiten de app; daarna verdwijnt deze mogelijkheid voor iedereen.",
    "own.setup.request": "Toegang als hoofdbeheerder aanvragen",
    "own.setup.need2fa":
      "Zet hieronder eerst tweestapsverificatie aan. Daarna kun je hier de aanvraag versturen.",
    "own.setup.requested":
      "Aanvraag ontvangen voor {email}. Ze moet nog handmatig bevestigd worden; herlaad daarna deze pagina.",
    "own.setup.failed":
      "De aanvraag kon niet worden geregistreerd. Bevestig eerst je e-mailadres en zet tweestapsverificatie aan.",
    "own.title": "Eigenaarscentrum",
    "own.desc":
      "Commercieel overzicht van het hele platform. Omzetcijfers zijn ingestelde abonnementsprijzen, geen ontvangen betalingen — facturatie staat nog niet aan.",
    "own.orgs": "Organisaties",
    "own.trial": "In proefperiode",
    "own.active": "Actieve betaalde abonnementen",
    "own.mrr": "Ingestelde MRR (schatting)",
    "own.ai30": "AI-kosten, 30 d (schatting)",
    "own.calls": "{n} aanroepen",
    "own.col.org": "Organisatie",
    "own.col.plan": "Abonnement",
    "own.col.status": "Status",
    "own.col.mrr": "MRR",
    "own.col.ai": "AI-kosten 30 d",
    "own.col.margin": "Marge 30 d",
    "own.col.credits": "Credits aanpassen",
    "own.apply": "Toepassen",
    "own.notAllowed": "Niet toegestaan",
    "own.planUpdated": "Abonnement bijgewerkt (geen betaling geïnd)",
    "own.creditsAdjusted": "Credits aangepast",
    "own.marginNote":
      "Marge = ingestelde abonnementsprijs − geschatte kosten van de AI-aanbieder. Platformkosten zijn nog niet meegerekend.",
    "own.cp.title": "Creditprijzen",
    "own.cp.desc":
      "Een credit heeft geen geldwaarde tot hier een prijs is ingesteld. Elke prijs geldt vanaf het starttijdstip; al gebruikte credits behouden de prijs die toen gold. Prijzen worden nooit bewerkt of verwijderd — een nieuwe versie vervangt de oude.",
    "own.cp.new": "Nieuwe prijsversie",
    "own.cp.scope": "Geldt voor",
    "own.cp.scope.platform": "Alle organisaties (platform)",
    "own.cp.scope.plan": "Eén abonnement",
    "own.cp.plan": "Abonnement",
    "own.cp.choosePlan": "Kies een abonnement",
    "own.cp.currency": "Valuta",
    "own.cp.price": "Prijs per credit",
    "own.cp.when": "Geldt vanaf",
    "own.cp.method": "Hoe deze prijs is bepaald",
    "own.cp.methodHint":
      "bv. gemiddelde providerkost per credit vorig kwartaal plus platformkosten",
    "own.cp.problem.plan_required": "Kies het abonnement waarvoor deze prijs geldt.",
    "own.cp.problem.plan_not_allowed": "Een platformprijs kan geen abonnement noemen.",
    "own.cp.problem.currency": "Gebruik een valutacode van drie letters, zoals EUR.",
    "own.cp.problem.price": "De prijs moet boven 0 en onder 1.000 liggen.",
    "own.cp.problem.backdated":
      "Het starttijdstip mag niet in het verleden liggen: gebruikte credits behouden hun prijs.",
    "own.cp.problem.methodology": "Beschrijf hoe de prijs is bepaald (3–500 tekens).",
    "own.cp.impact": "Verwacht effect",
    "own.cp.impactCredits": "Credits gebruikt in de laatste 30 dagen binnen dit bereik: {n}.",
    "own.cp.impactChange": "Een vergelijkbare maand zou {next} kosten in plaats van {now} ({d}).",
    "own.cp.impactNoCurrent":
      "Er geldt nu geen prijs; een vergelijkbare maand zou {next} waard zijn.",
    "own.cp.impactNote":
      "Alleen een schatting op basis van eerder gebruik. Al gebruikte credits worden niet herprijsd.",
    "own.cp.impactTruncated":
      "Het gebruik was te groot om volledig te lezen; de schatting is te laag.",
    "own.cp.confirm":
      "Ik bevestig deze prijs, het starttijdstip en dat ze achteraf niet kan worden bewerkt of verwijderd.",
    "own.cp.save": "Prijsversie opslaan",
    "own.cp.saving": "Opslaan…",
    "own.cp.saved": "Prijsversie opgeslagen en opgenomen in de wijzigingsgeschiedenis.",
    "own.cp.history": "Prijsgeschiedenis",
    "own.cp.none":
      "Er is geen creditprijs ingesteld. Al het AI-werk wordt alleen in credits getoond.",
    "own.cp.historyNote":
      "Eindigt wanneer de volgende versie voor hetzelfde bereik en dezelfde valuta begint.",
    "own.cp.col.scope": "Geldt voor",
    "own.cp.col.price": "Per credit",
    "own.cp.col.from": "Vanaf",
    "own.cp.col.to": "Tot",
    "own.cp.col.status": "Status",
    "own.cp.col.method": "Methode",
    "own.cp.status.active": "Van kracht",
    "own.cp.status.scheduled": "Gepland",
    "own.cp.status.superseded": "Vervangen",
    "own.cp.err.forbidden": "Alleen de Platform Owner kan creditprijzen bekijken en instellen.",
    "own.cp.err.mfa_required":
      "Voor creditprijzen moet je sessie bevestigd zijn met je authenticator-app.",
    "own.cp.err.backdated": "Het starttijdstip ligt in het verleden; kies een later tijdstip.",
    "own.cp.err.invalid":
      "De prijs werd geweigerd: controleer de waarden, of er bestaat al een versie met hetzelfde starttijdstip.",
    "own.cp.err.failed": "De prijs kon niet worden opgeslagen. Er is niets gewijzigd.",
    "own.cp.err.load_failed": "Creditprijzen konden niet worden geladen.",
    "own.cp.err.not_installed": "Creditprijzen zijn niet geïnstalleerd in deze omgeving.",
  },
  fr: {
    "own.setup.step1":
      "Configurez votre application d’authentification ci-dessous et confirmez le code.",
    "own.setup.step2": "Demandez ensuite l’accès administrateur principal.",
    "own.setup.step3":
      "Après confirmation manuelle sécurisée, le centre de contrôle complet s’ouvre ici.",

    "own.loading": "Chargement…",
    "own.denied": "Cette section nécessite l'accès Platform Owner.",
    "own.loadFailed": "La vue propriétaire n’a pas pu être chargée. Rien n’a été modifié.",
    "own.back": "Retour à l'application",
    "own.setup.title": "Devenir administrateur principal",
    "own.setup.desc":
      "Aucun administrateur principal n’a encore été désigné. Demandez-le pour le compte avec lequel vous êtes connecté ({email}). La demande est confirmée une seule fois, manuellement, en dehors de l’application ; ensuite cette option disparaît pour tout le monde.",
    "own.setup.request": "Demander l’accès d’administrateur principal",
    "own.setup.need2fa":
      "Activez d’abord la validation en deux étapes ci-dessous. Vous pourrez ensuite envoyer la demande ici.",
    "own.setup.requested":
      "Demande reçue pour {email}. Elle doit encore être confirmée manuellement ; rechargez ensuite cette page.",
    "own.setup.failed":
      "La demande n’a pas pu être enregistrée. Confirmez d’abord votre adresse e-mail et activez la validation en deux étapes.",
    "own.title": "Centre du propriétaire",
    "own.desc":
      "Vue commerciale de toute la plateforme. Les montants sont les prix d'abonnement configurés, pas des paiements encaissés — la facturation n'est pas active.",
    "own.orgs": "Organisations",
    "own.trial": "En essai",
    "own.active": "Abonnements payants actifs",
    "own.mrr": "MRR configuré (estim.)",
    "own.ai30": "Coût IA, 30 j (estim.)",
    "own.calls": "{n} appels",
    "own.col.org": "Organisation",
    "own.col.plan": "Abonnement",
    "own.col.status": "Statut",
    "own.col.mrr": "MRR",
    "own.col.ai": "Coût IA 30 j",
    "own.col.margin": "Marge 30 j",
    "own.col.credits": "Ajuster les crédits",
    "own.apply": "Appliquer",
    "own.notAllowed": "Non autorisé",
    "own.planUpdated": "Abonnement mis à jour (aucun paiement encaissé)",
    "own.creditsAdjusted": "Crédits ajustés",
    "own.marginNote":
      "Marge = prix d'abonnement configuré − coût estimé du fournisseur d'IA. Les coûts de la plateforme ne sont pas encore inclus.",
    "own.cp.title": "Prix des crédits",
    "own.cp.desc":
      "Un crédit n’a pas de valeur monétaire tant qu’aucun prix n’est défini ici. Chaque prix s’applique à partir de son début ; les crédits déjà utilisés gardent le prix en vigueur lors de leur utilisation. Les prix ne sont jamais modifiés ni supprimés — une nouvelle version remplace l’ancienne.",
    "own.cp.new": "Nouvelle version de prix",
    "own.cp.scope": "S’applique à",
    "own.cp.scope.platform": "Toutes les organisations (plateforme)",
    "own.cp.scope.plan": "Un abonnement",
    "own.cp.plan": "Abonnement",
    "own.cp.choosePlan": "Choisir un abonnement",
    "own.cp.currency": "Devise",
    "own.cp.price": "Prix par crédit",
    "own.cp.when": "S’applique à partir du",
    "own.cp.method": "Comment ce prix a été déterminé",
    "own.cp.methodHint":
      "p. ex. coût fournisseur moyen par crédit au dernier trimestre plus coûts de plateforme",
    "own.cp.problem.plan_required": "Choisissez l’abonnement concerné.",
    "own.cp.problem.plan_not_allowed": "Un prix de plateforme ne peut pas viser un abonnement.",
    "own.cp.problem.currency": "Utilisez un code devise de trois lettres, comme EUR.",
    "own.cp.problem.price": "Le prix doit être supérieur à 0 et inférieur à 1 000.",
    "own.cp.problem.backdated":
      "Le début ne peut pas être dans le passé : les crédits utilisés gardent leur prix.",
    "own.cp.problem.methodology": "Décrivez comment le prix a été déterminé (3 à 500 caractères).",
    "own.cp.impact": "Effet attendu",
    "own.cp.impactCredits": "Crédits utilisés ces 30 derniers jours dans ce périmètre : {n}.",
    "own.cp.impactChange": "Un mois comparable coûterait {next} au lieu de {now} ({d}).",
    "own.cp.impactNoCurrent":
      "Aucun prix ne s’applique actuellement ; un mois comparable serait valorisé à {next}.",
    "own.cp.impactNote":
      "Estimation basée sur l’usage passé uniquement. Les crédits déjà utilisés ne sont pas revalorisés.",
    "own.cp.impactTruncated":
      "L’usage était trop important pour être lu entièrement ; l’estimation est trop basse.",
    "own.cp.confirm":
      "Je confirme ce prix, son début et qu’il ne pourra plus être modifié ni supprimé.",
    "own.cp.save": "Enregistrer la version",
    "own.cp.saving": "Enregistrement…",
    "own.cp.saved": "Version enregistrée et consignée dans le journal d’audit.",
    "own.cp.history": "Historique des prix",
    "own.cp.none":
      "Aucun prix du crédit n’est défini. Tout le travail IA est affiché en crédits uniquement.",
    "own.cp.historyNote":
      "Se termine quand la version suivante du même périmètre et de la même devise commence.",
    "own.cp.col.scope": "Périmètre",
    "own.cp.col.price": "Par crédit",
    "own.cp.col.from": "Du",
    "own.cp.col.to": "Au",
    "own.cp.col.status": "Statut",
    "own.cp.col.method": "Méthode",
    "own.cp.status.active": "En vigueur",
    "own.cp.status.scheduled": "Programmé",
    "own.cp.status.superseded": "Remplacé",
    "own.cp.err.forbidden":
      "Seul le Platform Owner peut consulter et définir les prix des crédits.",
    "own.cp.err.mfa_required":
      "Les prix des crédits exigent une session confirmée par votre application d’authentification.",
    "own.cp.err.backdated": "Le début est dans le passé ; choisissez une heure ultérieure.",
    "own.cp.err.invalid":
      "Le prix a été refusé : vérifiez les valeurs, ou une version avec le même début existe déjà.",
    "own.cp.err.failed": "Le prix n’a pas pu être enregistré. Rien n’a été modifié.",
    "own.cp.err.load_failed": "Les prix des crédits n’ont pas pu être chargés.",
    "own.cp.err.not_installed":
      "La tarification des crédits n’est pas installée dans cet environnement.",
  },
});
